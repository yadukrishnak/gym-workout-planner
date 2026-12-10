import { createServer } from 'vite'
import { createAuthHandler, hashPassword } from '../server/pilot-auth.mjs'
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

const fixtures = {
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
const server = await createServer({
  server: { host: '127.0.0.1', port, strictPort: true },
  plugins: [{
    name: 'formline-local-pilot-api',
    configureServer(vite) {
      vite.middlewares.use((req, res, next) => {
        if (new URL(req.url, origin).pathname !== '/api/auth') return next()
        void handler(req, res)
      })
    },
  }],
})
await server.listen()
console.log('Pilot preview: ' + origin)
if (!process.env.MONGODB_URI) console.log('Using local demo accounts only. Server restart clears sessions.')
