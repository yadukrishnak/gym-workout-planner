import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { confirmPlanNavigation } from '../lib/planDraftGuard'
import { localDate } from '../lib/planner'
import { workoutRequest } from '../data/assignedWorkouts'
import type { WorkoutWorkspace, AssignedPlan } from '../data/assignedWorkouts'
import { AssignedPlanEditor, exerciseName } from './AssignedPlanEditor'
import { WorkoutReports } from './WorkoutReports'
import { dose } from '../data/exercisePlanning'

const statusLabel = { draft: 'Draft', published: 'Assigned', paused: 'Paused', inactive: 'Inactive' }
export function TrainerWorkoutPlans({ profile, rosterRevision, onOverview }: { profile: string; rosterRevision: number; onOverview: (data: WorkoutWorkspace) => void }) {
  const [data,setData]=useState<WorkoutWorkspace>()
  const [selected,setSelected]=useState('')
  const [editor,setEditor]=useState<AssignedPlan|'new'|null>(null)
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const customer=profile||selected
  const plans=data?.programmes.filter(plan=>plan.customerEmail===customer)??[]
  const custom=Array.from(new Map([...plans.flatMap(plan=>plan.program.customExercises??[]),...data?.customExercises??[]].map(ex=>[ex.id,ex])).values())
  useEffect(()=>{
    let active=true
    workoutRequest<WorkoutWorkspace>().then(result=>{if(active)setData(result)}).catch(reason=>{if(active)setError(reason.message)})
    return ()=>{active=false}
  },[rosterRevision])
  useEffect(() => { if (data) onOverview(data) }, [data, onOverview])
  async function reload(){setData(await workoutRequest<WorkoutWorkspace>())}
  async function status(plan:AssignedPlan,next:string){
    if(!confirmPlanNavigation())return
    if(next==='published' && plans.some(item=>item.status==='published'&&item.planId!==plan.planId)
      && !window.confirm('Assign this programme and pause the customer’s current plan?'))return
    setMessage('');setError('');setBusy(true)
    try{
      await workoutRequest({action:'plan-status',customerEmail:plan.customerEmail,planId:plan.planId,revision:plan.revision??0,
        status:next,today:localDate(new Date())})
      await reload()
      setEditor(null)
      setMessage(next==='published'?'Programme assigned. The customer can open it now.':'Programme status updated.')
    }catch(reason){setError(reason instanceof Error?reason.message:'Could not update this plan.')}
    finally{setBusy(false)}
  }
  async function customExercise(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const form=event.currentTarget
    setMessage('');setError('');setBusy(true)
    try{
      await workoutRequest({action:'custom-exercise',exercise:Object.fromEntries(new FormData(form))})
      form.reset()
      await reload()
      setMessage('Custom exercise saved in your workspace.')
    }catch(reason){setError(reason instanceof Error?reason.message:'Could not save the exercise.')}
    finally{setBusy(false)}
  }
  if(!data)return <section className="sheet">{error?<p role="alert">{error}</p>:<p role="status">Loading workout plans…</p>}</section>
  return <>
    <section className="sheet coach-roster-summary">
      <h2>Customer and plan counts</h2>
      <dl className="workout-metrics">{Object.entries({
        Customers:data.members.length,Active:data.members.filter(x=>x.active).length,
        Inactive:data.members.filter(x=>!x.active&&!x.pending).length,
        'Pending invitations':data.members.filter(x=>x.pending).length,
        'With an assigned plan':data.members.filter(x=>data.programmes.some(p=>p.customerEmail===x.email&&p.status==='published')).length,
        'Without an assigned plan':data.members.filter(x=>!data.programmes.some(p=>p.customerEmail===x.email&&p.status==='published')).length,
        'Plans you created':data.programmes.filter(plan=>plan.createdBy===data.viewerEmail).length,
        'Assigned plans':data.programmes.filter(plan=>plan.status==='published').length,
      }).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      <h3>Recently added customers</h3>
      {data.members.some(x=>x.createdAt)?<ul>{data.members.filter(x=>x.createdAt).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).slice(0,5)
        .map(item=><li key={item.email}>{item.name||item.email} · {item.createdAt?.slice(0,10)}</li>)}</ul>:<p>No recent customer registrations recorded.</p>}
    </section>
    <section id="trainer-plans" className="sheet dashboard-section">
      <h2>Workout Plans</h2>
      {!profile&&<label className="admin-field">Customer<select value={selected} onChange={e=>{if(confirmPlanNavigation()){setSelected(e.target.value);setEditor(null)}}}>
        <option value="">Choose an assigned customer</option>{data.members.map(item=><option key={item.email} value={item.email}>{item.name||item.email}</option>)}
      </select></label>}
      {customer&&<>
        <p>{customer}</p>
        <button type="button" className="action" onClick={()=>{if(editor!=='new'&&confirmPlanNavigation())setEditor('new')}}>Create workout plan</button>
        {plans.length===0&&<p>No plans for this customer yet.</p>}
        <ul className="admin-records">{plans.map(plan=><li key={plan.planId}>
          <div><strong>{plan.program.name}</strong><p>{statusLabel[plan.status]}{plan.revision?' · Revision '+plan.revision:''}</p>
            <details><summary>Review weekly prescription</summary>
              {plan.program.days.map(day=><div key={day.id}><h4>{day.weekday} · {day.title}</h4>
                {day.subtitle&&<p>{day.subtitle}</p>}
                <ul>{day.blocks.map((block,i)=><li key={i}>{exerciseName(block.exerciseId,custom)} · {dose(block)} · Rest {block.rest}
                  {block.weightKg!=null?' · '+block.weightKg+' kg':''}{block.note?' · '+block.note:''}</li>)}</ul>
              </div>)}
            </details>
          </div>
          <div className="assigned-actions">
            <button type="button" onClick={()=>{if((!editor||editor==='new'||editor.planId!==plan.planId)&&confirmPlanNavigation())setEditor(plan)}} disabled={busy}>Edit</button>
            {plan.startDate&&plan.status!=='published'&&<button className="action" type="button" disabled={busy} onClick={()=>void status(plan,'published')}>Assign to customer</button>}
            {plan.startDate&&plan.status==='published'&&<button type="button" disabled={busy} onClick={()=>void status(plan,'paused')}>Pause</button>}
            {plan.startDate&&plan.status!=='inactive'&&<button type="button" disabled={busy} onClick={()=>void status(plan,'inactive')}>Deactivate</button>}
          </div>
        </li>)}</ul>
        {editor&&<AssignedPlanEditor key={customer+(editor==='new'?'new':editor.planId)} customer={customer}
          existing={editor==='new'?undefined:editor} custom={Array.from(new Map([...(editor==='new'?[]:editor.program.customExercises??[]),...data.customExercises].map(ex=>[ex.id,ex])).values())} onClose={()=>setEditor(null)}
          onSaved={async()=>{await reload();setEditor(null);setMessage('Programme saved. Review it before assigning.')}}/>}
      </>}
      {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
    </section>
    <WorkoutReports data={data} customer={customer||undefined} sectionId="trainer-reports"/>
    <section className="sheet">
      <h2>Custom exercises</h2>
      <ul>{data.customExercises.map(ex=><li key={ex.id}>{ex.name} · {ex.group}</li>)}</ul>
      <form className="planner-form" onSubmit={customExercise}>
        <div className="field-grid">
          <label>Name<input name="name" maxLength={90} required/></label>
          <label>Equipment<input name="equipment" maxLength={120}/></label>
          <label>Muscle group<select name="group">{['chest','back','shoulders','arms','legs','core'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Level<select name="level">{['beginner','intermediate','advanced'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Description<textarea name="description" maxLength={700} required/></label>
          <label>Instructions<textarea name="instructions" maxLength={1000} required/></label>
          <label>YouTube video URL<input name="youtube" type="url" maxLength={250}/></label>
        </div>
        <button type="submit" className="action" disabled={busy}>Save custom exercise</button>
      </form>
    </section>
  </>
}
