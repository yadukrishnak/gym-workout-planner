import { randomUUID } from 'node:crypto'
import { ManagementError } from './pilot-admin.mjs'
import { cleanCustomExercise, cleanProgramme, logDay } from './workout-validation.mjs'

const denied = (status, message) => { throw new ManagementError(status, message) }

export async function changePublication(db, plan, action, date, opts) {
  const plans = db.collection('assignedPlans')
  const snapshots = db.collection('planVersions')
  const match = { customerEmail: plan.customerEmail, planId: plan.planId }
  if (action === 'published') {
    const startsOn = plan.startDate > date ? plan.startDate : date
    if (plan.endDate && startsOn > plan.endDate) denied(400, 'Update the end date before assigning this programme.')
    await snapshots.updateMany({ customerEmail: plan.customerEmail, endsBefore: null }, { $set: { endsBefore: date } }, opts)
    await plans.updateMany({ customerEmail: plan.customerEmail, status: 'published' }, { $set: { status: 'paused' } }, opts)
    const versionId = randomUUID()
    const assignedAt = new Date()
    await snapshots.insertOne({ _id: versionId, customerEmail: plan.customerEmail, planId: plan.planId,
      revision: plan.revision, trainerEmail: plan.trainerEmail, program: plan.program, startsOn,
      endDate: plan.endDate, endsBefore: null, assignedAt }, opts)
    await plans.updateOne(match, { $set: { status: 'published', versionId, assignedAt } }, opts)
  } else {
    await snapshots.updateMany({ customerEmail: plan.customerEmail, planId: plan.planId, endsBefore: null }, { $set: { endsBefore: date } }, opts)
    await plans.updateOne(match, { $set: { status: action } }, opts)
  }
}

