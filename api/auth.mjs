import { createAuthHandler } from '../server/pilot-auth.mjs'
import { getPilotStore } from '../server/pilot-mongo.mjs'

const origins = [process.env.AUTH_ORIGIN, process.env.VERCEL_URL && 'https://' + process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL && 'https://' + process.env.VERCEL_BRANCH_URL].filter(Boolean)

export default createAuthHandler(getPilotStore, { origins })
