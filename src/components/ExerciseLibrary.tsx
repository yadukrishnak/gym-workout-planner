import { useEffect, useMemo, useState } from 'react'
import { alternativesFor, EXERCISES, youtubeSearch } from '../data/exercises'
import { MUSCLE_BY_ID } from '../data/muscles'
import type { EquipmentType, Exercise, MuscleGroupId } from '../types'
import { hostedDemos, reviewedExercises } from '../data/hostedDemos'
import { movementMedia, previewLabel } from '../data/movementMedia'
import { footage } from '../data/footage'
import { ExerciseAnimation } from './ExerciseAnimation'
import { categories, categoriesFor, dose, startingBlock } from '../data/exercisePlanning'
import { PageTitle } from './TrainingWorkspace'
import { MuscleMap } from './MuscleMap'
import { MuscleEmphasis } from './MuscleEmphasis'

const EQUIPMENT: EquipmentType[] = [
  'machine',
  'cable',
  'barbell',
  'dumbbell',
  'smith',
  'bodyweight',
  'other',
]

/** The muscle group an exercise mainly belongs to, from its top primary mover. */
function groupOf(ex: Exercise): MuscleGroupId {
  const top = [...ex.primary].sort((a, b) => b.share - a.share)[0]
  return MUSCLE_BY_ID[top.muscle]?.group ?? 'chest'
}

