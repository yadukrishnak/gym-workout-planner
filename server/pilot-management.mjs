import { changePublication } from './assigned-workouts-store.mjs'
import { todayUtc } from './workout-validation.mjs'
import { ManagementError } from './pilot-admin.mjs'

const authFields = { _id: 0, email: 1, role: 1, name: 1, active: 1, trainerEmail: 1, pending: 1 }

export function createManagementStore(db) {
  const users = db.collection('users')
  const plans = db.collection('assignedPlans')
  const audit = db.collection('auditEvents')
  return {
    async getAdminOverview() {
      const [accounts, programmes, events] = await Promise.all([
        users.find({}, { projection: authFields }).sort({ role: 1, email: 1 }).toArray(),
        plans.find({}, { projection: { _id: 0, planId: 1, customerEmail: 1, status: 1, 'program.name': 1 } })
          .sort({ customerEmail: 1, planId: 1 }).toArray(),
        audit.find({}, { projection: { _id: 0 } }).sort({ at: -1, _id: -1 }).limit(50).toArray(),
      ])
      return { accounts, programmes, events }
    },
    async acceptInvitation(invitationHash, passwordHash, now) {
      return db.client.withSession(session => session.withTransaction(async () => {
        const account = await users.findOneAndUpdate({
          invitationHash, pending: true, invitationExpiresAt: { $gt: now }, role: { $in: ['trainer', 'customer'] },
        }, {
          $set: { passwordHash, active: true, pending: false },
          $unset: { invitationHash: '', invitationExpiresAt: '' },
        }, { session, projection: { email: 1 } })
        if (!account) return false
        await audit.insertOne({ actor: account.email, target: account.email, action: 'invitation-accepted', at: now }, { session })
        return true
      }))
    },
    async applyAdminChange(actor, change) {
      const { action, email } = change
      return db.client.withSession(session => session.withTransaction(async () => {
        const opts = { session }
        const administrator = await users.findOne({ _id: actor, role: 'admin', active: true }, opts)
        if (!administrator) throw new ManagementError(403, 'Super Admin access is required.')
        const target = { _id: email }
        let metadata
        if (action === 'invite') {
          await users.insertOne({
            _id: email, email, role: change.role, name: change.name, createdAt: new Date(), pending: true, active: false,
            invitationHash: change.invitationHash, invitationExpiresAt: change.invitationExpiresAt,
          }, opts)
          metadata = { role: change.role }
        } else {
          const account = await users.findOne(target, opts)
          if (!account) throw new ManagementError(404, 'Account unavailable.')
          if (account.role === 'admin') throw new ManagementError(403, 'Administrator accounts are managed through controlled provisioning.')
          if (action === 'renew-invite') {
            if (!account.pending) throw new ManagementError(409, 'Only pending invitations can be renewed.')
            await users.updateOne(target, { $set: {
              invitationHash: change.invitationHash, invitationExpiresAt: change.invitationExpiresAt,
            } }, opts)
          } else if (action === 'rename') {
            if (account.name === change.name) return
            await users.updateOne(target, { $set: { name: change.name } }, opts)
          } else if (action === 'set-status') {
            if (account.pending) throw new ManagementError(409, 'The account must accept its invitation first.')
            if (account.active === change.active) return
            if (!change.active && account.role === 'trainer' && await users.findOne({ trainerEmail: email }, opts)) {
              throw new ManagementError(409, 'Reassign this trainer’s customers before deactivating the account.')
            }
            await users.updateOne(target, { $set: { active: change.active }, $inc: { sessionVersion: 1 } }, opts)
            metadata = { active: change.active }
          } else if (action === 'assign-trainer') {
            if (account.role !== 'customer') throw new ManagementError(400, 'Only customers can be assigned to a trainer.')
            if ((account.trainerEmail ?? null) === change.trainerEmail) return
            if (change.trainerEmail) {
              const trainer = await users.updateOne({ _id: change.trainerEmail, role: 'trainer', active: true },
                { $inc: { assignmentVersion: 1 } }, opts)
              if (!trainer.matchedCount) throw new ManagementError(409, 'Choose an active trainer.')
            }
            await users.updateOne(target, { $set: { trainerEmail: change.trainerEmail } }, opts)
            metadata = { trainerEmail: change.trainerEmail }
          } else if (action === 'set-plan-status') {
            if (account.role !== 'customer') throw new ManagementError(400, 'Choose a customer programme.')
            const match = { customerEmail: email, planId: change.planId }
            const plan = await plans.findOne(match, opts)
            if (!plan) throw new ManagementError(404, 'Programme unavailable.')
            if (plan.status === change.status) return
            if (plan.startDate) {
              await users.updateOne(target, { $inc: { workoutWriteVersion: 1 } }, opts)
              await changePublication(db, plan, change.status, todayUtc(), opts)
              await plans.updateOne(match, { $inc: { revision: 1 } }, opts)
            } else {
              await plans.updateOne(match, { $set: { status: change.status } }, opts)
            }
            metadata = { planId: change.planId, status: change.status }
          }
        }
        await audit.insertOne({ actor, target: email, action, at: new Date(), ...(metadata ?? {}) }, opts)
      }))
    },
  }
}
