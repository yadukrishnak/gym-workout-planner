import { ManagementError } from './pilot-admin.mjs'

export function createTrainerStore(db) {
  const users = db.collection('users')
  const audit = db.collection('auditEvents')
  return {
    listTrainerCustomers(trainerEmail) {
      return users.aggregate([
        { $match: { trainerEmail, role: 'customer' } },
        { $sort: { email: 1 } },
        { $lookup: {
          from: 'assignedPlans', localField: 'email', foreignField: 'customerEmail',
          pipeline: [{ $match: { status: 'published' } }, { $project: { _id: 0, planId: 1, name: '$program.name' } }, { $sort: { name: 1 } }],
          as: 'programmes',
        } },
        { $project: { _id: 0, email: 1, name: 1, active: 1, pending: 1, coachingGoal: 1, phone: 1, age: 1, heightCm: 1, currentWeightKg: 1, fitnessLevel: 1, programmes: 1 } },
      ]).toArray()
    },
    async applyTrainerChange(trainerEmail, change) {
      const { action, email } = change
      return db.client.withSession(session => session.withTransaction(async () => {
        const opts = { session }
        // Serializes these changes with the admin's trainer deactivation.
        const actor = await users.updateOne({ _id: trainerEmail, role: 'trainer', active: true },
          { $inc: { assignmentVersion: 1 } }, opts)
        if (!actor.matchedCount) throw new ManagementError(403, 'Trainer access is required.')

        const target = { _id: email, role: 'customer', trainerEmail }
        if (action === 'invite') {
          await users.insertOne({
            _id: email, email, role: 'customer', trainerEmail, ...change.profile, createdAt: new Date(), pending: true, active: false,
            invitationHash: change.invitationHash, invitationExpiresAt: change.invitationExpiresAt,
          }, opts)
        } else {
          const existing = await users.findOne(target, opts)
          if (!existing) throw new ManagementError(404, 'Customer unavailable.')
          if (action === 'renew-invite') {
            if (!existing.pending) throw new ManagementError(409, 'Only pending invitations can be renewed.')
            await users.updateOne(target, { $set: {
              invitationHash: change.invitationHash, invitationExpiresAt: change.invitationExpiresAt,
            } }, opts)
          } else if (action === 'update-customer') {
            if (Object.entries(change.profile).every(([key,value]) => existing[key] === value)) return
            await users.updateOne(target, { $set: change.profile }, opts)
          } else if (action === 'set-customer-status') {
            if (existing.pending) throw new ManagementError(409, 'The account must accept its invitation first.')
            if (existing.active === change.active) return
            await users.updateOne(target, { $set: { active: change.active }, $inc: { sessionVersion: 1 } }, opts)
          }
        }
        await audit.insertOne({ actor: trainerEmail, target: email, action, ...(action === 'set-customer-status' ? { active: change.active } : {}), at: new Date() }, opts)
      }))
    },
  }
}
