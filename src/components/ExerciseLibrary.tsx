import { useMemo, useState } from 'react'
import { alternativesFor, EXERCISES, youtubeSearch } from '../data/exercises'
import { GROUPS, GROUP_COLOR, MUSCLE_BY_ID } from '../data/muscles'
import type { EquipmentType, Exercise, MuscleGroupId } from '../types'
import { ExerciseAnimation } from './ExerciseAnimation'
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
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<MuscleGroupId | 'all'>('all')
  const [equip, setEquip] = useState<EquipmentType | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return EXERCISES.filter((ex) => {
      if (group !== 'all' && groupOf(ex) !== group) return false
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
  }, [query, group, equip])

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-slate-50 sm:text-2xl xl:text-3xl">
          Exercise library
        </h1>
        <p className="mt-1 text-[13px] text-slate-400 sm:text-sm">
          All {EXERCISES.length} exercises, with an animated demonstration, the
          muscle heads each one works, setup cues and three alternatives.
        </p>
      </header>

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
          {GROUPS.map((g) => (
            <Chip
              key={g.id}
              active={group === g.id}
              onClick={() => setGroup(g.id)}
              color={g.color}
            >
              {g.name}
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

      <p className="text-[12px] text-slate-500">
        {results.length} {results.length === 1 ? 'exercise' : 'exercises'}
      </p>

      {/* ---------- results ---------- */}
      {results.length === 0 ? (
        <p className="rounded-xl border border-line bg-panel p-6 text-center text-sm text-slate-400">
          Nothing matches. Try a different muscle or clear the search.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {results.map((ex) => (
            <LibraryCard
              key={ex.id}
              ex={ex}
              open={openId === ex.id}
              onToggle={() => setOpenId(openId === ex.id ? null : ex.id)}
            />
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

function LibraryCard({
  ex,
  open,
  onToggle,
}: {
  ex: Exercise
  open: boolean
  onToggle: () => void
}) {
  const g = groupOf(ex)
  const color = GROUP_COLOR[g]
  const alts = alternativesFor(ex)

  return (
    <article className="flex flex-col rounded-xl border border-line bg-panel">
      <button
        type="button"
        onClick={onToggle}
        className="flex gap-3 p-3 text-left"
      >
        <ExerciseAnimation
          dbId={ex.dbId}
          name={ex.name}
          speed={1200}
          interactive={false}
          className="h-20 w-20 shrink-0 sm:h-24 sm:w-24"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-semibold leading-tight text-slate-100">
            {ex.name}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-slate-500">
            {ex.equipment}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            <span
              className="rounded px-1.5 py-0.5 text-[10px] font-medium capitalize"
              style={{ backgroundColor: `${color}22`, color }}
            >
              {g}
            </span>
            <span className="rounded bg-panel2 px-1.5 py-0.5 text-[10px] capitalize text-slate-400">
              {ex.equipmentType}
            </span>
            <span className="rounded bg-panel2 px-1.5 py-0.5 text-[10px] capitalize text-slate-400">
              {ex.level}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-accent">
            {open ? 'Hide details ▴' : 'Show details ▾'}
          </p>
        </div>
      </button>

      {open && (
        <div className="space-y-3 border-t border-line p-3">
          <ul className="space-y-1">
            {ex.cues.map((c, i) => (
              <li
                key={i}
                className="flex gap-2 text-[12.5px] leading-snug text-slate-300"
              >
                <span className="shrink-0 text-accent">›</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>

          <div className="rounded border border-warn/30 bg-warn/5 p-2">
            <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-warn">
              Common mistake
            </p>
            <p className="text-[12px] leading-snug text-slate-300">
              {ex.mistake}
            </p>
          </div>

          <MuscleEmphasis primary={ex.primary} secondary={ex.secondary} />

          {alts.length > 0 && (
            <div>
              <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Alternatives
              </h4>
              <ul className="space-y-1">
                {alts.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded bg-panel2 px-2 py-1.5"
                  >
                    <span className="min-w-0 truncate text-[12px] text-slate-300">
                      {a.name}
                    </span>
                    <a
                      href={youtubeSearch(a.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-[11px] text-slate-500 hover:text-accent"
                    >
                      ▶
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <a
            href={youtubeSearch(ex.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-lg border border-line py-2 text-center text-[12.5px] text-slate-400 transition-colors hover:text-accent"
          >
            ▶ Watch a real demonstration
          </a>
        </div>
      )}
    </article>
  )
}
