import { createInvitation, isDisplayName, ManagementError } from './pilot-admin.mjs'
import { getSessionUser, normalizeEmail, readJson } from './pilot-auth.mjs'

export function createTrainerHandler(getStore, { origins }) {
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
      if (!actor) return send(401, { error: 'Sign in to access your trainer workspace.' })
      if (actor.role !== 'trainer') return send(403, { error: 'Trainer access is required.' })
      const store = await getStore()
      if (req.method === 'GET') return send(200, { customers: await store.listTrainerCustomers(actor.email) })

      let body
      try { body = await readJson(req) } catch { return send(400, { error: 'Invalid request.' }) }
      if (!body || typeof body !== 'object') return send(400, { error: 'Invalid request.' })
      const email = normalizeEmail(body.email)
      const { action } = body
      if (!email) return send(400, { error: 'Enter a valid email address.' })
      if (action === 'set-customer-status' && typeof body.active === 'boolean') {
        await store.applyTrainerChange(actor.email, { action, email, active: body.active })
        return send(200, { ok: true })
      }
      const profile = {}
      if (action === 'invite' || action === 'update-customer') {
        if (!isDisplayName(body.name) || (body.coachingGoal != null &&
            (typeof body.coachingGoal !== 'string' || body.coachingGoal.trim().length > 240))) {
          return send(400, { error: 'Enter a display name and keep the training goal within 240 characters.' })
        }
        profile.name = body.name.trim()
        profile.coachingGoal = body.coachingGoal?.trim() ?? ''
        if (body.fitnessLevel != null) {
          if (!['beginner', 'intermediate', 'advanced', ''].includes(body.fitnessLevel)) return send(400, { error: 'Choose a valid fitness level.' })
          profile.fitnessLevel = body.fitnessLevel
        }
        if (body.phone != null) {
          if (typeof body.phone !== 'string' || !/^[+0-9() .-]{0,32}$/.test(body.phone)) return send(400, { error: 'Enter a valid phone number.' })
          profile.phone = body.phone.trim()
        }
        for (const [key, minimum, maximum] of [['age', 1, 125], ['heightCm', 30, 290], ['currentWeightKg', 1, 700]]) {
          if (body[key] === undefined) continue
          if (body[key] !== null && (!Number.isFinite(body[key]) || body[key] < minimum || body[key] > maximum ||
              (key === 'age' && !Number.isInteger(body[key])))) return send(400, { error: 'Check the customer’s measurements.' })
          profile[key] = body[key]
        }
      }
      if (action === 'update-customer') {
        await store.applyTrainerChange(actor.email, { action, email, profile })
        return send(200, { ok: true })
      }
      if (action !== 'invite' && action !== 'renew-invite') return send(400, { error: 'Invalid customer change.' })
      const { invitation, ...credentials } = createInvitation()
      await store.applyTrainerChange(actor.email, {
        action, email, profile, ...credentials,
      })
      return send(200, { invitation })
    } catch (error) {
      if (error instanceof ManagementError) return send(error.status, { error: error.message })
      if (error?.code === 11000) return send(409, { error: 'An invitation could not be created for this address.' })
      return send(503, { error: 'Trainer management is temporarily unavailable.' })
    }
  }
}
