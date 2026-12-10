import { useState } from 'react'
import { alternativesFor, EXERCISE_BY_ID, youtubeSearch } from '../data/exercises'
import type { Block, Exercise, LogStore } from '../types'
import { hostedDemos } from '../data/hostedDemos'
import { ExerciseAnimation } from './ExerciseAnimation'
import { MotionDiagram } from './MotionDiagram'
import { MuscleEmphasis } from './MuscleEmphasis'
import { MuscleMap } from './MuscleMap'
import { SetLogger } from './SetLogger'

interface Props {
  index: number
  block: Block
  store: LogStore
  onChange: (s: LogStore) => void
  storageOk: boolean
}

export function ExerciseCard({ index, block, store, onChange, storageOk }: Props) {
  const base = EXERCISE_BY_ID[block.exerciseId]
  /** Which exercise is actually being performed — base, or a swapped-in alternative. */
  const [activeId, setActiveId] = useState(block.exerciseId)
  const [tab, setTab] = useState<'form' | 'muscles' | 'swap'>('form')
  const [done, setDone] = useState(false)

  if (!base) {
    return (
      <div className="rounded-xl border border-bad/40 bg-bad/10 p-4 text-sm text-bad">
        Missing exercise definition: <code>{block.exerciseId}</code>
      </div>
    )
  }

  const ex: Exercise = EXERCISE_BY_ID[activeId] ?? base
  const swapped = activeId !== block.exerciseId
  const alts = alternativesFor(ex)

  return (
    <article
      className={`rounded-xl border bg-panel transition-colors ${
        done ? 'border-good/50' : swapped ? 'border-warn/50' : 'border-line'
      }`}
    >
      {/* ---------- header ---------- */}
      <div className="flex gap-3 p-3 sm:p-4">
        <ExerciseAnimation
          exerciseId={ex.id}
          name={ex.name}
          className="h-24 w-24 shrink-0 sm:h-28 sm:w-28 xl:h-32 xl:w-32"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded bg-panel2 text-[11px] font-semibold text-slate-400">
              {index}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-semibold leading-tight text-slate-100 xl:text-base">
                {ex.name}
              </h3>
              <p className="mt-0.5 truncate text-[11px] text-slate-500 xl:text-xs">
                {ex.equipment}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDone((d) => !d)}
              aria-pressed={done}
              title={done ? 'Mark as not done' : 'Mark as done'}
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm transition-colors ${
                done
                  ? 'border-good bg-good/20 text-good'
                  : 'border-line text-slate-600 hover:border-slate-500'
              }`}
            >
              ✓
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-accent/15 px-2 py-0.5 text-[12px] font-semibold text-accent">
              {block.sets} × {block.repsLow}–{block.repsHigh}
              {block.isTime ? ' sec' : ''}
            </span>
            <span className="rounded bg-panel2 px-2 py-0.5 text-[11px] text-slate-400">
              Rest {block.rest}
            </span>
            <a
              href={hostedDemos[ex.id] ? 'https://www.youtube.com/watch?v=' + hostedDemos[ex.id]?.videoId : youtubeSearch(ex.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-panel2 px-2 py-0.5 text-[11px] text-slate-400 transition-colors hover:bg-panel2/70 hover:text-accent"
            >
              ▶ Watch demo
            </a>
          </div>

          {swapped && (
            <p className="mt-2 flex flex-wrap items-center gap-2 rounded border-l-2 border-warn/60 bg-warn/5 px-2 py-1 text-[12px] text-slate-300">
              <span>
                Swapped in for <strong>{base.name}</strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveId(block.exerciseId)}
                className="rounded border border-line px-1.5 py-0.5 text-[11px] text-slate-400 hover:text-accent"
              >
                Undo
              </button>
            </p>
          )}

          {block.note && !swapped && (
            <p className="mt-2 rounded border-l-2 border-accent/50 bg-accent/5 px-2 py-1 text-[12px] leading-snug text-slate-300">
              {block.note}
            </p>
          )}
        </div>
      </div>

      {/* ---------- tabs ---------- */}
      <div className="flex border-y border-line text-[12px] sm:text-[13px]">
        {(
          [
            ['form', 'Form'],
            ['muscles', 'Muscles'],
            ['swap', `Alternatives (${alts.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex-1 py-2 font-medium transition-colors ${
              tab === key
                ? 'bg-panel2 text-accent'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ---------- tab body ---------- */}
      <div className="p-3 sm:p-4">
        {tab === 'form' && (
          <div className="space-y-3">
            <div className="flex gap-3">
              <MotionDiagram
                exercise={ex}
                className="h-28 w-24 shrink-0 sm:h-32 sm:w-28"
              />
              <p className="flex-1 text-[12px] leading-snug text-slate-500">
                The diagram shows the <strong className="text-slate-400">path</strong>{' '}
                of the movement — which joint rotates and how far. The photo
                above shows the start and finish positions. Together they cover
                what a single still cannot.
              </p>
            </div>
            <ul className="space-y-1.5">
              {ex.cues.map((c, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-[13px] leading-snug text-slate-300 xl:text-sm"
                >
                  <span className="shrink-0 text-accent">›</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <div className="rounded border border-warn/30 bg-warn/5 p-2.5">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-warn">
                Most common mistake
              </p>
              <p className="text-[12.5px] leading-snug text-slate-300 xl:text-sm">
                {ex.mistake}
              </p>
            </div>
            {ex.note && (
              <p className="text-[12.5px] italic leading-snug text-slate-400 xl:text-sm">
                {ex.note}
              </p>
            )}
          </div>
        )}

        {tab === 'muscles' && (
          <div className="space-y-4">
            <MuscleMap primary={ex.primary} secondary={ex.secondary} />
            <MuscleEmphasis primary={ex.primary} secondary={ex.secondary} />
          </div>
        )}

        {tab === 'swap' && (
          <div className="space-y-3">
            <p className="text-[12px] text-slate-500">
              Machine busy, or something feels wrong? Tap an alternative to swap
              it in — you get the full demonstration, muscle breakdown and cues
              for it, and your log follows the exercise you actually did.
            </p>
            {alts.map((a) => (
              <AlternativeCard
                key={a.id}
                alt={a}
                active={a.id === activeId}
                onUse={() => {
                  setActiveId(a.id)
                  setTab('form')
                }}
              />
            ))}
            {swapped && (
              <button
                type="button"
                onClick={() => {
                  setActiveId(block.exerciseId)
                  setTab('form')
                }}
                className="w-full rounded-lg border border-line py-2 text-[13px] text-slate-400 transition-colors hover:text-accent"
              >
                Back to {base.name}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ---------- logger ---------- */}
      <div className="border-t border-line p-3 sm:p-4">
        <SetLogger key={ex.id}
          exerciseId={ex.id}
          sets={block.sets}
          repsLow={block.repsLow}
          repsHigh={block.repsHigh}
          store={store}
          onChange={onChange}
          storageOk={storageOk}
        />
      </div>
    </article>
  )
}

/** An alternative, shown with its own animation so you can see it before swapping. */
function AlternativeCard({
  alt,
  active,
  onUse,
}: {
  alt: Exercise
  active: boolean
  onUse: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className={`rounded-lg border bg-panel2 transition-colors ${
        active ? 'border-accent/60' : 'border-line'
      }`}
    >
      <div className="flex gap-2.5 p-2.5">
        <ExerciseAnimation
          exerciseId={alt.id}
          name={alt.name}
          className="h-16 w-16 shrink-0 sm:h-20 sm:w-20"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium leading-tight text-slate-200">
            {alt.name}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">{alt.equipment}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            <span className="rounded bg-ink px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-500">
              {alt.equipmentType}
            </span>
            <span className="rounded bg-ink px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-500">
              {alt.level}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={onUse}
              disabled={active}
              className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-accent/20 text-accent'
                  : 'bg-accent/15 text-accent hover:bg-accent/25'
              }`}
            >
              {active ? 'In use' : 'Use this'}
            </button>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="rounded bg-ink px-2 py-1 text-[11px] text-slate-400 transition-colors hover:text-slate-200"
            >
              {open ? 'Hide details' : 'Details'}
            </button>
            <a
              href={hostedDemos[alt.id] ? 'https://www.youtube.com/watch?v=' + hostedDemos[alt.id]?.videoId : youtubeSearch(alt.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-ink px-2 py-1 text-[11px] text-slate-400 transition-colors hover:text-accent"
            >
              ▶
            </a>
          </div>
        </div>
      </div>

      {open && (
        <div className="space-y-3 border-t border-line p-2.5">
          <ul className="space-y-1">
            {alt.cues.map((c, i) => (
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
              {alt.mistake}
            </p>
          </div>
          <MuscleEmphasis primary={alt.primary} secondary={alt.secondary} />
        </div>
      )}
    </div>
  )
}
