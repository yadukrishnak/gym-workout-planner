import { useEffect, useState } from 'react'
import type { ExerciseLog, LogStore, SetLog } from '../types'
import { lastSession, todayISO, todaySession, upsertToday } from '../lib/storage'

interface Props {
  exerciseId: string
  sets: number
  repsLow: number
  repsHigh: number
  store: LogStore
  onChange: (next: LogStore) => void
  storageOk: boolean
}

function blankSets(n: number): SetLog[] {
  return Array.from({ length: n }, () => ({ weight: '', reps: '' }))
}

export function SetLogger({
  exerciseId,
  sets,
  repsLow,
  repsHigh,
  store,
  onChange,
  storageOk,
}: Props) {
  const existing = todaySession(store, exerciseId)
  const previous = lastSession(store, exerciseId)

  const [rows, setRows] = useState<SetLog[]>(
    existing?.sets?.length ? existing.sets : blankSets(sets),
  )

  // Keep row count in step with the prescription if the program changes.
  useEffect(() => {
    setRows((r) => {
      if (r.length === sets) return r
      const next = blankSets(sets)
      r.forEach((v, i) => {
        if (i < sets) next[i] = v
      })
      return next
    })
  }, [sets])

  function commit(next: SetLog[]) {
    setRows(next)
    const anyFilled = next.some((s) => s.weight !== '' || s.reps !== '')
    if (!anyFilled) return
    const log: ExerciseLog = { date: todayISO(), sets: next }
    onChange(upsertToday(store, exerciseId, log))
  }

  function update(i: number, field: keyof SetLog, value: string) {
    const next = rows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r))
    commit(next)
  }

  /** Did every set reach the top of the range? That is the cue to add weight. */
  const allAtTop =
    rows.length > 0 &&
    rows.every((r) => {
      const n = Number(r.reps)
      return r.reps !== '' && Number.isFinite(n) && n >= repsHigh
    })

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Today&rsquo;s sets
        </h4>
        {previous && (
          <span className="text-[11px] text-slate-500">
            Last ({previous.date}):{' '}
            <span className="text-slate-300">
              {previous.sets
                .filter((s) => s.weight || s.reps)
                .map((s) => `${s.weight || '?'}×${s.reps || '?'}`)
                .join(', ') || '—'}
            </span>
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-10 shrink-0 text-[11px] text-slate-500">
              Set {i + 1}
            </span>
            <input
              inputMode="decimal"
              value={r.weight}
              onChange={(e) => update(i, 'weight', e.target.value)}
              placeholder="kg"
              aria-label={`Set ${i + 1} weight in kilograms`}
              className="w-full min-w-0 rounded border border-line bg-ink px-2 py-1.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-accent focus:outline-none"
            />
            <span className="text-slate-600 text-xs">×</span>
            <input
              inputMode="numeric"
              value={r.reps}
              onChange={(e) => update(i, 'reps', e.target.value)}
              placeholder={`${repsLow}-${repsHigh}`}
              aria-label={`Set ${i + 1} repetitions`}
              className="w-full min-w-0 rounded border border-line bg-ink px-2 py-1.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-accent focus:outline-none"
            />
          </div>
        ))}
      </div>

      {allAtTop && (
        <p className="mt-2 rounded border border-good/40 bg-good/10 px-2 py-1.5 text-[12px] text-good leading-snug">
          Every set reached {repsHigh} reps. If form was clean and you had ~2
          reps left, add the smallest weight increment next session.
        </p>
      )}

      {!storageOk && (
        <p className="mt-2 text-[11px] text-warn">
          Your browser is blocking local storage, so these numbers will not be
          remembered after you close the page.
        </p>
      )}
    </div>
  )
}