export function ExerciseLibrary() {
  const [animate,setAnimate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setAnimate(!preference.matches)
    preference.addEventListener('change',update)
    return () => preference.removeEventListener('change',update)
  }, [])
  const [media,setMedia] = useState<'all'|'local'|'hosted'|'original'>(() => {
    const filter = new URLSearchParams(window.location.search).get('footage')
    if (filter === 'original') return 'original'
    if (filter === 'local' || filter === 'filmed') return 'local'
    if (filter === 'hosted' || filter === 'missing') return 'hosted'
    return 'all'
  })
  const hostedCount = EXERCISES.filter(ex => hostedDemos[ex.id]).length
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('all')
  const [equip, setEquip] = useState<EquipmentType | 'all'>('all')


  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return EXERCISES.filter((ex) => {
      if (media === 'local' && !footage[ex.id] && movementMedia[ex.id]?.kind !== 'video') return false
      if (media === 'hosted' && !hostedDemos[ex.id]) return false
      if (media === 'original' && !reviewedExercises.has(ex.id)) return false
      if (group !== 'all' && !categoriesFor(ex).includes(group)) return false
      if (equip !== 'all' && ex.equipmentType !== equip) return false
      if (!q) return true
      const haystack = [
        ex.name,
        ex.equipment,
        ex.pattern,
        ...ex.primary.map((p) => MUSCLE_BY_ID[p.muscle]?.short ?? ''),
        ...ex.primary.map((p) => MUSCLE_BY_ID[p.muscle]?.name ?? ''),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [query, group, equip, media])

  return (
    <div className="space-y-5">
      <PageTitle title="Exercise library" subtitle={EXERCISES.length + " movements with technique cues, muscle maps and alternatives."}/>
      {/* ---------- search + filters ---------- */}
      <div className="space-y-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, muscle or equipment…"
          aria-label="Search exercises"
          className="w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-accent focus:outline-none"
        />

        <div className="flex flex-wrap gap-1.5">
          <Chip active={group === 'all'} onClick={() => setGroup('all')}>
            All muscles
          </Chip>
          {categories.map((g) => (
            <Chip
              key={g}
              active={group === g}
              onClick={() => setGroup(g)}
            >
              {g}
            </Chip>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Chip active={equip === 'all'} onClick={() => setEquip('all')}>
            All equipment
          </Chip>
          {EQUIPMENT.map((e) => (
            <Chip key={e} active={equip === e} onClick={() => setEquip(e)}>
              {e}
            </Chip>
          ))}
        </div>
      </div>

      <div aria-label="Footage coverage" className="flex flex-wrap gap-2">
        <Chip active={media==='all'} onClick={()=>setMedia('all')}>All previews</Chip>
        <Chip active={media==='local'} onClick={()=>setMedia('local')}>Local videos · {EXERCISES.length-hostedCount}</Chip>
        <Chip active={media==='hosted'} onClick={()=>setMedia('hosted')}>Online video guides · {hostedCount}</Chip>
        <Chip active={media==='original'} onClick={()=>setMedia('original')}>Recently reviewed · {reviewedExercises.size}</Chip>
      </div>
      <p className="text-xs text-slate-400">Media credits and licences appear on each exercise. <a className="text-accent" href="https://ymove.app/exercise-api">Exercise video by Your Move</a> for selected clips. <a className="text-accent" href="https://repdb.co">Exercise data by RepDB (repdb.co)</a> for selected illustrations.</p>
      <div className="preview-toolbar"><p className="text-[12px] text-slate-500">
        {results.length} {results.length === 1 ? 'exercise' : 'exercises'}
      </p>

      <button type="button" onClick={()=>setAnimate(!animate)}>{animate?'Pause previews':'Play previews'}</button></div>
      {/* ---------- results ---------- */}
      {results.length === 0 ? (
        <p className="rounded-xl border border-line bg-panel p-6 text-center text-sm text-slate-400">
          Nothing matches. Try a different muscle or clear the search.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {results.map((ex) => (
            <a className="exercise-link" key={ex.id} href={'#/exercise/'+ex.id}>
              <ExerciseAnimation exerciseId={ex.id} name={ex.name} animate={animate}/><small>{groupOf(ex)} · {footage[ex.id]?'Filmed':hostedDemos[ex.id]?.variant?'Video · seated variation':hostedDemos[ex.id]?'Video guide':previewLabel(ex.id)} · {ex.level}</small><h3>{ex.name}</h3><p>{ex.equipment}</p><span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

function Chip({
  active,
  onClick,
  color,
  children,
}: {
  active: boolean
  onClick: () => void
  color?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      style={
        active && color
          ? { borderColor: color, backgroundColor: `${color}22`, color }
          : undefined
      }
      className={`rounded-full border px-2.5 py-1 text-[12px] font-medium capitalize transition-colors ${
        active
          ? 'border-accent bg-accent/15 text-accent'
          : 'border-line bg-panel text-slate-400 hover:text-slate-200'
      }`}
    >
      {children}
    </button>
  )
}

export function ExerciseDetails({ ex }: { ex: Exercise }) {
  const hosted = hostedDemos[ex.id]
  const credit=footage[ex.id]
  const media = movementMedia[ex.id]
  return <><a className="back-link" href="#/library">← Exercise library</a>
    <PageTitle title={ex.name} subtitle={[ex.equipment,ex.level,groupOf(ex)].join(' · ')}/>
    <div className="pair detail">
      <div><ExerciseAnimation key={ex.id} className="demo" showPlayer exerciseId={ex.id} name={ex.name}/>{credit ? <div className="mt-2 text-xs leading-relaxed text-slate-400">
        <a className="text-accent" href={credit.url} target="_blank" rel="noreferrer">{credit.source==='Your Move'?'Exercise video by Your Move':credit.author+' · '+credit.source}</a>
        {' · '}<a className="underline" href={credit.terms} target="_blank" rel="noreferrer">{credit.license}</a>
        {credit.edited && <p>Silent preview excerpt, resized for playback. The linked licence applies to this video.</p>}
        {credit.source==='DVIDS' && <p>The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.</p>}
      </div> : hosted ? <div className="mt-2 text-xs leading-relaxed text-slate-400">
        <a className="text-accent" target="_blank" rel="noreferrer" href={'https://www.youtube.com/watch?v=' + hosted.videoId}>Watch on YouTube · {hosted.creator} ↗</a>
        {hosted.variant && <p>{hosted.variant}</p>}
      </div> : media ? <div className="mt-2 text-xs leading-relaxed text-slate-400">
        {previewLabel(ex.id)} · <a className="text-accent" href={media.url}>{media.source}</a>
        {' · '}<a className="underline" href={media.terms}>{media.license}</a>
        {media.kind === 'gif' && <p>Source poses resized and sequenced into a loop under the linked licence.</p>}
      </div> : <p className="mt-2 text-xs text-slate-400">Original GIF · Still seeking matching media</p>}</div>
      <section className="sheet"><small>Starting prescription</small><p>{dose(startingBlock(ex))} · Rest {startingBlock(ex).rest}</p><p>{ex.note ?? (ex.name + " trains " + ex.primary.map(p=>MUSCLE_BY_ID[p.muscle].short).join(", ") + ".")}</p><small>Technique</small><h2>How to perform</h2><ol>{ex.cues.map(c=><li key={c}>{c}</li>)}</ol><h3>Common mistake</h3><p>{ex.mistake}</p><a target="_blank" rel="noreferrer" href={hosted ? "https://www.youtube.com/watch?v=" + hosted.videoId : youtubeSearch(ex.name)}>Watch a demonstration ↗</a></section>
      <section className="sheet"><small>Anatomy</small><h2>Muscle emphasis</h2><MuscleMap primary={ex.primary} secondary={ex.secondary}/><MuscleEmphasis primary={ex.primary} secondary={ex.secondary}/></section>
      <section className="sheet"><small>Substitutions</small><h2>Alternatives</h2>{alternativesFor(ex).map(a=><a className="alternative" key={a.id} href={'#/exercise/'+a.id}>{a.name} →</a>)}</section>
    </div></>
}
