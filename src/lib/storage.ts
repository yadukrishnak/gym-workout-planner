import type { ExerciseLog, LogStore } from '../types'

const KEY = 'workout-log-v1'

/**
 * All reads and writes are wrapped: storage can be unavailable in private
 * windows or with site data blocked, and the app must still render.
 */
export function loadLogs(): LogStore {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null ? (parsed as LogStore) : {}
  } catch {
    return {}
  }
}

export function saveLogs(store: LogStore): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(store))
    return true
  } catch {
    return false
  }
}

export function todayISO(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Most recent entry for an exercise that is NOT from today. */
export function lastSession(
  store: LogStore,
  exerciseId: string,
): ExerciseLog | null {
  const entries = store[exerciseId]
  if (!entries || entries.length === 0) return null
  const today = todayISO()
  const prior = entries.filter((e) => e.date !== today)
  if (prior.length === 0) return null
  return prior.reduce((a, b) => (a.date > b.date ? a : b))
}

export function todaySession(
  store: LogStore,
  exerciseId: string,
): ExerciseLog | null {
  const entries = store[exerciseId]
  if (!entries) return null
  return entries.find((e) => e.date === todayISO()) ?? null
}

export function upsertToday(
  store: LogStore,
  exerciseId: string,
  log: ExerciseLog,
): LogStore {
  const entries = store[exerciseId] ? [...store[exerciseId]] : []
  const idx = entries.findIndex((e) => e.date === log.date)
  if (idx >= 0) entries[idx] = log
  else entries.push(log)
  // Keep the file small: last 60 sessions per exercise is plenty.
  const trimmed = entries.sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-60)
  return { ...store, [exerciseId]: trimmed }
}

export function exportLogs(store: LogStore): string {
  return JSON.stringify(store, null, 2)
}
