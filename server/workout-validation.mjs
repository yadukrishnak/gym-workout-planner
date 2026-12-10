import { EXERCISE_BY_ID } from '../src/data/exercises/index.ts'
import { ManagementError } from './pilot-admin.mjs'

export const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const levels = ['beginner', 'intermediate', 'advanced']
const muscleGroups = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core']
export const todayUtc = () => new Date().toISOString().slice(0, 10)
export const cleanDate = value => typeof value === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
export const shift = (date, delta) => new Date(Date.parse(date) + delta * 86400000).toISOString().slice(0, 10)
export const weekday = date => weekdays[(new Date(date).getUTCDay() + 6) % 7]
const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const integer = (value, max) => Number.isInteger(value) && value > 0 && value <= max
const fail = message => { throw new ManagementError(400, message) }

export function cleanProgramme(input, id, custom) {
  const name = text(input?.name, 100)
  const summary = text(input?.summary, 1600)
  const objective = text(input?.objective, 240)
  if (!name || !summary || !objective || !levels.includes(input.level) || !cleanDate(input.startDate) ||
      (input.endDate && (!cleanDate(input.endDate) || input.endDate < input.startDate))) fail('Enter a name, description, objective, level, and valid dates.')
  if (!Array.isArray(input.days) || !input.days.length || input.days.length > 7) fail('Add one to seven training days.')
  const movements = new Map(custom.map(item => [item.id, item]))
  const used = new Set()
  const known = id => typeof id === 'string' && (Object.hasOwn(EXERCISE_BY_ID, id) || movements.has(id))
  const seen = new Set()
  const days = input.days.map(day => {
    if (!day || !weekdays.includes(day.weekday) || seen.has(day.weekday) || !text(day.title, 90) ||
        !integer(day.estMinutes, 600) || !Array.isArray(day.blocks) || !day.blocks.length || day.blocks.length > 18) {
      fail('Each training day needs a unique weekday, name, duration and one to eighteen exercises.')
    }
    seen.add(day.weekday)
    const blocks = day.blocks.map(block => {
      const isTime = block?.isTime === true
      if (!block || !known(block.exerciseId) || !integer(block.sets, 20) ||
          !integer(block.repsLow, isTime ? 86400 : 500) || !integer(block.repsHigh, isTime ? 86400 : 500) ||
          block.repsLow > block.repsHigh || !text(block.rest, 50)) fail('Check each exercise, set count, repetition range, and rest.')
      const altIds = block.altIds ?? []
      if (!Array.isArray(altIds) || altIds.length > 5 || altIds.some(alt => alt === block.exerciseId || !known(alt))) fail('Choose up to five valid alternatives.')
      const weightKg = block.weightKg
      if (weightKg !== undefined && weightKg !== null && (!Number.isFinite(weightKg) || weightKg < 0 || weightKg > 1000)) fail('Enter a valid suggested weight.')
      for (const move of [block.exerciseId, ...altIds]) if (movements.has(move)) used.add(move)
      return { exerciseId: block.exerciseId, sets: block.sets, repsLow: block.repsLow, repsHigh: block.repsHigh,
        rest: text(block.rest, 50), isTime, note: text(block.note, 500), altIds: [...new Set(altIds)], weightKg: weightKg ?? null }
    })
    return { id: day.weekday.toLowerCase(), weekday: day.weekday, label: day.weekday, title: text(day.title, 90),
      subtitle: text(day.subtitle, 600), kind: 'core', estMinutes: day.estMinutes, blocks }
  }).sort((a,b) => weekdays.indexOf(a.weekday) - weekdays.indexOf(b.weekday))
  return {
    startDate: input.startDate, endDate: input.endDate || null,
    program: { id, name, summary, objective, tagline: objective, level: input.level, days,
      daysPerWeek: days.length, sessionMinutes: Math.round(days.reduce((sum, day) => sum + day.estMinutes, 0) / days.length),
      goals: [], bestFor: '', tradeOff: '', equipment: '', customExercises: [...used].map(move => {
        const { id, name, description, instructions, group, level, equipment, videoId } = movements.get(move)
        return { id, name, description, instructions, group, level, equipment, videoId }
      }) },
  }
}

export function cleanCustomExercise(input, id) {
  const name = text(input?.name, 90)
  const description = text(input?.description, 700)
  const instructions = text(input?.instructions, 1000)
  if (!name || !description || !instructions || !muscleGroups.includes(input.group) || !levels.includes(input.level)) {
    fail('Enter a name, description, instructions, muscle group and level.')
  }
  const url = text(input.youtube, 250)
  let videoId = ''
  if (url) {
    try {
      const parsed = new URL(url)
      if (parsed.protocol !== 'https:') throw new Error()
      if (parsed.hostname === 'youtu.be') videoId = parsed.pathname.split('/')[1]
      else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)) {
        videoId = parsed.pathname === '/watch' ? parsed.searchParams.get('v') :
          /^\/(?:shorts|embed)\/([^/]+)$/.exec(parsed.pathname)?.[1]
      }
      if (!/^[\w-]{11}$/.test(videoId || '')) throw new Error()
    } catch { fail('Enter a valid HTTPS YouTube video link.') }
  }
  return { id, name, description, instructions, group: input.group, level: input.level,
    equipment: text(input.equipment, 120), videoId }
}

export function logDay(input, snapshot, date) {
  const day = snapshot.program.days.find(item => item.weekday === weekday(date))
  if (!day || !Array.isArray(input.entries) || input.entries.length !== day.blocks.length) fail('The workout prescription has changed. Reload the day.')
  const entries = input.entries.map((entry, i) => {
    const block = day.blocks[i]
    if (!entry || ![block.exerciseId, ...(block.altIds ?? [])].includes(entry.exerciseId) ||
        !Array.isArray(entry.sets) || entry.sets.length > block.sets) fail('Choose a prescribed exercise or its approved alternative.')
    const sets = entry.sets.map(set => {
      if (!set || !integer(set.reps, block.isTime ? 86400 : 500) ||
          !Number.isFinite(set.weightKg) || set.weightKg < 0 || set.weightKg > 1000) fail('Check recorded repetitions or seconds and kilograms.')
      return { reps: set.reps, weightKg: set.weightKg }
    })
    if (entry.done && !sets.length) fail('Record a set before marking an exercise complete.')
    return { exerciseId: entry.exerciseId, isTime: block.isTime === true, done: entry.done === true, sets }
  })
  if (!entries.some(entry => entry.sets.length)) fail('Record at least one set.')
  if (input.complete && !entries.every(entry => entry.done)) fail('Complete each exercise before marking the workout complete.')
  if (input.minutes != null && !integer(input.minutes, 600)) fail('Enter a valid workout duration.')
  return { title: day.title, entries, complete: input.complete === true, minutes: input.minutes ?? null, notes: text(input.notes, 1000) }
}
