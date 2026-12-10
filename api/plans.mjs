import { createPlansHandler } from '../server/pilot-plans.mjs'
import { getPilotStore } from '../server/pilot-mongo.mjs'

export default createPlansHandler(getPilotStore)
