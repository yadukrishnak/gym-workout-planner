export type MuscleGroupId =
  | 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core'

export type MuscleId =
  // ---- Chest ----
  | 'pec_clavicular' | 'pec_sternal' | 'pec_costal' | 'pec_minor' | 'serratus'
  // ---- Back ----
  | 'lats' | 'traps_upper' | 'traps_mid' | 'traps_lower'
  | 'rhomboids' | 'teres_major' | 'erectors'
  // ---- Shoulders ----
  | 'delt_front' | 'delt_side' | 'delt_rear' | 'rotator_cuff'
  // ---- Arms ----
  | 'biceps_long' | 'biceps_short' | 'brachialis' | 'brachioradialis'
  | 'triceps_long' | 'triceps_lateral' | 'triceps_medial'
  | 'forearm_flexors' | 'forearm_extensors'
  // ---- Legs ----
  | 'rectus_femoris' | 'vastus_lateralis' | 'vastus_medialis' | 'vastus_intermedius'
  | 'bf_long' | 'bf_short' | 'semitendinosus' | 'semimembranosus'
  | 'glute_max' | 'glute_med' | 'glute_min' | 'adductors' | 'hip_flexors'
  | 'gastrocnemius' | 'soleus' | 'tibialis_anterior'
  // ---- Core ----
  | 'abs_upper' | 'abs_lower' | 'obliques_external' | 'obliques_internal' | 'transverse_abs'

export interface Muscle {
  id: MuscleId
  name: string
  short: string
  group: MuscleGroupId
  /** Plain-language note on what this head actually does and why it matters. */
  role: string
}

/** A muscle plus how much of the exercise's work it takes, as a percentage. */
export interface MuscleShare {
  muscle: MuscleId
  share: number
}

export interface Alternative {
  name: string
  /** Equipment in Yadu's gym that performs it. */
  equipment: string
  /** Why you'd pick this one instead. */
  why: string
  dbId?: string
}

export interface Exercise {
  id: string
  name: string
  /** The exact machine / kit in the gym. */
  equipment: string
  /** free-exercise-db id, used for the two animation frames. */
  dbId?: string
  /** Primary movers, shares should total ~100. */
  primary: MuscleShare[]
  /** Assisting muscles, no share given. */
  secondary: MuscleId[]
  /** 2-4 setup and execution cues. */
  cues: string[]
  /** The single most common error on this lift. */
  mistake: string
  /** Exactly three alternatives. */
  alternatives: Alternative[]
  /** Optional coaching note specific to Yadu's plan. */
  note?: string
}

export interface Block {
  exerciseId: string
  sets: number
  repsLow: number
  repsHigh: number
  /** Rest between sets, human readable. */
  rest: string
  /** Optional per-day instruction, e.g. "last set as a drop set". */
  note?: string
}

export type DayKind = 'core' | 'addon'

export interface Day {
  id: string
  /** Short label for the tab, e.g. "Day 1". */
  label: string
  title: string
  subtitle: string
  kind: DayKind
  /** Suggested weekday. */
  weekday: string
  estMinutes: number
  blocks: Block[]
}

export interface Program {
  id: string
  name: string
  summary: string
  days: Day[]
}

export interface SetLog {
  weight: string
  reps: string
}

/** One exercise's logged sets for one date. */
export interface ExerciseLog {
  date: string
  sets: SetLog[]
  note?: string
}

export type LogStore = Record<string, ExerciseLog[]>
