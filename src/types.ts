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
  role: string
}

/** A muscle plus how much of the exercise's work it takes, as a percentage. */
export interface MuscleShare {
  muscle: MuscleId
  share: number
}

/** What you need to perform it. Drives the equipment filter. */
export type EquipmentType =
  | 'machine' | 'cable' | 'barbell' | 'dumbbell' | 'smith' | 'bodyweight' | 'other'

/** Movement pattern tag, the convention most training sites use. */
export type Pattern =
  | 'horizontal-push' | 'vertical-push' | 'horizontal-pull' | 'vertical-pull'
  | 'squat' | 'hinge' | 'lunge' | 'isolation' | 'carry' | 'core' | 'cardio' | 'mobility'

export type Level = 'beginner' | 'intermediate' | 'advanced'

export interface Exercise {
  id: string
  name: string
  /** Human-readable equipment, e.g. "Cable station + rope". */
  equipment: string
  equipmentType: EquipmentType
  pattern: Pattern
  level: Level
  /** free-exercise-db id, used for the two animation frames. */
  dbId?: string
  /** Primary movers; shares should total ~100. */
  primary: MuscleShare[]
  secondary: MuscleId[]
  cues: string[]
  mistake: string
  /**
   * Alternatives, as ids of OTHER exercises in this library. Referencing
   * rather than inlining is what lets an alternative render the same full
   * card: animation, muscle breakdown, cues and its own alternatives.
   */
  altIds: string[]
  /** Optional extra coaching note. */
  note?: string
}

export interface Block {
  exerciseId: string
  sets: number
  repsLow: number
  repsHigh: number
  rest: string
  /** Reps are seconds, for planks and carries. */
  isTime?: boolean
  note?: string
  weightKg?: number | null
  altIds?: string[]
}

export type DayKind = 'core' | 'addon'

export interface Day {
  id: string
  label: string
  title: string
  subtitle: string
  kind: DayKind
  weekday: string
  estMinutes: number
  blocks: Block[]
}

export type Goal = 'muscle' | 'strength' | 'fat-loss' | 'general'

export interface Program {
  id: string
  name: string
  /** One line for the dashboard card. */
  tagline: string
  summary: string
  daysPerWeek: number
  level: Level
  goals: Goal[]
  /** Typical session length in minutes. */
  sessionMinutes: number
  /** Plain-language "who is this for". */
  bestFor: string
  /** Honest note on the trade-off this split makes. */
  tradeOff: string
  equipment: string
  days: Day[]
}

export interface SetLog {
  weight: string
  reps: string
}

export interface ExerciseLog {
  date: string
  sets: SetLog[]
  note?: string
}

export type LogStore = Record<string, ExerciseLog[]>
