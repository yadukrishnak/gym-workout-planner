import { randomBytes } from 'node:crypto'
import { digest, getSessionUser, normalizeEmail, readJson } from './pilot-auth.mjs'

export class ManagementError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const accountRoles = ['customer', 'trainer']
const validPlanId = /^[a-z0-9-]{1,80}$/
export const isDisplayName = value => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 100

export function createInvitation() {
  const invitation = randomBytes(32).toString('hex')
  return { invitation, invitationHash: digest(invitation),
    invitationExpiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000) }
}

export function createAdminHandler(getStore, { origins }) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const send = (status, body) => { res.statusCode = status; res.end(JSON.stringify(body)) }
    if (!['GET', 'POST'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST')
      return send(405, { error: 'Method unavailable.' })
    }
    if (req.method === 'POST' && !origins.includes(req.headers.origin)) {
      return send(403, { error: 'Request origin rejected.' })
    }
    try {
      const actor = await getSessionUser(req, getStore)
      if (!actor) return send(401, { error: 'Sign in to access management.' })
      if (actor.role !== 'admin') return send(403, { error: 'Super Admin access is required.' })
      const store = await getStore()
      if (req.method === 'GET') return send(200, await store.getAdminOverview())

      let body
      try { body = await readJson(req) } catch { return send(400, { error: 'Invalid request.' }) }
      if (!body || typeof body !== 'object') return send(400, { error: 'Invalid request.' })
      const email = normalizeEmail(body.email)
      if (!email) return send(400, { error: 'Enter a valid email address.' })
      const { action } = body
      let change
      let invitation
      if (action === 'invite' || action === 'renew-invite') {
        if (action === 'invite' && (!accountRoles.includes(body.role) || !isDisplayName(body.name))) {
          return send(400, { error: 'Enter a display name and choose Trainer or Customer.' })
        }
        const credentials = createInvitation()
        invitation = credentials.invitation
        change = {
          action, email, role: body.role, name: typeof body.name === 'string' ? body.name.trim() : undefined,
          invitationHash: credentials.invitationHash, invitationExpiresAt: credentials.invitationExpiresAt,
        }
      } else if (action === 'rename' && isDisplayName(body.name)) {
        change = { action, email, name: body.name.trim() }
      } else if (action === 'set-status' && typeof body.active === 'boolean') {
        change = { action, email, active: body.active }
      } else if (action === 'assign-trainer') {
        const trainerEmail = body.trainerEmail === null ? null : normalizeEmail(body.trainerEmail)
        if (body.trainerEmail !== null && !trainerEmail) return send(400, { error: 'Choose an active trainer.' })
        change = { action, email, trainerEmail }
      } else if (action === 'set-plan-status' && typeof body.planId === 'string' && validPlanId.test(body.planId) &&
                 ['published', 'draft'].includes(body.status)) {
        change = { action, email, planId: body.planId, status: body.status }
      } else {
        return send(400, { error: 'Invalid management change.' })
      }
      await store.applyAdminChange(actor.email, change)
      return send(200, invitation ? { invitation } : { ok: true })
    } catch (error) {
      if (error instanceof ManagementError) return send(error.status, { error: error.message })
      if (error?.code === 11000) return send(409, { error: 'That account already exists.' })
      return send(503, { error: 'Management is temporarily unavailable.' })
    }
  }
}
