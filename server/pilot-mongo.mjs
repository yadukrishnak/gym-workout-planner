import { MongoClient } from 'mongodb'
import { createAssignedWorkoutsStore } from './assigned-workouts-store.mjs'
import { createTrainerStore } from './pilot-trainer-store.mjs'
import { createManagementStore } from './pilot-management.mjs'

let connection
export function getPilotDatabase() {
  if (!connection) {
    const uri = process.env.MONGODB_URI
    const name = process.env.MONGODB_DB
    if (!uri || !name) throw new Error('MongoDB configuration is missing')
    const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 4000 })
    connection = client.connect().then(() => client.db(name)).catch(async error => {
      connection = undefined
      await client.close().catch(() => {})
      throw error
    })
  }
  return connection
}

export async function getPilotStore() {
  const db = await getPilotDatabase()
  const users = db.collection('users')
  const sessions = db.collection('sessions')
  const attempts = db.collection('authAttempts')
  const plans = db.collection('assignedPlans')
  const published = customerEmail => ({ customerEmail, status: 'published', $or: [{ endDate: null }, { endDate: { $gte: new Date().toISOString().slice(0,10) } }] })
  return {
    ...createManagementStore(db),
    ...createTrainerStore(db),
    ...createAssignedWorkoutsStore(db),
    listAssignedPlans: customerEmail => plans.find(published(customerEmail), {
      projection: { _id: 0, planId: 1, 'program.name': 1, 'program.tagline': 1 },
    }).sort({ planId: 1 }).toArray(),
    findAssignedPlan: (customerEmail, planId) => plans.findOne({ ...published(customerEmail), planId }, {
      projection: { _id: 0, program: 1, notes: 1 },
    }),
    findUser: email => users.findOne({ _id: email }),
    findSession: (_id, now) => sessions.findOne({ _id, expiresAt: { $gt: now } }),
    createSession: session => sessions.insertOne(session),
    deleteSession: _id => sessions.deleteOne({ _id }),
    async allowAttempt(key, now, max) {
      const windowMs = 15 * 60 * 1000
      const bucket = Math.floor(now / windowMs)
      const filter = { _id: key + ':' + bucket }
      const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * windowMs) } }
      let row
      try {
        row = await attempts.findOneAndUpdate(filter, update, { upsert: true, returnDocument: 'after' })
      } catch (error) {
        if (error.code !== 11000) throw error
        row = await attempts.findOneAndUpdate(filter, update, { returnDocument: 'after' })
      }
      return row.count <= max
    },
  }
}
