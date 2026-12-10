import { useState } from 'react'
import { startingBlock } from '../data/exercisePlanning'
import { localDate, usePlanner } from '../lib/planner'
import { EXERCISE_BY_ID } from '../data/exercises'
import type { LogStore, Program } from '../types'

import type { Preferences } from '../lib/preferences'

const weekday = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long' })
function offset(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}
function weekStart(d: Date, monday: boolean) {
  return offset(d, -((d.getDay() + (monday ? 6 : 0)) % 7))
}
const shortDate = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const dayLink = (p:Program,id:string,date:Date) => '#/program/'+p.id+'/'+id+'/'+localDate(date)

export function Week({ program, start }: { program: Program; start: Date }) {
  const [today] = useState(() => new Date().toDateString())
  return <div className="week-grid">{Array.from({ length: 7 }, (_, i) => {
    const date = offset(start, i)
    const day = program.days.find(d => d.weekday === weekday(date))
    const content = <><small>{weekday(date).slice(0,3)}</small><strong>{date.getDate()}</strong><span>{day?.title ?? 'Rest'}</span></>
    const style = 'week-cell' + (date.toDateString() === today ? ' today' : '') + (day ? ' training' : '')
    return day ? <a className={style} key={i} href={dayLink(program, day.id,date)}>{content}</a> : <div className={style} key={i}>{content}</div>
  })}</div>
}

export function Overview({ program, prefs, store }: { program: Program; prefs: Preferences; store: LogStore }) {
  const [today] = useState(() => new Date())
  const nextDate = Array.from({ length: 7 }, (_, i) => offset(today,i)).find(date => program.days.some(d => d.weekday === weekday(date)))!
  const next = program.days.find(d => d.weekday === weekday(nextDate))!
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><i/> Training overview</div><h1>Your training<br/><em>floor.</em></h1>
      <p>{prefs.name ? prefs.name + ', your' : 'Your'} programme, weekly schedule and lifting log in one place.</p>
      <a className="action" href={dayLink(program,next.id,nextDate)}>Open next workout <b>↗</b></a></div>
    </section>
    <div className="section-head"><div><small>Workout schedule</small><h2>This week</h2></div><a href="#/schedule">View calendar →</a></div>
    <Week program={program} start={weekStart(today,prefs.monday)}/>
    <div className="pair"><section className="sheet"><small>Current programme</small><h2>{program.name}</h2><p>{program.daysPerWeek} days per week · {program.sessionMinutes} min per session</p><a href={'#/program/'+program.id}>View programme →</a></section>
    <section className="sheet"><small>Next workout · {shortDate(nextDate)}</small><h2>{next.title}</h2><p>{next.blocks.length} exercises · {next.estMinutes} min</p><a href={dayLink(program,next.id,nextDate)}>Open session →</a></section></div>
    <Progress store={store} compact/>
  </>
}

export function Calendar({ program, monday }: { program: Program; monday: boolean }) {
  const [date,setDate] = useState(() => new Date())
  const [monthly,setMonthly] = useState(false)
  const first = new Date(date.getFullYear(),date.getMonth(),1)
  const start = weekStart(monthly ? first : date,monday)
  const weeks = Math.ceil((((first.getDay() + (monday ? 6 : 0)) % 7) + new Date(date.getFullYear(),date.getMonth()+1,0).getDate()) / 7)
  function step(n: number) { setDate(monthly ? new Date(date.getFullYear(),date.getMonth()+n,1) : offset(date,n*7)) }
  return <><PageTitle title="Workout schedule" subtitle={program.name}/><div className="toolbar"><div className="segmented">{['Week','Month'].map((s,i)=><button key={s} aria-pressed={monthly===Boolean(i)} onClick={()=>setMonthly(Boolean(i))}>{s}</button>)}</div><button onClick={()=>setDate(new Date())}>Today</button></div>
  <div className="section-head"><h2>{monthly ? date.toLocaleDateString(undefined,{month:'long',year:'numeric'}) : shortDate(start)+' – '+shortDate(offset(start,6))}</h2><div className="controls"><button aria-label="Previous period" onClick={()=>step(-1)}>←</button><button aria-label="Next period" onClick={()=>step(1)}>→</button></div></div>
  <div className={monthly ? 'month' : ''}>{Array.from({length:monthly ? weeks : 1},(_,i)=><Week key={i} start={offset(start,i*7)} program={program}/>)}</div></>
}

export function PageTitle({ title, subtitle }: { title:string; subtitle:string }) {
  return <header className="page-title"><h1>{title}</h1><p>{subtitle}</p></header>
}

export function Progress({ store, compact=false }: { store:LogStore; compact?:boolean }) {
  const {workouts}=usePlanner()
  const recent=workouts.flatMap(w=>w.blocks.filter(b=>b.entries.some(e=>e.weight||e.reps)).map((b,i)=>({id:b.exerciseId,date:w.date,sets:b.entries,isTime:b.isTime,key:w.id+i})))
  const older = Object.entries(store).flatMap(([id,logs])=>logs.map(log=>({id,...log,isTime:EXERCISE_BY_ID[id] && startingBlock(EXERCISE_BY_ID[id]).isTime,key:id+log.date}))).sort((a,b)=>b.date.localeCompare(a.date))
  const rows=[...recent,...older].sort((a,b)=>b.date.localeCompare(a.date))
  const sets = rows.flatMap(row=>row.sets).filter(s=>s.weight || s.reps)
  return <section>{compact ? <div className="section-head"><h2>Recent activity</h2><a href="#/progress">View progress →</a></div> : <><PageTitle title="Training progress" subtitle="Your recorded sets and training history on this device."/><div className="pair"><div className="sheet"><small>Days logged</small><h2>{new Set(rows.map(r=>r.date)).size}</h2></div><div className="sheet"><small>Sets logged</small><h2>{sets.length}</h2></div></div><h2 className="section-head">Workout history</h2></>}
  {rows.length ? <div className="history">{(compact?rows.slice(0,3):rows).map(r=><div key={r.key}><a href={'#/exercise/'+r.id}>{EXERCISE_BY_ID[r.id]?.name ?? r.id}</a><small>{r.date}</small><p>{r.sets.filter(s=>s.weight || s.reps).map(s=>(s.weight?s.weight+' kg × ':'')+(s.reps || '—')+(r.isTime?' sec':' reps')).join('  ·  ')}</p></div>)}</div> : <div className="empty">Your first logged set will appear here.</div>}</section>
}

export function Settings({ programmes, prefs, save }: { programmes:Program[]; prefs:Preferences; save:(p:Preferences)=>boolean }) {
  const [draft,setDraft]=useState(prefs)
  const [message,setMessage]=useState('')
  return <><PageTitle title="Profile & settings" subtitle="Manage your training preferences for this browser."/><form className="settings sheet" onChange={()=>setMessage('')} onSubmit={e=>{e.preventDefault();setMessage(save(draft)?'Preferences saved.':'Preferences applied for this visit. Browser storage is unavailable.')}}>
  <label>Display name<input maxLength={60} value={draft.name} placeholder="Your name" onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
  <label>Current programme<select value={draft.programId} onChange={e=>setDraft({...draft,programId:e.target.value})}>{programmes.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
  <label>First day of week<select value={draft.monday?'Monday':'Sunday'} onChange={e=>setDraft({...draft,monday:e.target.value==='Monday'})}><option>Monday</option><option>Sunday</option></select></label>
  <button className="action">Save preferences</button><output aria-live="polite">{message}</output></form><a className="private-link" href="#/plans">Personal programmes →</a></>
}
