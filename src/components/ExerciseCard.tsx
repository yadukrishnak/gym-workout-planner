import { useState } from 'react'
import { EXERCISE_BY_ID, youtubeSearch } from '../data/exercises'
import type { Block, LogStore } from '../types'
import { ExerciseAnimation } from './ExerciseAnimation'
import { MuscleEmphasis } from './MuscleEmphasis'
import { SetLogger } from './SetLogger'

interface Props {
  index: number
  block: Block
  store: LogStore
  onChange: (s: LogStore) => void
  storageOk: boolean
}

export function ExerciseCard({ index, block, store, onChange, storageOk }: Props) {
  const ex = EXERCISE_BY_ID[block.exerciseId]
  const [tab, setTab] = useState<'form' | 'muscles' | 'swap'>('form')
  const [done, setDone] = useState(false)

  if (!ex) {
    return (
      <div className="rounded-xl border border-bad/40 bg-bad/10 p-4 text-sm text-bad">
        Missing exercise definition: <code>{block.exerciseId}</code>
      </div>
    )
  }

  const isSeconds = ex.id === 'farmer_carry'

  return (
    <article
      className={`rounded-xl border bg-panel transition-colors ${
        done ? 'border-good/50' : 'border-line'
      }`}
    >
      {/* ---------- header ---------- */}
      <div className="flex gap-3 p-3 sm:p-4">
        <ExerciseAnimation
          dbId={ex.dbId}
          name={ex.name}
          className="h-24 w-24 sm:h-28 sm:w-28 shrink-0"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded bg-panel2 text-[11px] font-semibold text-slate-400">
              {index}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-semibold leading-tight text-slate-100">
                {ex.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                {ex.equipment}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDone((d) => !d)}
              aria-pressed={done}
              title={done ? 'Mark as not done' : 'Mark as done'}
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm transition-colors ${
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
              {isSeconds ? ' sec' : ''}
            </span>
            <span className="rounded bg-panel2 px-2 py-0.5 text-[11px] text-slate-400">
              Rest {block.rest}
            </span>
            <a
              href={youtubeSearch(ex.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-panel2 px-2 py-0.5 text-[11px] text-slate-400 hover:text-accent hover:bg-panel2/70"
            >
              ▶ Watch demo
            </a>
          </div>

          {block.note && (
            <p className="mt-2 rounded border-l-2 border-accent/50 bg-accent/5 px-2 py-1 text-[12px] leading-snug text-slate-300">
              {block.note}
            </p>
          )}
        </div>
      </div>

      {/* ---------- tabs ---------- */}
      <div className="flex border-y border-line text-[12px]">
        {(
          [
            ['form', 'Form'],
            ['muscles', 'Muscles'],
            ['swap', 'Alternatives'],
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
            <ul className="space-y-1.5">
              {ex.cues.map((c, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-snug text-slate-300">
                  <span className="text-accent shrink-0">›</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <div className="rounded border border-warn/30 bg-warn/5 p-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-warn mb-1">
                Most common mistake
              </p>
              <p className="text-[12.5px] leading-snug text-slate-300">
                {ex.mistake}
              </p>
            </div>
            {ex.note && (
              <p className="text-[12.5px] leading-snug text-slate-400 italic">
                {ex.note}
              </p>
            )}
          </div>
        )}

        {tab === 'muscles' && (
          <MuscleEmphasis primary={ex.primary} secondary={ex.secondary} />
        )}

        {tab === 'swap' && (
          <div className="space-y-2">
            <p className="text-[12px] text-slate-500">
              Machine busy, or something feels wrong? Use one of these and log
              it as the alternative.
            </p>
            {ex.alternatives.map((a) => (
              <div
                key={a.name}
                className="rounded-lg border border-line bg-panel2 p-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-slate-200">
                      {a.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{a.equipment}</p>
                  </div>
                  <a
                    href={youtubeSearch(a.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-[11px] text-slate-500 hover:text-accent"
                  >
                    ▶
                  </a>
                </div>
                <p className="mt-1.5 text-[12px] leading-snug text-slate-400">
                  {a.why}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---------- logger ---------- */}
      <div className="border-t border-line p-3 sm:p-4">
        <SetLogger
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
