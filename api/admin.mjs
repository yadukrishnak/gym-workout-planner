import { createAdminHandler } from '../server/pilot-admin.mjs'
import { getPilotStore } from '../server/pilot-mongo.mjs'
import { pilotOrigins } from '../server/pilot-auth.mjs'

export default createAdminHandler(getPilotStore, { origins: pilotOrigins() })
