import { useEffect, useMemo, useState } from 'react'
import { ExerciseCard } from './components/ExerciseCard'
import { CoverageView } from './components/CoverageView'
import { GuideView } from './components/GuideView'
import { PROGRAM_6_DAY } from './data/programs'
import { loadLogs, saveLogs } from './lib/storage'
import type { LogStore } from './types'

type View = { kind: 'day'; id: string } | { kind: 'coverage' } | { kind: 'guide' }

export default function App() {
  const [store, setStore] = useState<LogStore>(() => loadLogs())
  const [storageOk, setStorageOk] = useState(true)
  const [view, setView] = useState<View>({ kind: 'day', id: 'd1' })

  useEffect(() => {
    const ok = saveLogs(store)
    setStorageOk(ok)
  }, [store])

  // Switching day or view should start you at the top, not halfway down the
  // previous screen.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view])

  const day = useMemo(
    () =>
      view.kind === 'day'
        ? PROGRAM_6_DAY.days.find((d) => d.id === view.id)
        : undefined,
    [view],
  )

  return (
    <div className="min-h-screen bg-ink text-slate-200">
      {/* ================= header ================= */}
      <header className="border-b border-line bg-panel/80 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[17px] font-bold leading-tight text-slate-100">
                {PROGRAM_6_DAY.name}
              </h1>
              <p className="text-[11px] text-slate-500">
                Built for Yadu · 4 core days + 2 add-on days
              </p>
            </div>
          </div>

          {/* ---- day tabs ---- */}
          <nav className="-mx-4 mt-3 overflow-x-auto px-4 pb-0.5">
            <div className="flex gap-1.5 w-max">
              {PROGRAM_6_DAY.days.map((d) => {
                const active = view.kind === 'day' && view.id === d.id
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setView({ kind: 'day', id: d.id })}
                    className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? 'border-accent bg-accent/15'
                        : 'border-line bg-panel2 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className={`block text-[10px] font-semibold uppercase tracking-wider ${
                        d.kind === 'core' ? 'text-slate-500' : 'text-warn/80'
                      }`}
                    >
                      {d.label}
                      {d.kind === 'addon' ? ' · add-on' : ''}
                    </span>
                    <span
                      className={`block text-[12.5px] font-medium leading-tight ${
                        active ? 'text-accent' : 'text-slate-300'
                      }`}
                    >
                      {d.title}
                    </span>
                  </button>
                )
              })}

              <span className="w-px shrink-0 bg-line mx-1" />

              <button
                type="button"
                onClick={() => setView({ kind: 'coverage' })}
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                  view.kind === 'coverage'
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-line bg-panel2 text-slate-300 hover:border-slate-600'
                }`}
              >
                Coverage
              </button>
              <button
                type="button"
                onClick={() => setView({ kind: 'guide' })}
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                  view.kind === 'guide'
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-line bg-panel2 text-slate-300 hover:border-slate-600'
                }`}
              >
                Guide
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* ================= body ================= */}
      <main className="mx-auto max-w-3xl px-4 py-5">
        {view.kind === 'day' && day && (
          <>
            <div className="mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100">
                  {day.title}
                </h2>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                    day.kind === 'core'
                      ? 'bg-accent/15 text-accent'
                      : 'bg-warn/15 text-warn'
                  }`}
                >
                  {day.kind === 'core' ? 'Core day' : 'Add-on day'}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-slate-400">{day.subtitle}</p>
              <p className="mt-1.5 text-[11.5px] text-slate-500">
                {day.weekday} · {day.blocks.length} exercises · about{' '}
                {day.estMinutes} minutes
              </p>
              {day.kind === 'addon' && (
                <p className="mt-2 rounded-lg border border-warn/30 bg-warn/5 px-3 py-2 text-[12.5px] leading-snug text-slate-300">
                  This is an optional day. Skipping it costs you nothing —
                  days 1 to 4 already cover every muscle group.
                </p>
              )}
            </div>

            <div className="space-y-3">
              {day.blocks.map((b, i) => (
                <ExerciseCard
                  key={`${day.id}-${b.exerciseId}-${i}`}
                  index={i + 1}
                  block={b}
                  store={store}
                  onChange={setStore}
                  storageOk={storageOk}
                />
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-line bg-panel p-4">
              <h3 className="text-[13px] font-semibold text-slate-200">
                Before you leave
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-snug text-slate-400">
                Did every set of an exercise reach the top of its rep range with
                about 2 reps still in you? Then add the smallest weight
                increment next time. If not, keep the same weight and chase the
                reps.
              </p>
            </div>
          </>
        )}

        {view.kind === 'coverage' && <CoverageView />}
        {view.kind === 'guide' && <GuideView />}
      </main>

      <footer className="border-t border-line px-4 py-6 text-center">
        <p className="text-[11px] text-slate-600">
          Your logged weights are saved in this browser only. They are never
          uploaded anywhere.
        </p>
      </footer>
    </div>
  )
}
