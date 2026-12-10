import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createAuthHandler } from '../server/pilot-auth.mjs'
import { createAdminHandler } from '../server/pilot-admin.mjs'
import { createTrainerHandler } from '../server/pilot-trainer.mjs'
import { createPlansHandler } from '../server/pilot-plans.mjs'
import { createWorkoutsHandler } from '../server/assigned-workouts.mjs'
import { getPilotStore, getPilotDatabase } from '../server/pilot-mongo.mjs'
import { PROGRAMS } from '../src/data/programs.ts'
import { workoutReport, dayName } from '../src/lib/workoutReports.ts'
import { localDate } from '../src/lib/workoutCalendar.ts'

const credentialsFile = process.env.FORMLINE_TEST_ACCOUNTS_FILE
if (!credentialsFile || process.env.MONGODB_DB !== 'formline_staging') {
  throw Error('Set FORMLINE_TEST_ACCOUNTS_FILE and use the formline_staging database.')
}
const credentials = readFileSync(credentialsFile, 'utf8')
const suffix = Date.now()
const trainerEmail = 'workout-qa-trainer-' + suffix + '@formline.test'
const customerEmail = 'workout-qa-customer-' + suffix + '@formline.test'
const password = crypto.randomUUID() + 'W!'
const today = localDate(new Date())
const routines = createServer((req, res) => {
  const pathname = new URL(req.url, origin).pathname
  if (handlers[pathname]) void handlers[pathname](req, res)
  else { res.statusCode = 404; res.end() }
})
await new Promise(resolve => routines.listen(0, '127.0.0.1', resolve))
const origin = 'http://127.0.0.1:' + routines.address().port
const origins = [origin]
const handlers = {
  '/api/auth': createAuthHandler(getPilotStore, { origins, secure: false }),
  '/api/admin': createAdminHandler(getPilotStore, { origins }),
  '/api/trainer': createTrainerHandler(getPilotStore, { origins }),
  '/api/plans': createPlansHandler(getPilotStore),
  '/api/workouts': createWorkoutsHandler(getPilotStore, { origins }),
}
const active = new Set()
let adminCookie, trainerCookie, customerCookie, otherCookie
async function call(path, status, cookie, body) {
  const response = await fetch(origin + path, {
    method: body ? 'POST' : 'GET', headers: { ...(cookie ? { cookie } : {}),
      ...(body ? { origin, 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15_000),
  })
  const result = await response.json()
  assert.equal(response.status, status, path + ' ' + (result.error || ''))
  return { ...result, cookie: response.headers.get('set-cookie')?.split(';')[0] }
}
function credentialsFor(role) {
  const row = credentials.split(/\r?\n/).find(line => line.startsWith('- ' + role + ' '))
  return row.split(' — ').slice(1)
}
async function login(role, [email, password]) {
  const result = await call('/api/auth', 200, null, { action: 'login', area: role === 'customer' ? 'customer' : 'admin', email, password })
  assert.equal(result.user.role, role)
  return result.cookie
}

try {
  adminCookie = await login('admin', credentialsFor('admin'))
  otherCookie = await login('trainer', credentialsFor('trainer'))
  const staffInvite = await call('/api/admin', 200, adminCookie, { action: 'invite', email: trainerEmail, name: 'Workout QA Trainer', role: 'trainer' })
  await call('/api/auth', 200, null, { action: 'accept-invitation', invitation: staffInvite.invitation, password })
  active.add(trainerEmail)
  trainerCookie = await login('trainer', [trainerEmail, password])
  const customerInvite = await call('/api/trainer', 200, trainerCookie, {
    action: 'invite', email: customerEmail, name: 'Workout QA Customer', fitnessLevel: 'beginner', coachingGoal: 'Build consistency',
    phone: '', age: 30, heightCm: 172, currentWeightKg: 72,
  })
  const profile = (await call('/api/trainer', 200, trainerCookie)).customers.find(item => item.email === customerEmail)
  assert.equal(profile.heightCm, 172)
  assert.equal(profile.pending, true)
  await call('/api/auth', 200, null, { action: 'accept-invitation', invitation: customerInvite.invitation, password })
  active.add(customerEmail)
  customerCookie = await login('customer', [customerEmail, password])
  assert.equal((await call('/api/plans', 200, customerCookie)).plans.length, 0)

  const template = PROGRAMS.find(item => item.id === 'full-body-2')
  const original = JSON.stringify(template)
  const schedule = structuredClone(template.days)
  schedule[0].weekday = dayName(today)
  if (schedule[1].weekday === dayName(today)) schedule[1].weekday = template.days[0].weekday
  schedule[0].blocks = [
    { ...schedule[0].blocks[0], sets: 2, repsLow: 8, repsHigh: 10, rest: '75 seconds', weightKg: 20, altIds: ['db_bench'] },
    { ...schedule[0].blocks[2], sets: 2, repsLow: 10, repsHigh: 12, rest: '90 seconds' },
  ]
  const programme = { name: 'Workout QA weekly plan', summary: template.summary, objective: 'Two training days',
    level: 'beginner', startDate: today, days: schedule }
  const draft = { action: 'save-plan', customerEmail, programme, today }
  await call('/api/workouts', 404, otherCookie, draft)
  await call('/api/workouts?customer=' + encodeURIComponent(customerEmail), 404, otherCookie)
  const { planId } = await call('/api/workouts', 200, trainerCookie, draft)
  assert.equal(JSON.stringify(template), original)
  assert.equal((await call('/api/plans', 200, customerCookie)).plans.length, 0)
  await call('/api/workouts', 200, trainerCookie, { action: 'plan-status', status: 'published', customerEmail, planId, revision: 1, today })
  await call('/api/workouts', 401)
  await call('/api/plans?id=' + planId, 401)
  await call('/api/workouts', 403, customerCookie, draft)
  const assigned = await call('/api/workouts', 200, customerCookie)
  assert.ok(assigned.programmes.some(plan => plan.planId === planId))
  assert.equal((await call('/api/plans?id=' + planId, 200, customerCookie)).plan.program.days.length, 2)
  const version = assigned.versions.find(item => item.planId === planId)
  const body = { action: 'log-workout', date: today, versionId: version._id, today, complete: true,
    notes: 'Isolated QA session', minutes: 20, entries: [
      { exerciseId: schedule[0].blocks[0].exerciseId, done: true, sets: [{ reps: 10, weightKg: 20 }, { reps: 9, weightKg: 20 }] },
      { exerciseId: schedule[0].blocks[1].exerciseId, done: true, sets: [{ reps: 10, weightKg: 10 }] },
    ] }
  await call('/api/workouts', 400, customerCookie, { ...body, entries: [{ ...body.entries[0], exerciseId: 'unknown' }, body.entries[1]] })
  await call('/api/workouts', 200, customerCookie, body)

  const current = (await call('/api/workouts', 200, trainerCookie)).programmes.find(plan => plan.planId === planId)
  await call('/api/workouts', 200, trainerCookie, { ...draft, planId, revision: current.revision,
    programme: { ...programme, name: 'Workout QA weekly plan v2' } })
  const reportData = await call('/api/workouts?customer=' + encodeURIComponent(customerEmail), 200, trainerCookie)
  assert.equal(reportData.versions.filter(item => item.planId === planId).length, 2)
  assert.equal(reportData.sessions[0].versionId, version._id)
  for (const period of ['week', 'month']) {
    const report = workoutReport(reportData, period, customerEmail)
    assert.equal(report.finished, 1)
    assert.ok(report.scheduled >= 1)
    assert.equal(report.volume, 480)
    assert.ok(report.groups.length > 0)
  }
  const foreign = await call('/api/workouts', 200, otherCookie)
  assert.ok(!foreign.sessions.some(session => session.customerEmail === customerEmail))
  console.log('Atlas workflow passed: trainer and customer activation, customer profile, copied template, personalized assignment, private customer access, actual set logging, retained plan versions, and weekly/monthly reports.')
} finally {
  if (adminCookie) {
    if (active.has(customerEmail)) {
      await call('/api/admin', 200, adminCookie, { action: 'assign-trainer', email: customerEmail, trainerEmail: null })
      await call('/api/admin', 200, adminCookie, { action: 'set-status', email: customerEmail, active: false })
    }
    if (active.has(trainerEmail)) await call('/api/admin', 200, adminCookie, { action: 'set-status', email: trainerEmail, active: false })
  }
  for (const cookie of [adminCookie, trainerCookie, customerCookie, otherCookie].filter(Boolean)) {
    await call('/api/auth', 200, cookie, { action: 'logout' })
  }
  await new Promise(resolve => routines.close(resolve))
  try { await (await getPilotDatabase()).client.close() } catch {}
}
