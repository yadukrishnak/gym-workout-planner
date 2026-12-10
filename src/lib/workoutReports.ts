import type { PlanVersion, WorkoutWorkspace } from '../data/assignedWorkouts'
import { weekdays, localDate } from './workoutCalendar.ts'
import { EXERCISE_BY_ID } from '../data/exercises/index.ts'
import { MUSCLE_BY_ID } from '../data/muscles.ts'

export function shiftDate(date: string, delta: number) {
  return new Date(Date.parse(date) + delta * 86400000).toISOString().slice(0,10)
}
export function dayName(date: string) {
  return weekdays[(new Date(date).getUTCDay()+6)%7]
}
export function periodBounds(date: string, period: 'week' | 'month') {
  if (period==='week') {
    const start=shiftDate(date,-weekdays.indexOf(dayName(date)))
    return [start,shiftDate(start,6)] as const
  }
  return [date.slice(0,7)+'-01',new Date(Date.UTC(Number(date.slice(0,4)),Number(date.slice(5,7)),0)).toISOString().slice(0,10)] as const
}

export function scheduledVersion(versions: PlanVersion[], date: string, email?: string) {
  return versions.find(version => (!email || version.customerEmail===email) && version.startsOn<=date &&
    (!version.endsBefore || date<version.endsBefore) && (!version.endDate || date<=version.endDate) &&
    version.program.days.some(day=>day.weekday===dayName(date)))
}

export function workoutReport(data: WorkoutWorkspace, period: 'week' | 'month', email?: string) {
  const today=localDate(new Date())
  const [start,end]=periodBounds(today,period)
  const members=data.members.filter(member=>!email||member.email===email)
  const roster=new Set(members.map(m=>m.email))
  const logs=data.sessions.filter(log=>roster.has(log.customerEmail)&&log.date>=start&&log.date<=end).sort((a,b)=>a.date.localeCompare(b.date))
  const versionsByCustomer=new Map<string,PlanVersion[]>()
  const versionsById=new Map(data.versions.map(version=>[version._id,version]))
  for(const version of data.versions){
    const versions=versionsByCustomer.get(version.customerEmail)??[]
    versions.push(version)
    versionsByCustomer.set(version.customerEmail,versions)
  }
  const logged=new Map(logs.map(log=>[log.customerEmail+'|'+log.date,log]))
  const upcoming:{email:string;date:string;title:string}[]=[]
  let scheduled=0, finished=0, missed=0, pending=0, volume=0
  const groups=new Map<string,number>()
  const performance=new Map<string,{exerciseId:string;name:string;first:number;latest:number;count:number}>()
  const trends=new Map<string,{completed:number;scheduled:number}>()
  for(let date=start;date<=end;date=shiftDate(date,1)){
    const counts={completed:0,scheduled:0}
    for(const member of members){
      const version=scheduledVersion(versionsByCustomer.get(member.email)??[],date)
      const log=logged.get(member.email+'|'+date)
      if(!version&&!log)continue
      scheduled++
      counts.scheduled++
      if(log?.complete){finished++;counts.completed++}
      else if(date<today)missed++
      else{
        pending++
        if(version)upcoming.push({email:member.email,date,title:version.program.days.find(day=>day.weekday===dayName(date))?.title??'Workout'})
      }
    }
    if(counts.scheduled)trends.set(date,counts)
  }
  for(const log of logs){
    for(const entry of log.entries){
      if(!entry.sets.length)continue
      const ex=EXERCISE_BY_ID[entry.exerciseId]
      const custom=versionsById.get(log.versionId)?.program.customExercises?.find(item=>item.id===entry.exerciseId)
      const groupList=ex?[...new Set(ex.primary.map(item=>MUSCLE_BY_ID[item.muscle].group))]:custom?[custom.group]:[]
      for(const group of groupList)groups.set(group,(groups.get(group)??0)+entry.sets.length)
      if(entry.isTime)continue
      volume+=entry.sets.reduce((sum,set)=>sum+set.reps*set.weightKg,0)
      const best=Math.max(...entry.sets.map(set=>set.weightKg))
      const key=log.customerEmail+'|'+entry.exerciseId
      const previous=performance.get(key)
      performance.set(key,{exerciseId:entry.exerciseId,name:ex?.name??custom?.name??entry.exerciseId,
        first:previous?.first??best,latest:best,count:(previous?.count??0)+1})
    }
  }
  return { start,end,scheduled,finished,missed,pending,volume,upcoming,trends:[...trends],active:members.filter(m=>m.active).length,
    engagement:new Set(logs.map(log=>log.customerEmail)).size,logs:logs.reverse(),
    groups:[...groups].sort((a,b)=>b[1]-a[1]),
    improvements:[...performance.values()].filter(item=>item.count>1&&item.latest>item.first) }
}
