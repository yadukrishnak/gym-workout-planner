import { EXERCISE_BY_ID } from '../data/exercises'
import { MUSCLES } from '../data/muscles'
import type { Day, MuscleId, Program } from '../types'

export interface Coverage {
  muscle: MuscleId
  /**
   * Effective sets: a set counts fully toward a muscle taking >= 50% of the
   * work, half toward 20-49%, and a quarter toward anything the exercise
   * lists as secondary. This is the standard way volume is counted.
   */
  sets: number
  /** Which days contribute, for the tooltip. */
  days: string[]
}

function weight(share: number): number {
  if (share >= 50) return 1
  if (share >= 20) return 0.5
  return 0.25
}

export function coverageForDays(days: Day[]): Coverage[] {
  const totals = new Map<MuscleId, { sets: number; days: Set<string> }>()
  for (const m of MUSCLES) totals.set(m.id, { sets: 0, days: new Set() })

  for (const day of days) {
    for (const block of day.blocks) {
      const ex = EXERCISE_BY_ID[block.exerciseId]
      if (!ex) continue
      for (const p of ex.primary) {
        const t = totals.get(p.muscle)
        if (!t) continue
        t.sets += block.sets * weight(p.share)
        t.days.add(day.label)
      }
      for (const s of ex.secondary) {
        const t = totals.get(s)
        if (!t) continue
        t.sets += block.sets * 0.25
        t.days.add(day.label)
      }
    }
  }

  return MUSCLES.map((m) => {
    const t = totals.get(m.id)!
    return {
      muscle: m.id,
      sets: Math.round(t.sets * 10) / 10,
      days: [...t.days].sort(),
    }
  })
}

export function coverageForProgram(
  program: Program,
  includeAddons: boolean,
): Coverage[] {
  const days = includeAddons
    ? program.days
    : program.days.filter((d) => d.kind === 'core')
  return coverageForDays(days)
}

/**
 * Rough weekly targets for a trainee at this stage. Below the low number is
 * maintenance at best; above the high number is more than is useful for
 * someone three months in who is also in a calorie deficit.
 */
export function verdict(sets: number): {
  label: string
  tone: 'low' | 'ok' | 'high' | 'none'
} {
  if (sets <= 0) return { label: 'Not trained', tone: 'none' }
  if (sets < 4) return { label: 'Light', tone: 'low' }
  if (sets <= 16) return { label: 'Good', tone: 'ok' }
  return { label: 'High', tone: 'high' }
}
