import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
const sessionMs = 8 * 60 * 60 * 1000
const cookieName = 'formline_session'
const allowedRoles = { admin: ['admin', 'trainer'], customer: ['customer'] }
export const digest = value => createHash('sha256').update(value).digest('hex')
const dummyHash = '0'.repeat(32) + ':' + '0'.repeat(128)

export function normalizeEmail(value) {
  if (typeof value !== 'string') return ''
  const email = value.trim().toLowerCase()
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : ''
}

export function pilotOrigins() {
  return [process.env.AUTH_ORIGIN, process.env.VERCEL_URL && 'https://' + process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL && 'https://' + process.env.VERCEL_BRANCH_URL].filter(Boolean)
}

export async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password, salt, 64)
  return salt + ':' + key.toString('hex')
}

async function verifyPassword(password, record) {
  const [salt, expected] = (record || dummyHash).split(':')
  const calculated = (await hashPassword(password, salt)).split(':')[1]
  return timingSafeEqual(Buffer.from(calculated, 'hex'), Buffer.from(expected, 'hex'))
}

const mayEnter = (area, role) => Object.hasOwn(allowedRoles, area) && allowedRoles[area].includes(role)
const profile = ({ email, role }) => ({ email, role })
const sessionToken = req => /(?:^|;\s*)formline_session=([0-9a-f]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1]

export async function getSessionUser(req, getStore) {
  const token = sessionToken(req)
  if (!token) return null
  const store = await getStore()
  const session = await store.findSession(digest(token), new Date())
  const user = session && await store.findUser(session.email)
  return user?.active && (user.sessionVersion ?? 0) === (session.sessionVersion ?? 0) ? user : null
}

export async function readJson(req, limit = 4096) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) throw new Error('Content type')
  // Vercel may provide an already parsed body.
  if (req.body !== undefined) {
    const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
    if (!body || Buffer.byteLength(body) > limit) throw new Error('Body size')
    return JSON.parse(body)
  }
  let length = 0
  const chunks = []
  for await (const chunk of req) {
    length += chunk.length
    if (length > limit) throw new Error('Body size')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}

export function createAuthHandler(getStore, { origins, secure = true }) {
  const cookie = (value, age) => `${cookieName}=${value}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const send = (status, body) => { res.statusCode = status; res.end(JSON.stringify(body)) }
    const query = new URL(req.url, 'http://localhost').searchParams
    const token = sessionToken(req)
    try {
      if (req.method === 'GET') {
        const user = await getSessionUser(req, getStore)
        if (!user) return send(401, { error: 'Sign in to continue.' })
        const area = query.get('area')
        if (area && !mayEnter(area, user.role)) return send(403, { error: 'This account cannot open this workspace.' })
        return send(200, { user: profile(user) })
      }
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST')
        return send(405, { error: 'Method unavailable.' })
      }
      if (!origins.includes(req.headers.origin)) return send(403, { error: 'Request origin rejected.' })
      let body
      try { body = await readJson(req) } catch { return send(400, { error: 'Invalid request.' }) }
      if (!body || typeof body !== 'object') return send(400, { error: 'Invalid request.' })
      if (body.action === 'logout') {
        if (token) await (await getStore()).deleteSession(digest(token))
        res.setHeader('Set-Cookie', cookie('', 0))
        return send(200, { user: null })
      }
      const email = normalizeEmail(body.email)
      const password = body.password
      const validPassword = typeof password === 'string' && password && Buffer.byteLength(password) <= 256
      const now = Date.now()
      const ip = secure ? (req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress) : req.socket.remoteAddress
      if (body.action === 'accept-invitation') {
        if (!validPassword || password.length < 14 || typeof body.invitation !== 'string' || !/^[0-9a-f]{64}$/.test(body.invitation)) {
          return send(400, { error: 'Use a valid invitation and a password of at least 14 characters.' })
        }
        const store = await getStore()
        if (!await store.allowAttempt('invite-ip:' + digest(ip || 'unknown'), now, 30)) {
          return send(429, { error: 'Too many attempts. Try again later.' })
        }
        const accepted = await store.acceptInvitation(digest(body.invitation), await hashPassword(password), new Date())
        return accepted ? send(200, { ok: true }) : send(400, { error: 'This invitation is expired or has already been used.' })
      }
      if (body.action !== 'login' || typeof body.area !== 'string' || !Object.hasOwn(allowedRoles, body.area) ||
          !email || !validPassword) return send(400, { error: 'Invalid sign-in request.' })
      const store = await getStore()
      const sourceAllowed = await store.allowAttempt('ip:' + digest(ip || 'unknown'), now, 60)
      const accountAllowed = sourceAllowed && await store.allowAttempt('email:' + digest(email), now, 10)
      if (!accountAllowed) return send(429, { error: 'Too many sign-in attempts. Try again later.' })
      const user = await store.findUser(email)
      const verified = await verifyPassword(password, user?.passwordHash)
      if (!verified || !user?.active || !mayEnter(body.area, user.role)) {
        return send(401, { error: 'Sign-in failed. Check your details and login page.' })
      }
      const session = randomBytes(32).toString('hex')
      await store.createSession({ _id: digest(session), email, sessionVersion: user.sessionVersion ?? 0, expiresAt: new Date(now + sessionMs) })
      if (token) await store.deleteSession(digest(token))
      res.setHeader('Set-Cookie', cookie(session, sessionMs / 1000))
      return send(200, { user: profile(user) })
    } catch {
      return send(503, { error: 'The sign-in service is temporarily unavailable.' })
    }
  }
}
