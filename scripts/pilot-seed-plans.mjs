import { getPilotDatabase } from '../server/pilot-mongo.mjs'
import { pilotDemoPlans } from './pilot-demo-plans.mjs'

if (process.env.MONGODB_DB !== 'formline_staging') {
  console.error('Demo programmes require MONGODB_DB=formline_staging.')
  process.exit(1)
}

try {
  const db = await getPilotDatabase()
  const plans = db.collection('assignedPlans')
  await plans.createIndex({ customerEmail: 1, status: 1, planId: 1 })
  await plans.createIndex({ customerEmail: 1, planId: 1 }, { unique: true })
  await plans.bulkWrite(pilotDemoPlans.map(plan => ({
    updateOne: {
      filter: { customerEmail: plan.customerEmail, planId: plan.planId },
      update: { $setOnInsert: plan },
      upsert: true,
    },
  })))
  console.log('Staging demo programmes are ready.')
  process.exit(0)
} catch {
  console.error('Could not seed the staging programmes.')
  process.exit(1)
}
