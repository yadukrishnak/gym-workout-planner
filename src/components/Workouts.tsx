import { useState } from 'react'
import type { Day, LogStore, Program } from '../types'
import { EXERCISE_BY_ID, EXERCISES } from '../data/exercises'
import { dose, startingBlock } from '../data/exercisePlanning'
import { localDate, newWorkout, persist, sessionBlock, usePlanner, type Workout } from '../lib/planner'
import { PageTitle } from './TrainingWorkspace'

export function SessionStart({program,day,date}:{program:Program;day:Day;date?:string}) {
  const {workouts}=usePlanner()
  const [when,setWhen]=useState(()=>date || localDate(new Date()))
  const [error,setError]=useState('')
  const existing=workouts.filter(w=>w.date===when && w.programId===program.id && w.dayId===day.id)
  function start() {
    if (!when) return
    const w=newWorkout(program,day,when)
    const message=persist(w)
    if (message)setError(message);else window.location.hash='/workout/'+w.id
  }
  return <section className="sheet launch"><small>Workout log</small><h2>{day.title}</h2><p>{program.name} · {day.blocks.length} exercises</p>
  <label>Workout date<input type="date" required value={when} onChange={e=>setWhen(e.target.value)}/></label>
  {existing.map((w,i)=><a className="alternative" key={w.id} href={'#/workout/'+w.id}>{w.complete?'Review':'Resume'} workout {i+1} →</a>)}
  <button className="action" disabled={!when} onClick={start}>{existing.length?'Start another workout':'Start workout'}</button>
  {error && <p role="alert">{error}</p>}</section>
}
export function WorkoutView({w,legacy}:{w:Workout;legacy:LogStore}) {
  const {workouts}=usePlanner()
  const [error,setError]=useState('')
  const filled=w.blocks.flatMap(b=>b.entries).filter(e=>Number(e.reps)>0).length
  function save(next:Workout) {setError(persist(next,w))}
  return <><PageTitle title={w.title} subtitle={w.routine+' · '+w.date}/>
  <div className="workout-bar"><span>{w.complete?'Completed':'In progress'} · {filled} sets recorded</span><button disabled={!w.complete&&!filled} onClick={()=>save({...w,complete:!w.complete})}>{w.complete?'Reopen workout':'Finish workout'}</button></div>
  {error && <p role="alert">{error}</p>}
  {w.blocks.map((b,i)=>{
    const ex=EXERCISE_BY_ID[b.exerciseId]
    const alternatives=[...ex.altIds,...EXERCISES.map(e=>e.id)].filter((id,n,all)=>id!==ex.id&&all.indexOf(id)===n)
    const prior=workouts.filter(other=>other.id!==w.id && other.date<=w.date).flatMap(other=>other.blocks.filter(x=>x.exerciseId===ex.id).map(x=>({date:other.date,sets:x.entries}))).concat(legacy[ex.id]?.filter(l=>l.date<=w.date)??[]).filter(x=>x.sets.some(s=>s.reps)).sort((a,b)=>b.date.localeCompare(a.date))[0]
    const replace=(next:typeof b)=>save({...w,blocks:w.blocks.map((old,n)=>i===n?next:old)})
    const hasEntries=b.entries.some(s=>s.weight||s.reps)
    return <section className="sheet workout-block" key={i}><small>Exercise {i+1} of {w.blocks.length}</small><h2><a href={'#/exercise/'+ex.id}>{ex.name}</a></h2><p>{dose(b)} · Rest {b.rest}</p>
    {prior && <p className="previous">Previous · {prior.date} · {prior.sets.filter(s=>s.reps).map(s=>(s.weight?s.weight+' kg × ':'')+s.reps+(b.isTime?' sec':' reps')).join(' / ')}</p>}
    <fieldset disabled={w.complete}><div className="sets-table"><strong>Set</strong><strong>Load (kg)</strong><strong>{b.isTime?'Seconds':'Reps'}</strong>
    {b.entries.map((s,n)=><div className="set-row" key={n}><span>{n+1}</span>{(['weight','reps'] as const).map(k=><input key={k} aria-label={ex.name+' set '+(n+1)+' '+(k==='reps'&&b.isTime?'seconds':k)} type="number" min={k==='weight'?0:1} step={k==='weight'?'any':1} value={s[k]} onChange={e=>{
      if(!e.target.validity.valid) return
      replace({...b,entries:b.entries.map((old,j)=>j===n?{...old,[k]:e.target.value}:old)})
    }}/>)}</div>)}</div>
    {!w.complete&&!hasEntries&&<label className="add-ex">Replace movement<select value="" onChange={e=>replace(sessionBlock(startingBlock(EXERCISE_BY_ID[e.target.value])))}><option value="">Choose a replacement…</option>{alternatives.map(id=><option key={id} value={id}>{EXERCISE_BY_ID[id]?.name}</option>)}</select></label>}</fieldset></section>
  })}<a className="private-link" href="#/progress">View training history →</a></>
}

