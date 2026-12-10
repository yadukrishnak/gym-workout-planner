import { getSessionUser } from './pilot-auth.mjs'

export function createPlansHandler(getStore) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const send = (status, body) => { res.statusCode = status; res.end(JSON.stringify(body)) }
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET')
      return send(405, { error: 'Method unavailable.' })
    }
    try {
      const user = await getSessionUser(req, getStore)
      if (!user) return send(401, { error: 'Sign in to view your programmes.' })
      if (user.role !== 'customer') return send(403, { error: 'Use your customer account to view personal programmes.' })

      const planId = new URL(req.url, 'http://localhost').searchParams.get('id')
      if (planId !== null && !/^[a-z0-9-]{1,80}$/.test(planId)) return send(404, { error: 'Programme unavailable.' })
      const store = await getStore()
      if (planId === null) return send(200, { plans: await store.listAssignedPlans(user.email) })
      const plan = await store.findAssignedPlan(user.email, planId)
      return plan ? send(200, { plan }) : send(404, { error: 'Programme unavailable.' })
    } catch {
      return send(503, { error: 'Personal programmes are temporarily unavailable.' })
    }
  }
}
