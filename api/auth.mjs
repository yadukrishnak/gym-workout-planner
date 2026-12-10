import { createAuthHandler, pilotOrigins } from '../server/pilot-auth.mjs'
import { getPilotStore } from '../server/pilot-mongo.mjs'

export default createAuthHandler(getPilotStore, { origins: pilotOrigins() })
