import { useEffect, useState } from 'react'
import { dose } from '../data/exercisePlanning'
import { localDate } from '../lib/planner'
import { workoutRequest } from '../data/assignedWorkouts'
import type { PlanVersion, RecordedWorkout, WorkoutWorkspace } from '../data/assignedWorkouts'
import type { Day } from '../types'
import { dayName, periodBounds, scheduledVersion, shiftDate } from '../lib/workoutReports'
import { AssignedExercisePreview, exerciseName } from './AssignedPlanEditor'
import { WorkoutSpotlight } from './WorkoutSpotlight'
import { WorkoutReports } from './WorkoutReports'

export function CustomerWorkoutDashboard() {
  const [data,setData]=useState<WorkoutWorkspace>()
  const [error,setError]=useState('')
  const today=localDate(new Date())
  const [date,setDate]=useState(today)
  const [start]=periodBounds(date,'week')
  async function reload(){setData(await workoutRequest<WorkoutWorkspace>())}
  useEffect(()=>{
    let active=true
    workoutRequest<WorkoutWorkspace>().then(result=>{if(active)setData(result)}).catch(reason=>{if(active)setError(reason.message)})
    return ()=>{active=false}
  },[])
  if(!data)return <section className="sheet">{error?<p role="alert">{error}</p>:<p role="status">Loading workouts…</p>}</section>
  const record=data.sessions.find(log=>log.date===date)
  const snapshot=record?data.versions.find(version=>version._id===record.versionId):scheduledVersion(data.versions,date)
  const day=snapshot?.program.days.find(day=>day.weekday===dayName(date))
  return <div className="admin-management customer-workouts">
    <WorkoutSpotlight data={data} today={today} onOpen={nextDate => {
      setDate(nextDate)
      document.getElementById('customer-schedule')?.scrollIntoView()
    }}/>
    <p className="coach-credit">Trainer: {data.trainer?.name||data.trainer?.email||'Awaiting assignment'}</p>
    <section id="customer-schedule" className="sheet dashboard-section">
      <div className="section-head"><h2>Weekly schedule</h2><div className="assigned-actions">
        <button type="button" onClick={()=>setDate(shiftDate(date,-7))}>Previous week</button>
        <button type="button" onClick={()=>setDate(today)}>Today</button>
        <button type="button" onClick={()=>setDate(shiftDate(date,7))}>Next week</button>
      </div></div>
      <div className="routine-week">{Array.from({length:7},(_,i)=>shiftDate(start,i)).map(iso=>{
        const existing=data.sessions.find(log=>log.date===iso)
        const scheduled=scheduledVersion(data.versions,iso)
        const name=scheduled?.program.days.find(item=>item.weekday===dayName(iso))?.title
        return <button type="button" aria-label={dayName(iso)+' '+iso+' '+(existing?.complete?'Completed':existing?.title||name||'Rest')} aria-pressed={iso===date} key={iso} onClick={()=>setDate(iso)}>
          {dayName(iso).slice(0,3)} {iso.slice(8)}<small>{existing?.complete?'Completed':existing?.title||name||'Rest'}</small></button>
      })}</div>
      <div className="dashboard-reveal workout-day-detail" key={date}>
      <h3>{date===today?"Today's workout":dayName(date)+' · '+date}</h3>
      {snapshot&&day?<WorkoutRecorder key={date+snapshot._id+(record?.updatedAt??'')} snapshot={snapshot} day={day}
        date={date} today={today} record={record} onSaved={reload}/>:<p>No workout is scheduled for this day.</p>}
      </div>
    </section>
    <WorkoutReports data={data} customer={data.members[0]?.email} sectionId="customer-progress"/>
  </div>
}

