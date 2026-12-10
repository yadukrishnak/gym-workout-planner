import { useSyncExternalStore } from 'react'
import type { Block, Day, Program, SetLog } from '../types'

export const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
export type SessionBlock = Block & { entries:SetLog[] }
export interface Workout {
  id:string
  programId:string
  dayId:string
  date:string
  title:string
  routine:string
  complete:boolean
  blocks:SessionBlock[]
}
type Records = { routines:Program[]; workouts:Workout[] }
const prefix = 'formline-v3/'
function readRecords():Records {
  const result:Records = {routines:[],workouts:[]}
  try {
    for (let i=0;i<localStorage.length;i++) {
      const key=localStorage.key(i)
      if (!key?.startsWith(prefix)) continue
      try {
        const item=JSON.parse(localStorage.getItem(key) ?? 'null')
        if (item?.id && key===prefix+'routine/'+item.id && Array.isArray(item.days)) result.routines.push(item)
        if (item?.id && key===prefix+'workout/'+item.id && Array.isArray(item.blocks)) result.workouts.push(item)
      } catch { continue }
    }
  } catch { /* Browser storage may be blocked. Saving reports this explicitly. */ }
  return result
}
let records=readRecords()
const listeners=new Set<()=>void>()
function refresh() {
  records=readRecords()
  listeners.forEach(fn=>fn())
}
window.addEventListener('storage',e=>{if (!e.key || e.key.startsWith(prefix)) refresh()})
function subscribe(fn:()=>void) { listeners.add(fn);return ()=>{listeners.delete(fn)} }
export function usePlanner() {return useSyncExternalStore(subscribe,()=>records)}
export function persist(item:Program|Workout,previous?:Program|Workout) {
  const key=prefix+('days' in item?'routine/':'workout/')+item.id
  try {
    if (previous && JSON.stringify(previous)!==localStorage.getItem(key)) {
      refresh()
      return 'This item changed in another tab. Reopen it to use the latest version.'
    }
    localStorage.setItem(key,JSON.stringify(item))
  } catch { return 'Could not save. Check available browser storage and try again.' }
  refresh()
  return ''
}
export function sessionBlock(block:Block):SessionBlock {
  return {...block,entries:Array.from({length:block.sets},()=>({weight:'',reps:''}))}
}
export function newWorkout(program:Program,day:Day,date:string):Workout {
  return {id:crypto.randomUUID(),programId:program.id,dayId:day.id,date,title:day.title,routine:program.name,complete:false,blocks:day.blocks.map(sessionBlock)}
}
export function localDate(d:Date) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}

