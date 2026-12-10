import { getPilotDatabase } from '../server/pilot-mongo.mjs'
import { changePublication } from '../server/assigned-workouts-store.mjs'
import { todayUtc } from '../server/workout-validation.mjs'

if (process.env.MONGODB_DB !== 'formline_staging') {
  throw new Error('This migration command is intended for the Formline staging database.')
}

const db = await getPilotDatabase()
try {
  await Promise.all([
    db.collection('users').createIndex({ trainerEmail: 1, role: 1, email: 1 }),
    db.collection('planVersions').createIndex({ customerEmail: 1, endsBefore: 1, startsOn: 1 }),
    db.collection('workoutSessions').createIndex({ customerEmail: 1, date: -1 }),
    db.collection('trainerExercises').createIndex({ trainerEmail: 1, id: 1 }, { unique: true }),
  ])
  const today = todayUtc()
  const plans = db.collection('assignedPlans')
  const users = db.collection('users')
  let scheduled = 0
  let skipped = 0
  for await (const legacy of plans.find({ status: 'published', versionId: { $exists: false } })) {
    const migrated = await db.client.withSession(session => session.withTransaction(async () => {
      const opts = { session }
      const profile = await users.findOne({ _id: legacy.customerEmail, role: 'customer', active: true }, opts)
      const filter = { customerEmail: legacy.customerEmail, status: 'published' }
      if (!profile || await plans.countDocuments(filter, opts) !== 1) return false
      const plan = await plans.findOne({ ...filter, planId: legacy.planId, versionId: { $exists: false } }, opts)
      if (!plan?.program?.days?.length) return false
      await users.updateOne({ _id: profile._id }, { $inc: { workoutWriteVersion: 1 } }, opts)
      const scheduling = { startDate: today, endDate: null, revision: 1, trainerEmail: profile.trainerEmail ?? null }
      await plans.updateOne({ _id: plan._id }, { $set: scheduling }, opts)
      await changePublication(db, { ...plan, ...scheduling }, 'published', today, opts)
      return true
    }))
    if (migrated) scheduled++
    else skipped++
  }
  console.log('Staging workout indexes are ready.')
  console.log(`Legacy schedules started today: ${scheduled}. Legacy plans left for review: ${skipped}.`)
} finally {
  await db.client.close()
}
