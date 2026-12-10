import { createTrainerHandler } from '../server/pilot-trainer.mjs'
import { getPilotStore } from '../server/pilot-mongo.mjs'
import { pilotOrigins } from '../server/pilot-auth.mjs'

export default createTrainerHandler(getPilotStore, { origins: pilotOrigins() })
