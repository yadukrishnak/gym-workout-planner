import { CONDITIONING } from './conditioning.ts'
import type { Exercise } from '../../types'
import { ARMS } from './arms.ts'
import { BACK } from './back.ts'
import { CHEST } from './chest.ts'
import { CORE } from './core.ts'
import { LEGS } from './legs.ts'
import { SHOULDERS } from './shoulders.ts'

export const EXERCISES: Exercise[] = [
  ...CHEST,
  ...BACK,
  ...SHOULDERS,
  ...ARMS,
  ...LEGS,
  ...CORE,
  ...CONDITIONING,
]

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e]),
)

/** Resolve an exercise's alternatives to full Exercise objects. */
export function alternativesFor(ex: Exercise): Exercise[] {
  return ex.altIds
    .map((id) => EXERCISE_BY_ID[id])
    .filter((e): e is Exercise => Boolean(e))
}

export function youtubeSearch(name: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    name + ' proper form technique',
  )}`
}

export { ARMS, BACK, CHEST, CORE, LEGS, SHOULDERS }