function WorkoutRecorder({snapshot,day,date,today,record,onSaved}:{snapshot:PlanVersion;day:Day;date:string;today:string;
  record?:RecordedWorkout;onSaved:()=>Promise<void>}) {
  const [entries,setEntries]=useState(()=>day.blocks.map((block,index)=>{
    const existing=record?.entries[index]
    return {exerciseId:existing?.exerciseId??block.exerciseId,done:existing?.done??false,
      sets:Array.from({length:block.sets},(_,i)=>({reps:existing?.sets[i]?.reps?.toString()??'',weightKg:existing?.sets[i]?.weightKg?.toString()??''}))}
  }))
  const [notes,setNotes]=useState(record?.notes??'')
  const [minutes,setMinutes]=useState(record?.minutes?.toString()??'')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const custom=snapshot.program.customExercises??[]
  const readOnly=date>today||record?.complete===true
  function update(index:number, change:Partial<typeof entries[number]>) {
    setEntries(current=>current.map((item,i)=>i===index?{...item,...change}:item))
  }
  async function save(complete:boolean){
    setError('')
    setBusy(true)
    try{
      if(entries.some(entry=>entry.sets.some(set=>!set.reps&&set.weightKg)))throw Error('Enter repetitions or seconds for every recorded weight.')
      await workoutRequest({action:'log-workout',versionId:snapshot._id,date,today,notes,minutes:minutes?Number(minutes):null,complete,
        expectedUpdatedAt:record?.updatedAt??null,
        entries:entries.map(entry=>({...entry,sets:entry.sets.filter(set=>set.reps).map(set=>({reps:Number(set.reps),weightKg:Number(set.weightKg)}))}))})
      await onSaved()
    }catch(reason){setError(reason instanceof Error?reason.message:'The workout could not be saved.')}
    finally{setBusy(false)}
  }
  return <form className="planner-form" onSubmit={event=>{event.preventDefault();void save(false)}}>
    <h4>{day.title}</h4>{day.subtitle&&<p>{day.subtitle}</p>}
    {day.blocks.map((block,i)=>{
      const entry=entries[i]
      return <fieldset className="block-editor" key={i} disabled={readOnly||busy}>
        <legend>{exerciseName(block.exerciseId,custom)}</legend>
        <p>{dose(block)} · Rest {block.rest}{block.weightKg!=null?' · Suggested '+block.weightKg+' kg':''}</p>
        {block.note&&<p>{block.note}</p>}
        {!!block.altIds?.length&&<label>Exercise performed<select value={entry.exerciseId} onChange={e=>update(i,{exerciseId:e.target.value})}>
          {[block.exerciseId,...block.altIds].map(id=><option value={id} key={id}>{exerciseName(id,custom)}</option>)}
        </select></label>}
        <details><summary>Exercise demonstration and instructions</summary><AssignedExercisePreview id={entry.exerciseId} custom={custom}/></details>
        {!readOnly||record?entry.sets.map((set,j)=><div className="field-grid" key={j}>
          <label>Set {j+1} {block.isTime?'seconds':'reps'}<input type="number" min={1} max={block.isTime?86400:500}
            value={set.reps} onChange={e=>update(i,{sets:entry.sets.map((s,n)=>n===j?{...s,reps:e.target.value}:s)})}/></label>
          <label>Weight (kg)<input type="number" min={0} max={1000} step="any"
            value={set.weightKg} onChange={e=>update(i,{sets:entry.sets.map((s,n)=>n===j?{...s,weightKg:e.target.value}:s)})}/></label>
        </div>):null}
        {!readOnly||record?<label className="switch"><input type="checkbox" checked={entry.done} onChange={e=>update(i,{done:e.target.checked})}/> Exercise complete</label>:null}
      </fieldset>
    })}
    {record?.complete&&<p role="status" className="workout-complete">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1"/></svg>
      Workout completed.
    </p>}
    {!readOnly&&<div className="field-grid"><label>Workout minutes<input type="number" min={1} max={600} value={minutes} onChange={e=>setMinutes(e.target.value)}/></label>
      <label>Session notes<textarea maxLength={1000} value={notes} onChange={e=>setNotes(e.target.value)}/></label></div>}
    {readOnly&&record&&<p>{record.minutes?record.minutes+' minutes. ':''}{record.notes}</p>}
    {error&&<p role="alert">{error}</p>}
    {!readOnly&&<div className="assigned-actions"><button className="action" disabled={busy}>Save progress</button>
      <button type="submit" className="alternative" disabled={busy||!entries.every(entry=>entry.done)} onClick={e=>{
        e.preventDefault();if(e.currentTarget.form?.reportValidity())void save(true)
      }}>Complete workout</button></div>}
  </form>
}
