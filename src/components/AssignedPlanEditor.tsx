import { useRef, useState } from 'react'
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises'
import { PROGRAMS } from '../data/programs'
import { MUSCLE_BY_ID } from '../data/muscles'
import { startingBlock } from '../data/exercisePlanning'
import { confirmPlanNavigation, clearPlanDraftGuard, usePlanDraftGuard } from '../lib/planDraftGuard'
import { localDate, weekdays } from '../lib/planner'
import { workoutRequest } from '../data/assignedWorkouts'
import type { AssignedPlan, CustomExercise } from '../data/assignedWorkouts'
import type { Block, Day, Level } from '../types'
import { ExerciseAnimation } from './ExerciseAnimation'

const levels: Level[] = ['beginner','intermediate','advanced']
const groups = ['chest','back','shoulders','arms','legs','core']
const makeDay = (weekday: string): Day => ({ id: weekday.toLowerCase(), weekday, title: weekday + ' workout',
  label: weekday, subtitle: '', kind: 'core', estMinutes: 45, blocks: [] })
export const exerciseGroups = (id: string, custom: CustomExercise[]) => EXERCISE_BY_ID[id] ?
  [...new Set(EXERCISE_BY_ID[id].primary.map(part => MUSCLE_BY_ID[part.muscle].group))] :
  custom.filter(item => item.id === id).map(item => item.group)
export const exerciseName = (id: string, custom: CustomExercise[]) => EXERCISE_BY_ID[id]?.name ?? custom.find(ex => ex.id === id)?.name ?? id

export function AssignedExercisePreview({ id, custom }: { id: string; custom: CustomExercise[] }) {
  const ex = EXERCISE_BY_ID[id]
  const privateEx = custom.find(item => item.id === id)
  if (ex) return <div className="assigned-preview">
    <ExerciseAnimation exerciseId={id} name={ex.name}/>
    <div><strong>{ex.name}</strong><p>{ex.equipment} · {ex.level}</p>
      <p>Primary: {ex.primary.map(item => MUSCLE_BY_ID[item.muscle].short).join(', ')}</p>
      {!!ex.secondary.length && <p>Secondary: {ex.secondary.map(item => MUSCLE_BY_ID[item].short).join(', ')}</p>}
      {ex.note && <p>{ex.note}</p>}<ol>{ex.cues.map(cue => <li key={cue}>{cue}</li>)}</ol>
      <a href={'#/exercise/' + id} target="_blank" rel="noreferrer">Open library demonstration ↗</a>
    </div>
  </div>
  if (!privateEx) return null
  return <div className="assigned-preview">
    {privateEx.videoId && <iframe className="assigned-video" title={privateEx.name + ' demonstration'} loading="lazy"
      src={'https://www.youtube-nocookie.com/embed/' + privateEx.videoId} allowFullScreen/>}
    <div><strong>{privateEx.name}</strong><p>{privateEx.group} · {privateEx.level} · {privateEx.equipment}</p>
      <p>{privateEx.description}</p><p>{privateEx.instructions}</p></div>
  </div>
}

