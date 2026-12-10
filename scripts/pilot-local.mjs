import { createServer } from 'vite'
import { createAuthHandler, hashPassword } from '../server/pilot-auth.mjs'
import { createAdminHandler, ManagementError } from '../server/pilot-admin.mjs'
import { createWorkoutsHandler } from '../server/assigned-workouts.mjs'
import { createTrainerHandler } from '../server/pilot-trainer.mjs'
import { createPlansHandler } from '../server/pilot-plans.mjs'
import { pilotDemoPlans } from './pilot-demo-plans.mjs'
import { getPilotStore } from '../server/pilot-mongo.mjs'

const port = Number(process.env.PILOT_PORT || 4197)
const origin = 'http://127.0.0.1:' + port
const roles = ['admin', 'trainer', 'customer']
const password = 'Formline-Demo-Local-26!'
const users = new Map()
const sessions = new Map()
const attempts = new Map()

for (const role of roles) {
  const email = role + '@formline.test'
  users.set(email, { email, role, active: true, passwordHash: await hashPassword(password) })
}

const matchingPlans = email => pilotDemoPlans.filter(plan => plan.customerEmail === email && plan.status === 'published')
const fixtures = {
  readWorkouts: actor => ({viewerEmail:actor.email,members:[],programmes:[],versions:[],sessions:[],customExercises:[],trainer:null}),
  saveAssignedWorkout: () => { throw new ManagementError(503, 'Connect the local preview to staging Atlas to save workouts.') },
  listTrainerCustomers: () => [],
  applyTrainerChange: () => { throw new ManagementError(503, 'Connect the local preview to staging Atlas to save changes.') },
  getAdminOverview: () => ({
    accounts: Array.from(users.values(), ({ email, role, active }) => ({ email, role, active })),
    programmes: pilotDemoPlans.map(({ planId, customerEmail, status, program }) => ({
      planId, customerEmail, status, program: { name: program.name },
    })),
    events: [],
  }),
  applyAdminChange: () => { throw new ManagementError(503, 'Connect the local preview to staging Atlas to save changes.') },
  acceptInvitation: () => false,
  listAssignedPlans: email => matchingPlans(email).map(({ planId, program }) => ({
    planId, program: { name: program.name, tagline: program.tagline },
  })),
  findAssignedPlan: (email, id) => {
    const plan = matchingPlans(email).find(({ planId }) => planId === id)
    return plan && { program: plan.program, notes: plan.notes }
  },
  findUser: email => users.get(email),
  findSession: (id, now) => {
    const session = sessions.get(id)
    return session?.expiresAt > now ? session : undefined
  },
  createSession: session => sessions.set(session._id, session),
  deleteSession: id => sessions.delete(id),
  allowAttempt(key, now, max) {
    const bucket = Math.floor(now / (15 * 60 * 1000))
    const id = key + ':' + bucket
    const count = (attempts.get(id) || 0) + 1
    attempts.set(id, count)
    return count <= max
  },
}
const getStore = process.env.MONGODB_URI ? getPilotStore : async () => fixtures
const handler = createAuthHandler(getStore, { origins: [origin], secure: false })
const plans = createPlansHandler(getStore)
const workouts = createWorkoutsHandler(getStore, { origins: [origin] })
const trainer = createTrainerHandler(getStore, { origins: [origin] })
const admin = createAdminHandler(getStore, { origins: [origin] })
const server = await createServer({
  server: { host: '127.0.0.1', port, strictPort: true },
  plugins: [{
    name: 'formline-local-pilot-api',
    configureServer(vite) {
      vite.middlewares.use((req, res, next) => {
        const route = new URL(req.url, origin).pathname
        if (route === '/api/auth') return void handler(req, res)
        if (route === '/api/plans') return void plans(req, res)
        if (route === '/api/workouts') return void workouts(req, res)
        if (route === '/api/trainer') return void trainer(req, res)
        if (route === '/api/admin') return void admin(req, res)
        next()
      })
    },
  }],
})
await server.listen()
console.log('Pilot preview: ' + origin)
if (!process.env.MONGODB_URI) console.log('Using local demo accounts only. Server restart clears sessions.')
