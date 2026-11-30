import type { Exercise } from '../../types'
import { ARMS } from './arms'
import { BACK } from './back'
import { CHEST } from './chest'
import { CORE } from './core'
import { LEGS } from './legs'
import { SHOULDERS } from './shoulders'

export const EXERCISES: Exercise[] = [
  ...CHEST,
  ...BACK,
  ...SHOULDERS,
  ...ARMS,
  ...LEGS,
  ...CORE,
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

/**
 * Sources for the public-domain free-exercise-db image frames.
 * jsDelivr is tried first; raw GitHub is the per-image fallback.
 */
export const IMG_BASES = [
  'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises',
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises',
] as const

export function frameUrls(
  dbId?: string,
  baseIndex = 0,
): [string, string] | null {
  if (!dbId) return null
  const base = IMG_BASES[baseIndex]
  if (!base) return null
  return [`${base}/${dbId}/0.jpg`, `${base}/${dbId}/1.jpg`]
}

export function youtubeSearch(name: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    name + ' proper form technique',
  )}`
}

export { ARMS, BACK, CHEST, CORE, LEGS, SHOULDERS }
