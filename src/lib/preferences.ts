import { PROGRAMS } from '../data/programs'

export type Preferences = { name: string; programId: string; monday: boolean }
const defaults: Preferences = { name: '', programId: PROGRAMS[0].id, monday: true }
export function readPreferences(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem('training-preferences') ?? '{}')
    return {
      name: typeof value?.name === 'string' ? value.name : '',
      programId: typeof value?.programId === 'string' ? value.programId : defaults.programId,
      monday: value?.monday !== false,
    }
  } catch { return defaults }
}