export function SessionHistory({legacy}:{legacy:LogStore}) {
  const {workouts}=usePlanner()
  const [filter,setFilter]=useState('')
  const visits=[...workouts].reverse().sort((a,b)=>b.date.localeCompare(a.date))
  const performed=visits.flatMap(w=>w.blocks.map((b,i)=>({date:w.date,id:b.exerciseId,sets:b.entries,isTime:b.isTime,key:w.id+i})))
  const previous=Object.entries(legacy).flatMap(([id,logs])=>logs.map(l=>({...l,id,isTime:EXERCISE_BY_ID[id]?startingBlock(EXERCISE_BY_ID[id]).isTime:false,key:id+l.date})))
  const records=[...performed,...previous].filter(r=>r.sets.some(s=>s.weight||s.reps)).sort((a,b)=>b.date.localeCompare(a.date))
  const ids=[...new Set(records.map(r=>r.id))]
  const series=records.filter(r=>r.id===filter)
  const measured=series.flatMap(row=>row.sets.filter(set=>Number(set.reps)>0))
  const bestLoad=measured.reduce((best,set)=>Math.max(best,Number(set.weight)||0),0)
  const bestCount=measured.reduce((best,set)=>Math.max(best,Number(set.reps)),0)
  return <><PageTitle title="Training progress" subtitle="Compare sets across workouts and pick up an unfinished session."/>
  <div className="pair"><div className="sheet"><small>Workouts finished</small><h2>{visits.filter(w=>w.complete).length}</h2></div><div className="sheet"><small>Days logged</small><h2>{new Set(records.map(r=>r.date)).size}</h2></div></div>
  <div className="section-head"><h2>Workout history</h2></div>{visits.length?<div className="history">{visits.map(w=><div key={w.id}><a href={'#/workout/'+w.id}>{w.title} →</a><small>{w.date}</small><p>{w.routine} · {w.complete?'Completed':'In progress'}</p></div>)}</div>:<p className="empty">Start a dated workout from your schedule to see it here.</p>}
  <div className="section-head"><h2>Exercise progress</h2></div><section className="sheet"><label className="add-ex">Movement<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">Choose a logged exercise…</option>{ids.map(id=><option key={id} value={id}>{EXERCISE_BY_ID[id]?.name??id}</option>)}</select></label>
  {filter && <><div className="pair"><div><small>Heaviest recorded load</small><h2>{bestLoad?bestLoad+' kg':'—'}</h2></div><div><small>Best single set</small><h2>{bestCount || '—'} {series[0]?.isTime?'sec':'reps'}</h2></div></div><h3 className="section-head">Load and performance by date</h3>{series.map(r=><p className="trend" key={r.key}><b>{r.date}</b> {r.sets.filter(s=>s.weight||s.reps).map(s=>(s.weight?s.weight+' kg × ':'')+(s.reps||'—')+(r.isTime?' sec':' reps')).join(' / ')}</p>)}</>}</section>
  {previous.length>0 && <><div className="section-head"><h2>Earlier exercise logs</h2></div><div className="history">{previous.sort((a,b)=>b.date.localeCompare(a.date)).map(r=><div key={r.key}><a href={'#/exercise/'+r.id}>{EXERCISE_BY_ID[r.id]?.name??r.id}</a><small>{r.date}</small><p>{r.sets.filter(s=>s.reps||s.weight).map(s=>(s.weight?s.weight+' kg × ':'')+(s.reps||'—')+(r.isTime?' sec':' reps')).join(' / ')}</p></div>)}</div></>}
  </>
}

