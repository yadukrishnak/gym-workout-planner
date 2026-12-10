import { getSessionUser, normalizeEmail, readJson } from './pilot-auth.mjs'
import { ManagementError } from './pilot-admin.mjs'
import { cleanDate, shift, todayUtc } from './workout-validation.mjs'

const validId = value => typeof value === 'string' && /^[a-z0-9-]{1,80}$/.test(value)

export function createWorkoutsHandler(getStore, { origins }) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const send = (status, body) => { res.statusCode = status; res.end(JSON.stringify(body)) }
    if (!['GET', 'POST'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST')
      return send(405, { error: 'Method unavailable.' })
    }
    if (req.method === 'POST' && !origins.includes(req.headers.origin)) return send(403, { error: 'Request origin rejected.' })
    try {
      const actor = await getSessionUser(req, getStore)
      if (!actor) return send(401, { error: 'Sign in to view workouts.' })
      if (!['trainer', 'customer'].includes(actor.role)) return send(403, { error: 'Workout workspace access is required.' })
      const store = await getStore()
      const today = todayUtc()
      if (req.method === 'GET') {
        const query = new URL(req.url, 'http://localhost').searchParams
        const customer = query.get('customer')
        if (customer !== null && (!normalizeEmail(customer) || actor.role !== 'trainer')) return send(404, { error: 'Customer unavailable.' })
        return send(200, await store.readWorkouts(actor, customer && normalizeEmail(customer), shift(today, -94)))
      }
      let input
      try { input = await readJson(req, 96 * 1024) } catch { return send(400, { error: 'Invalid request.' }) }
      if (!input || typeof input !== 'object') return send(400, { error: 'Invalid request.' })
      if (actor.role === 'customer') {
        if (input.action !== 'log-workout') return send(403, { error: 'Only workout performance can be saved here.' })
        if (!validId(input.versionId) || !cleanDate(input.date) || input.date > shift(today, 1) || input.date < shift(today, -94)) {
          return send(400, { error: 'Choose a valid scheduled workout date.' })
        }
      } else if (input.action !== 'custom-exercise') {
        input.customerEmail = normalizeEmail(input.customerEmail)
        if (!input.customerEmail || !['save-plan', 'plan-status'].includes(input.action) ||
            (input.planId != null && (!validId(input.planId) || !Number.isInteger(input.revision))) ||
            (input.action === 'plan-status' && (!validId(input.planId) || !['published', 'paused', 'inactive'].includes(input.status)))) {
          return send(400, { error: 'Invalid programme change.' })
        }
      }
      // A local date near UTC midnight is valid in the customer's/trainer's time zone.
      const localDate = cleanDate(input.today) && input.today >= shift(today, -1) && input.today <= shift(today, 1) ? input.today : today
      if (actor.role === 'customer' && input.date > localDate) return send(400, { error: 'A future workout cannot be recorded.' })
      return send(200, await store.saveAssignedWorkout(actor, input, localDate))
    } catch (error) {
      if (error instanceof ManagementError) return send(error.status, { error: error.message })
      if (error?.code === 11000) return send(409, { error: 'This record changed. Reload and try again.' })
      return send(503, { error: 'Workout management is temporarily unavailable.' })
    }
  }
}