export function AssignedPlanEditor({ customer, existing, custom, onSaved, onClose }: {
  customer: string; existing?: AssignedPlan; custom: CustomExercise[]
  onSaved: (id: string) => Promise<void>; onClose: () => void
}) {
  const [template, setTemplate] = useState('')
  const [name, setName] = useState(existing?.program.name ?? '')
  const [summary, setSummary] = useState(existing?.program.summary ?? '')
  const [objective, setObjective] = useState(existing?.program.objective || existing?.program.tagline || '')
  const [level, setLevel] = useState<Level>(existing?.program.level ?? 'beginner')
  const [startDate, setStart] = useState(existing?.startDate ?? localDate(new Date()))
  const [endDate, setEnd] = useState(existing?.endDate ?? '')
  const [days, setDays] = useState<Day[]>(() => structuredClone(existing?.program.days ?? []))
  const [selected, setSelected] = useState(weekdays[0])
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const draft = JSON.stringify({ name, summary, objective, level, startDate, endDate, days })
  const savedDraft = useRef(draft)
  const dirty = draft !== savedDraft.current
  usePlanDraftGuard(dirty)
  const selectedTemplate = PROGRAMS.find(program => program.id === template)
  const day = days.find(value => value.weekday === selected)
  const choices = [...EXERCISES, ...custom].filter(ex => ex.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!group || exerciseGroups(ex.id, custom).includes(group)))

  function changeDay(next: Day) {
    setDays(current => [...current.filter(value => value.weekday !== selected), next])
  }
  function changeBlock(index: number, update: Partial<Block>) {
    if (day) changeDay({ ...day, blocks: day.blocks.map((block, i) => i === index ? { ...block, ...update } : block) })
  }
  function reorder(index: number, shift: number) {
    if (!day) return
    const blocks = [...day.blocks]
    const [block] = blocks.splice(index, 1)
    blocks.splice(index + shift, 0, block)
    changeDay({ ...day, blocks })
  }
  async function save() {
    setError('')
    setBusy(true)
    try {
      const result = await workoutRequest<{ planId: string }>({ action: 'save-plan', customerEmail: customer,
        planId: existing?.planId, revision: existing?.revision ?? 0, today: localDate(new Date()),
        programme: { name, summary, objective, level, startDate, endDate, days } })
      savedDraft.current = draft
      clearPlanDraftGuard()
      await onSaved(result.planId)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save this plan.')
    } finally {
      setBusy(false)
    }
  }

  return <form className="planner-form assigned-editor" onSubmit={event => { event.preventDefault(); void save() }}>
    <fieldset className="plan-editor-fields" disabled={busy} aria-label="Workout plan fields">
    <header className="plan-editor-header">
      <div><h3>{existing ? 'Edit workout plan' : 'Create workout plan'}</h3><p>{customer}</p></div>
      {dirty && <span className="plan-draft-state" role="status">Unsaved changes</span>}
    </header>
    {!existing && <section className="sheet">
      <label>Existing template<select value={template} onChange={e => setTemplate(e.target.value)}>
        <option value="">Build from scratch</option>{PROGRAMS.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
      </select></label>
      {selectedTemplate && <div><p>{selectedTemplate.summary}</p><ul>{selectedTemplate.days.map(d => <li key={d.id}>{d.weekday}: {d.title} · {d.blocks.length} exercises</li>)}</ul>
        <button type="button" className="alternative" onClick={() => {
          if (days.length && !window.confirm('Replace the current draft schedule with this template?')) return
          setName(selectedTemplate.name); setSummary(selectedTemplate.summary); setObjective(selectedTemplate.tagline)
          setLevel(selectedTemplate.level); setDays(structuredClone(selectedTemplate.days))
        }}>Copy template to draft</button></div>}
    </section>}
    <div className="field-grid">
      <label>Plan name<input required maxLength={100} value={name} onChange={e => setName(e.target.value)}/></label>
      <label>Training level<select value={level} onChange={e => setLevel(e.target.value as Level)}>{levels.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Description<textarea required maxLength={1600} value={summary} onChange={e => setSummary(e.target.value)}/></label>
      <label>Fitness objective<input required maxLength={240} value={objective} onChange={e => setObjective(e.target.value)}/></label>
      <label>Start date<input required type="date" value={startDate} onChange={e => setStart(e.target.value)}/></label>
      <label>End date<input type="date" min={startDate} value={endDate} onChange={e => setEnd(e.target.value)}/></label>
    </div>
    <div className="routine-week">{weekdays.map(w => <button type="button" key={w} aria-pressed={selected === w}
      onClick={() => { setSelected(w); setPreview('') }}>{w.slice(0,3)}<small>{days.some(d => d.weekday === w) ? 'Train' : 'Rest'}</small></button>)}</div>
    <div className="section-head"><h3>{selected}</h3><label className="switch"><input type="checkbox" checked={!!day}
      onChange={e => {
        if (e.target.checked) changeDay(makeDay(selected))
        else if (!day?.blocks.length || window.confirm('Mark this day as rest and remove its draft exercises?')) setDays(days.filter(x => x.weekday !== selected))
      }}/> Training day</label></div>
    {day && <>
      <div className="field-grid">
        <label>Session name<input required maxLength={90} value={day.title} onChange={e => changeDay({ ...day, title: e.target.value })}/></label>
        <label>Minutes<input type="number" required min={1} max={600} value={day.estMinutes || ''} onChange={e => changeDay({ ...day, estMinutes: Number(e.target.value) })}/></label>
        <label>Day instructions<textarea maxLength={600} value={day.subtitle} onChange={e => changeDay({ ...day, subtitle: e.target.value })}/></label>
      </div>
      {day.blocks.map((block, i) => <section className="block-editor" key={i}>
        <div className="section-head"><strong>{i+1}. {exerciseName(block.exerciseId, custom)}</strong>
          <div className="assigned-actions">
            <button type="button" disabled={!i} onClick={() => reorder(i,-1)} aria-label={'Move exercise '+(i+1)+' up'}>Move up</button>
            <button type="button" disabled={i===day.blocks.length-1} onClick={() => reorder(i,1)} aria-label={'Move exercise '+(i+1)+' down'}>Move down</button>
            <button type="button" onClick={() => changeDay({ ...day, blocks: day.blocks.filter((_, index) => i !== index) })}>Remove</button>
          </div></div>
        <div className="dose-fields">
          {(['sets','repsLow','repsHigh'] as const).map((field, index) => <label key={field}>
            {['Sets','Minimum '+(block.isTime?'seconds':'reps'),'Maximum '+(block.isTime?'seconds':'reps')][index]}
            <input type="number" required min={1} max={field==='sets'?20:block.isTime?86400:500}
              value={block[field] || ''} onChange={e => changeBlock(i, { [field]: Number(e.target.value) })}/>
          </label>)}
          <label>Rest<input required maxLength={50} value={block.rest} onChange={e => changeBlock(i,{ rest: e.target.value })}/></label>
          <label>Suggested kg<input type="number" min={0} max={1000} step="any" value={block.weightKg ?? ''}
            onChange={e => changeBlock(i,{ weightKg: e.target.value === '' ? null : Number(e.target.value) })}/></label>
        </div>
        <label>Exercise instructions<textarea maxLength={500} value={block.note ?? ''} onChange={e => changeBlock(i,{note:e.target.value})}/></label>
        <label>Approved alternatives<select multiple size={4} value={block.altIds ?? []} onChange={e =>
          changeBlock(i,{altIds:Array.from(e.target.selectedOptions, option => option.value).slice(0,5)})}>
          {[...EXERCISES,...custom].filter(ex => ex.id !== block.exerciseId).map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
        </select><small>Select up to five alternatives.</small></label>
        <details><summary>Exercise details</summary><AssignedExercisePreview id={block.exerciseId} custom={custom}/></details>
      </section>)}
      <div className="field-grid">
        <label>Search exercises<input type="search" value={query} onChange={e => setQuery(e.target.value)}/></label>
        <label>Muscle group<select value={group} onChange={e => setGroup(e.target.value)}><option value="">All muscle groups</option>{groups.map(g => <option key={g}>{g}</option>)}</select></label>
        <label>Choose exercise<select value={choices.some(ex => ex.id === preview) ? preview : ''} onChange={e => setPreview(e.target.value)}>
          <option value="">Select an exercise</option>{choices.map(ex => <option value={ex.id} key={ex.id}>{ex.name}</option>)}
        </select></label>
      </div>
      {choices.some(ex => ex.id === preview) && <><AssignedExercisePreview id={preview} custom={custom}/>
        <button type="button" className="alternative" disabled={day.blocks.length>=18} onClick={() =>
          changeDay({ ...day, blocks: [...day.blocks, EXERCISE_BY_ID[preview] ? startingBlock(EXERCISE_BY_ID[preview]) :
            {exerciseId:preview,sets:3,repsLow:8,repsHigh:12,rest:'90 seconds'}] })
        }>Add exercise</button></>}
    </>}
    {error && <p role="alert">{error}</p>}
    <div className="assigned-actions"><button type="submit" className="action" disabled={busy}>{existing?.status === 'published' ? 'Save new assigned version' : 'Save programme'}</button>
      <button type="button" className="alternative" onClick={() => { if (confirmPlanNavigation()) onClose() }} disabled={busy}>Close editor</button></div>
    </fieldset>
  </form>
}
