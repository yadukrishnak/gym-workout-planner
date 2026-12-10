import type { Program, Level } from '../types'

export interface CustomExercise {
  id: string
  name: string
  description: string
  instructions: string
  group: string
  level: Level
  equipment: string
  videoId: string
}
export type AssignedProgram = Program & { objective?: string; customExercises?: CustomExercise[] }
export type PlanStatus = 'draft' | 'published' | 'paused' | 'inactive'
export interface AssignedPlan {
  planId: string
  customerEmail: string
  program: AssignedProgram
  status: PlanStatus
  revision?: number
  versionId?: string
  trainerEmail?: string
  createdBy?: string
  startDate?: string
  endDate?: string | null
}
export interface PlanVersion {
  _id: string
  planId: string
  customerEmail: string
  program: AssignedProgram
  startsOn: string
  endsBefore: string | null
  endDate: string | null
}
export interface PerformanceEntry {
  exerciseId: string
  isTime?: boolean
  done: boolean
  sets: { reps: number; weightKg: number }[]
}
export interface RecordedWorkout {
  customerEmail: string
  date: string
  versionId: string
  planId: string
  title: string
  complete: boolean
  entries: PerformanceEntry[]
  minutes: number | null
  notes: string
  updatedAt?: string
}
export interface WorkoutWorkspace {
  viewerEmail: string
  members: { email: string; name?: string; createdAt?: string; active: boolean; pending?: boolean }[]
  programmes: AssignedPlan[]
  versions: PlanVersion[]
  sessions: RecordedWorkout[]
  customExercises: CustomExercise[]
  trainer: { email: string; name?: string } | null
}

export async function workoutRequest<T>(body?: object): Promise<T> {
  const response = await fetch('/api/workouts', body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : { cache: 'no-store' })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Workout workspace unavailable.')
  return result
}
