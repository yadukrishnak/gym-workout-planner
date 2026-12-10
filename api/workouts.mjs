import { createWorkoutsHandler } from '../server/assigned-workouts.mjs'
import { getPilotStore } from '../server/pilot-mongo.mjs'
import { pilotOrigins } from '../server/pilot-auth.mjs'

export default createWorkoutsHandler(getPilotStore, { origins: pilotOrigins() })
