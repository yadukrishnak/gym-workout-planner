import { hashPassword } from '../server/pilot-auth.mjs'
import { getPilotDatabase } from '../server/pilot-mongo.mjs'

const role = process.argv[2]
const email = process.argv[3]?.trim().toLowerCase()
const password = process.env.PILOT_PASSWORD
if (!['admin', 'trainer', 'customer'].includes(role) || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !password || password.length < 14 || Buffer.byteLength(password) > 256 || process.env.MONGODB_DB !== 'formline_staging') {
  console.error('Usage: supply MONGODB_URI, MONGODB_DB=formline_staging, PILOT_PASSWORD (14+ characters), then run node scripts/pilot-seed.mjs <role> <email>.')
  process.exit(1)
}
try {
  const db = await getPilotDatabase()
  await Promise.all([
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('authAttempts').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ])
  await db.collection('users').insertOne({ _id: email, email, role, active: true, passwordHash: await hashPassword(password) })
  console.log('Created staging ' + role + ' account.')
  process.exit(0)
} catch (error) {
  console.error(error.code === 11000 ? 'That account already exists.' : 'Staging account provisioning failed. Check database access and configuration.')
  process.exit(1)
}
