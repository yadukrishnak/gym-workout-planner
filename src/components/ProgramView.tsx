import { useEffect, useState } from 'react'
import { totalSets } from '../lib/coverage'
import type { LogStore, Program } from '../types'
import { CoverageView } from './CoverageView'
import { SessionStart } from './Workouts'
import { EXERCISE_BY_ID } from '../data/exercises'
import type { AssignedProgram } from '../data/assignedWorkouts'
import { dose } from '../data/exercisePlanning'

interface Props {
  readOnly?: boolean
  backLabel?: string
  initialDate?: string
  initialDay?: string
  program: AssignedProgram
  store: LogStore
  onChange: (s: LogStore) => void
  storageOk: boolean
  onBack: () => void
}

type Tab = { kind: 'day'; id: string } | { kind: 'overview' } | { kind: 'coverage' }

export function ProgramView({
  program,
  initialDay,
  initialDate,
  readOnly = false,
  backLabel = 'All programmes',
  onBack,
}: Props) {
  const [tab, setTab] = useState<Tab>(() => initialDay && program.days.some(d => d.id === initialDay)
    ? { kind: 'day', id: initialDay }
    : { kind: 'overview' })

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  const day =
    tab.kind === 'day' ? program.days.find((d) => d.id === tab.id) : undefined

  return (
    <div>
      {/* ---------- program header ---------- */}
      <button
        type="button"
        onClick={onBack}
        className="mb-3 text-[13px] text-slate-500 transition-colors hover:text-accent"
      >
        ← {backLabel}
      </button>

      <h1 className="text-xl font-bold leading-tight text-slate-50 sm:text-2xl xl:text-3xl">
        {program.name}
      </h1>
      <p className="mt-1 text-[13px] text-slate-400 sm:text-sm xl:text-base">
        {program.tagline}
      </p>

      {/* ---------- tab strip ---------- */}
      <nav className="-mx-4 mt-4 overflow-x-auto px-4 pb-1 no-scrollbar">
        <div className="flex w-max gap-1.5">
          <TabButton
            active={tab.kind === 'overview'}
            onClick={() => setTab({ kind: 'overview' })}
          >
            Overview
          </TabButton>
          {program.days.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setTab({ kind: 'day', id: d.id })}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                tab.kind === 'day' && tab.id === d.id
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
                  tab.kind === 'day' && tab.id === d.id
                    ? 'text-accent'
                    : 'text-slate-300'
                }`}
              >
                {d.title}
              </span>
            </button>
          ))}
          <span className="mx-1 w-px shrink-0 bg-line" />
          <TabButton
            active={tab.kind === 'coverage'}
            onClick={() => setTab({ kind: 'coverage' })}
          >
            Muscle coverage
          </TabButton>
        </div>
      </nav>

      <div className="mt-5">
        {tab.kind === 'overview' && <Overview program={program} onPickDay={(id) => setTab({ kind: 'day', id })} />}

        {tab.kind === 'coverage' && <CoverageView program={program} />}

        {tab.kind === 'day' && day && (
          <>
            <div className="mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100 sm:text-xl xl:text-2xl">
                  {day.title}
                </h2>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                    day.kind === 'core'
                      ? 'bg-accent/15 text-accent'
                      : 'bg-warn/15 text-warn'
                  }`}
                >
                  {day.kind === 'core' ? 'Core day' : 'Optional'}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-slate-400 sm:text-sm">
                {day.subtitle}
              </p>
              <p className="mt-1.5 text-[11.5px] text-slate-500">
                {day.weekday} · {day.blocks.length} exercises · about{' '}
                {day.estMinutes} minutes
              </p>
              {day.kind === 'addon' && (
                <p className="mt-2 rounded-lg border border-warn/30 bg-warn/5 px-3 py-2 text-[12.5px] leading-snug text-slate-300">
                  Optional day. Skipping it costs you nothing — the core days
                  already cover every muscle group.
                </p>
              )}
            </div>

            {!readOnly && <SessionStart key={day.id} program={program} day={day} date={initialDate}/>}
            <div className="section-head"><h2>Session plan</h2></div>
            <div className="history">{day.blocks.map((b,i)=><div key={i}>{EXERCISE_BY_ID[b.exerciseId] ? <a href={'#/exercise/'+b.exerciseId}>{EXERCISE_BY_ID[b.exerciseId].name} →</a> : <strong>{program.customExercises?.find(ex => ex.id === b.exerciseId)?.name ?? b.exerciseId}</strong>}<p>{dose(b)} · Rest {b.rest}{b.weightKg!=null?' · Suggested '+b.weightKg+' kg':''}</p>{b.note && <p>{b.note}</p>}</div>)}</div>
            <div className="mt-5 rounded-xl border border-line bg-panel p-4">
              <h3 className="text-[13px] font-semibold text-slate-200">
                Before you leave
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-snug text-slate-400">
                Did every set of an exercise reach the top of its rep range with
                about 2 reps still in you? Then add the smallest weight
                increment next time. If not, keep the weight and chase the reps.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
        active
          ? 'border-accent bg-accent/15 text-accent'
          : 'border-line bg-panel2 text-slate-300 hover:border-slate-600'
      }`}
    >
      {children}
    </button>
  )
}

function Overview({
  program,
  onPickDay,
}: {
  program: Program
  onPickDay: (id: string) => void
}) {
  return (
    <div className="space-y-5">
      <p className="text-[14px] leading-relaxed text-slate-300 sm:text-[15px] xl:max-w-4xl xl:text-base">
        {program.summary}
      </p>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Days per week" value={String(program.daysPerWeek)} />
        <Stat label="Session length" value={`~${program.sessionMinutes} min`} />
        <Stat label="Working sets / week" value={String(totalSets(program))} />
        <Stat label="Level" value={program.level} />
      </div>

      <section>
        <h2 className="text-[15px] font-semibold text-slate-100 sm:text-base">
          The week
        </h2>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {program.days.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onPickDay(d.id)}
              className={`rounded-lg border p-2.5 text-left transition-colors hover:border-accent/60 ${
                d.kind === 'core'
                  ? 'border-accent/30 bg-accent/5'
                  : 'border-warn/30 bg-warn/5'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {d.weekday}
              </p>
              <p className="mt-0.5 text-[13px] font-medium leading-tight text-slate-200">
                {d.title}
              </p>
              <p className="mt-1 text-[10.5px] uppercase tracking-wide text-slate-500">
                {d.blocks.length} exercises · {d.estMinutes}m
              </p>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-good/30 bg-good/5 p-4">
          <h3 className="text-[13px] font-semibold text-good">
            Who this is for
          </h3>
          <p className="mt-1.5 text-[13px] leading-snug text-slate-300">
            {program.bestFor}
          </p>
        </div>
        <div className="rounded-xl border border-warn/30 bg-warn/5 p-4">
          <h3 className="text-[13px] font-semibold text-warn">
            The trade-off — read this
          </h3>
          <p className="mt-1.5 text-[13px] leading-snug text-slate-300">
            {program.tradeOff}
          </p>
        </div>
      </div>

      <p className="text-[12px] text-slate-500">
        Equipment: {program.equipment}
      </p>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-panel p-3">
      <p className="text-[11px] uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 text-lg font-semibold capitalize text-slate-100">
        {value}
      </p>
    </div>
  )
}
