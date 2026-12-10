import { useState } from 'react'
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises'
import { PROGRAMS } from '../data/programs'
import { startingBlock } from '../data/exercisePlanning'
import { persist, weekdays } from '../lib/planner'
import type { Block, Day, Level, Program } from '../types'
import { PageTitle } from './TrainingWorkspace'

function trainingDay(weekday:string):Day {
  return {id:crypto.randomUUID(),weekday,label:weekday,title:weekday+' workout',subtitle:'',kind:'core',estMinutes:45,blocks:[]}
}
function initialRoutine(source?:Program,editing=false):Program {
  if (source) return {...structuredClone(source),id:editing?source.id:crypto.randomUUID(),name:editing?source.name:source.name+' · My version'}
  return {...PROGRAMS[0],id:crypto.randomUUID(),name:'My routine',tagline:'My weekly training plan',summary:'Custom weekly routine',bestFor:'Your chosen training days and equipment.',tradeOff:'Adjust volume as your schedule changes.',equipment:'Selected exercises',days:[trainingDay('Monday')],daysPerWeek:1}
}
export function RoutineEditor({source,editing=false,onSaved}:{source?:Program;editing?:boolean;onSaved:(id:string)=>void}) {
  const [original]=useState(source)
  const [plan,setPlan]=useState(()=>initialRoutine(source,editing))
  const [selected,setSelected]=useState(plan.days[0]?.weekday ?? 'Monday')
  const [equip,setEquip]=useState('')
  const [difficulty,setDifficulty]=useState('')
  const [error,setError]=useState('')
  const day=plan.days.find(d=>d.weekday===selected)
  const choices=EXERCISES.filter(ex=>(!equip||ex.equipmentType===equip)&&(!difficulty||ex.level===difficulty))
  function updateDay(next:Day) {
    setPlan({...plan,days:[...plan.days.filter(d=>d.weekday!==selected),next].sort((a,b)=>weekdays.indexOf(a.weekday)-weekdays.indexOf(b.weekday))})
  }
  function updateBlock(index:number,patch:Partial<Block>) {
    if(day) updateDay({...day,blocks:day.blocks.map((b,i)=>i===index?{...b,...patch}:b)})
  }
  function save() {
    if(!plan.name.trim() || !plan.days.length || plan.days.some(d=>!d.title.trim() || !Number.isInteger(d.estMinutes) || d.estMinutes<1 || d.estMinutes>600 || !d.blocks.length || d.blocks.some(b=>b.repsLow>b.repsHigh || ![b.sets,b.repsLow,b.repsHigh].every(n=>Number.isInteger(n)&&n>0) || b.sets>30 || b.repsHigh>86400 || !b.rest.trim()))) {
      setError('Give the routine a name and each training day a title and at least one exercise with a valid target and rest.');return
    }
    const message=persist({...plan,name:plan.name.trim(),daysPerWeek:plan.days.length,sessionMinutes:Math.round(plan.days.reduce((n,d)=>n+d.estMinutes,0)/plan.days.length)},editing?original:undefined)
    if(message)setError(message);else onSaved(plan.id)
  }
  return <><PageTitle title={editing?'Edit routine':'Build a routine'} subtitle="Set your weekly training days, movements and recovery time."/>
  <form className="planner-form" onSubmit={e=>{e.preventDefault();save()}}>
  <section className="sheet"><div className="field-grid"><label>Routine name<input required maxLength={80} value={plan.name} onChange={e=>setPlan({...plan,name:e.target.value})}/></label>
  <label>Training level<select value={plan.level} onChange={e=>setPlan({...plan,level:e.target.value as Level})}>{['beginner','intermediate','advanced'].map(x=><option key={x}>{x}</option>)}</select></label></div>
  <div className="section-head"><h2>Training week</h2></div><div className="routine-week">{weekdays.map(w=><button type="button" key={w} aria-pressed={selected===w} onClick={()=>setSelected(w)}>{w.slice(0,3)}<small>{plan.days.some(d=>d.weekday===w)?'Train':'Rest'}</small></button>)}</div></section>
  <section className="sheet"><div className="section-head"><h2>{selected}</h2><label className="switch"><input type="checkbox" checked={!!day} onChange={e=>e.target.checked?updateDay(trainingDay(selected)):setPlan({...plan,days:plan.days.filter(d=>d.weekday!==selected)})}/> Training day</label></div>
  {day?<><div className="field-grid"><label>Session name<input required value={day.title} onChange={e=>updateDay({...day,title:e.target.value})}/></label><label>Minutes<input required type="number" min="1" max="600" value={day.estMinutes||''} onChange={e=>updateDay({...day,estMinutes:Number(e.target.value)})}/></label></div>
  <label className="add-ex">Move workout to<select value={selected} onChange={e=>{
    const target=e.target.value
    setPlan({...plan,days:plan.days.map(d=>d.id===day.id?{...d,weekday:target,label:target}:d).sort((a,b)=>weekdays.indexOf(a.weekday)-weekdays.indexOf(b.weekday))})
    setSelected(target)
  }}>{weekdays.filter(w=>w===selected||!plan.days.some(d=>d.weekday===w)).map(w=><option key={w}>{w}</option>)}</select></label>
  <div className="section-head"><h2>Exercises</h2></div>
  <div className="field-grid"><label>Equipment filter<select value={equip} onChange={e=>setEquip(e.target.value)}><option value="">All equipment</option>{[...new Set(EXERCISES.map(ex=>ex.equipmentType))].map(x=><option key={x}>{x}</option>)}</select></label>
  <label>Exercise difficulty<select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="">All levels</option>{['beginner','intermediate','advanced'].map(x=><option key={x}>{x}</option>)}</select></label></div>
  {day.blocks.map((b,i)=><div className="block-editor" key={day.id+i}><div className="field-grid"><label>Exercise {i+1}<select value={b.exerciseId} onChange={e=>updateBlock(i,startingBlock(EXERCISE_BY_ID[e.target.value]))}>{[EXERCISE_BY_ID[b.exerciseId],...choices.filter(ex=>ex.id!==b.exerciseId)].map(ex=><option key={ex.id} value={ex.id}>{ex.name}</option>)}</select></label><button className="remove" type="button" onClick={()=>updateDay({...day,blocks:day.blocks.filter((_,n)=>n!==i)})}>Remove exercise</button></div>
  <div className="dose-fields">{(['sets','repsLow','repsHigh'] as const).map((key,j)=><label key={key}>{['Sets','Minimum '+(b.isTime?'seconds':'reps'),'Maximum '+(b.isTime?'seconds':'reps')][j]}<input type="number" required min="1" max={key==='sets'?30:86400} value={b[key]||''} onChange={e=>updateBlock(i,{[key]:Number(e.target.value)})}/></label>)}<label>Rest<input required maxLength={40} value={b.rest} onChange={e=>updateBlock(i,{rest:e.target.value})}/></label></div></div>)}
  <label className="add-ex">Add exercise<select value="" onChange={e=>updateDay({...day,blocks:[...day.blocks,startingBlock(EXERCISE_BY_ID[e.target.value])]})}><option value="">{choices.length?'Choose a movement…':'No matching exercises'}</option>{choices.map(ex=><option key={ex.id} value={ex.id}>{ex.name}</option>)}</select></label></>:<p>Recovery day. Enable training to schedule a workout here.</p>}</section>
  {error && <p role="alert">{error}</p>}<button className="action">Save and use routine</button></form></>
}