export function createAssignedWorkoutsStore(db) {
  const users = db.collection('users')
  const plans = db.collection('assignedPlans')
  const versions = db.collection('planVersions')
  const logs = db.collection('workoutSessions')
  const custom = db.collection('trainerExercises')
  const audit = db.collection('auditEvents')
  const withoutId = { projection: { _id: 0 } }
  const profileFields = { projection: { _id: 0, email: 1, name: 1, trainerEmail: 1, createdAt: 1, active: 1, pending: 1 } }

  return {
    async readWorkouts(actor, customer, from) {
      return db.client.withSession(session => session.withTransaction(async () => {
        const opts = { session }
        const ownCustomer = actor.role === 'customer'
        const scope = ownCustomer ? { _id: actor.email, role: 'customer', active: true } :
          { role: 'customer', trainerEmail: actor.email, ...(customer ? { _id: customer } : {}) }
        const members = await users.find(scope, { ...profileFields, ...opts }).sort({ email: 1 }).toArray()
        if ((customer || ownCustomer) && !members.length) denied(404, 'Customer unavailable.')
        const selection = { customerEmail: { $in: members.map(member => member.email) } }
        const programmes = await plans.find({ ...selection, ...(ownCustomer ? { status: 'published' } :
          { $or: [{ trainerEmail: actor.email }, { trainerEmail: null }, { assignedAt: { $exists: true } }] }) },
          { ...withoutId, ...opts }).toArray()
        const allVersions = await versions.find({ ...selection, $or: [{ endsBefore: null }, { endsBefore: { $gte: from } }] },
          { ...opts }).toArray()
        const sessions = await logs.find({ ...selection, date: { $gte: from } }, { ...withoutId, ...opts }).sort({ date: -1 }).toArray()
        const privateExercises = ownCustomer ? [] : await custom.find({ trainerEmail: actor.email }, { ...withoutId, ...opts }).toArray()
        const trainer = ownCustomer && members[0]?.trainerEmail ?
          await users.findOne({ _id: members[0].trainerEmail, role: 'trainer' }, { ...opts, projection: { _id: 0, email: 1, name: 1 } }) : null
        return { members, programmes, versions: allVersions, sessions, customExercises: privateExercises, trainer, viewerEmail: actor.email }
      }, { readConcern: { level: 'snapshot' } }))
    },

    async saveAssignedWorkout(actor, input, date) {
      return db.client.withSession(session => session.withTransaction(async () => {
        const opts = { session }
        if (actor.role === 'customer') {
          const lock = await users.updateOne({ _id: actor.email, role: 'customer', active: true },
            { $inc: { workoutWriteVersion: 1 } }, opts)
          if (!lock.matchedCount) denied(403, 'Customer access is required.')
          const key = actor.email + ':' + input.date
          const previous = await logs.findOne({ _id: key }, opts)
          if ((previous?.updatedAt?.toISOString() ?? null) !== (input.expectedUpdatedAt ?? null)) denied(409, 'This workout changed. Reload before saving.')
          if (previous?.complete) denied(409, 'This workout is already complete.')
          const match = { _id: input.versionId, customerEmail: actor.email }
          const snapshot = await versions.findOne(match, opts)
          const covered = snapshot && snapshot.startsOn <= input.date &&
            (!snapshot.endDate || snapshot.endDate >= input.date) && (!snapshot.endsBefore || snapshot.endsBefore > input.date)
          if (!snapshot || (previous ? previous.versionId !== input.versionId : !covered)) denied(404, 'Workout unavailable.')
          const actual = logDay(input, snapshot, input.date)
          await logs.updateOne({ _id: key }, { $set: { ...actual, customerEmail: actor.email, date: input.date,
            versionId: snapshot._id, planId: snapshot.planId, updatedAt: new Date() } }, { ...opts, upsert: true })
          return { ok: true }
        }

        const trainer = await users.updateOne({ _id: actor.email, role: 'trainer', active: true }, { $inc: { assignmentVersion: 1 } }, opts)
        if (!trainer.matchedCount) denied(403, 'Trainer access is required.')
        if (input.action === 'custom-exercise') {
          const exercise = cleanCustomExercise(input.exercise, 'custom-' + randomUUID())
          await custom.insertOne({ ...exercise, trainerEmail: actor.email }, opts)
          await audit.insertOne({ actor: actor.email, target: exercise.id, action: 'create-exercise', at: new Date() }, opts)
          return { id: exercise.id }
        }
        const customer = input.customerEmail
        const locked = await users.updateOne({ _id: customer, role: 'customer', trainerEmail: actor.email },
          { $inc: { workoutWriteVersion: 1 } }, opts)
        if (!locked.matchedCount) denied(404, 'Customer unavailable.')
        const existing = input.planId ? await plans.findOne({ customerEmail: customer, planId: input.planId }, opts) : null
        if (input.planId && !existing) denied(404, 'Programme unavailable.')
        // Published work can follow a reassigned customer; another trainer's drafts stay private.
        if (existing && existing.trainerEmail && existing.trainerEmail !== actor.email && !existing.assignedAt) denied(404, 'Programme unavailable.')
        if (existing && input.revision !== (existing.revision ?? 0)) denied(409, 'This programme changed. Reopen it before editing.')
        let plan = existing
        if (input.action === 'save-plan') {
          const planId = existing?.planId ?? randomUUID()
          const privateExercises = await custom.find({ trainerEmail: actor.email }, { ...withoutId, ...opts }).toArray()
          const snapshots = new Map((existing?.program.customExercises ?? []).map(item => [item.id, item]))
          for (const item of privateExercises) snapshots.set(item.id, item)
          const clean = cleanProgramme(input.programme, planId, [...snapshots.values()])
          plan = { ...clean, planId, customerEmail: customer, trainerEmail: actor.email,
            createdBy: existing?.createdBy ?? existing?.trainerEmail ?? actor.email,
            createdAt: existing?.createdAt ?? new Date(), updatedAt: new Date(),
            revision: (existing?.revision ?? 0) + 1, status: existing?.status ?? 'draft' }
          await plans.updateOne({ customerEmail: customer, planId }, { $set: plan }, { ...opts, upsert: true })
          if (plan.status === 'published') await changePublication(db, plan, 'published', date, opts)
        } else {
          if (!plan || !plan.startDate) denied(400, 'Save a dated programme before changing its assignment.')
          if (plan.status !== input.status) {
            await changePublication(db, plan, input.status, date, opts)
            await plans.updateOne({ customerEmail: customer, planId: plan.planId }, { $inc: { revision: 1 } }, opts)
          }
        }
        await audit.insertOne({ actor: actor.email, target: customer, action: input.action, planId: plan.planId,
          ...(input.status ? { status: input.status } : {}), at: new Date() }, opts)
        return { planId: plan.planId }
      }))
    },
  }
}
