import { useMemo, useState } from 'react'
import { EXERCISES } from '../data/exercises'
import { PROGRAMS } from '../data/programs'
import { totalSets } from '../lib/coverage'
import type { Level, Program } from '../types'

const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

const LEVEL_TONE: Record<Level, string> = {
  beginner: 'bg-good/15 text-good border-good/40',
  intermediate: 'bg-accent/15 text-accent border-accent/40',
  advanced: 'bg-warn/15 text-warn border-warn/40',
}

export function Dashboard({ onOpen }: { onOpen: (id: string) => void }) {
  const [days, setDays] = useState<number | 'all'>('all')
  const [level, setLevel] = useState<Level | 'all'>('all')

  const filtered = useMemo(
    () =>
      PROGRAMS.filter(
        (p) =>
          (days === 'all' || p.daysPerWeek === days) &&
          (level === 'all' || p.level === level),
      ),
    [days, level],
  )

  const dayOptions = [...new Set(PROGRAMS.map((p) => p.daysPerWeek))].sort()

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ---------------- hero ---------------- */}
      <section className="text-center">
        <h1 className="text-2xl font-bold leading-tight text-slate-50 sm:text-3xl lg:text-4xl xl:text-5xl">
          Find a training plan that fits your week
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-[14px] leading-relaxed text-slate-400 sm:text-base xl:max-w-3xl xl:text-lg">
          Five complete programmes, {EXERCISES.length} exercises, every movement
          with an animated demonstration, a breakdown of which muscle heads it
          actually works, and three alternatives if the machine is taken.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2 text-[12px] text-slate-500 sm:text-[13px]">
          <span className="rounded-full border border-line bg-panel px-3 py-1">
            {PROGRAMS.length} programmes
          </span>
          <span className="rounded-full border border-line bg-panel px-3 py-1">
            {EXERCISES.length} exercises
          </span>
          <span className="rounded-full border border-line bg-panel px-3 py-1">
            46 muscle heads tracked
          </span>
          <span className="rounded-full border border-line bg-panel px-3 py-1">
            Free, no account
          </span>
        </div>
      </section>

      {/* ---------------- filters ---------------- */}
      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Days / week
            </span>
            <Chip active={days === 'all'} onClick={() => setDays('all')}>
              All
            </Chip>
            {dayOptions.map((d) => (
              <Chip key={d} active={days === d} onClick={() => setDays(d)}>
                {d}
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Level
            </span>
            <Chip active={level === 'all'} onClick={() => setLevel('all')}>
              All
            </Chip>
            {(['beginner', 'intermediate', 'advanced'] as Level[]).map((l) => (
              <Chip key={l} active={level === l} onClick={() => setLevel(l)}>
                {LEVEL_LABEL[l]}
              </Chip>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- program cards ---------------- */}
      <section>
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-line bg-panel p-6 text-center text-sm text-slate-400">
            No programme matches those filters. Try widening them.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((p) => (
              <ProgramCard key={p.id} program={p} onOpen={onOpen} />
            ))}
          </div>
        )}
      </section>

      {/* ---------------- comparison table ---------------- */}
      <section>
        <h2 className="text-lg font-semibold text-slate-100 sm:text-xl">
          Compare them side by side
        </h2>
        <p className="mt-1 text-[13px] text-slate-400 sm:text-sm">
          The honest trade-off column matters more than the rest. Every split
          gives something up.
        </p>

        {/* Table on wide screens */}
        <div className="mt-4 hidden overflow-hidden rounded-xl border border-line lg:block">
          <table className="w-full text-left text-[13px] xl:text-sm">
            <thead className="bg-panel2 text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Programme</th>
                <th className="px-4 py-3 font-semibold">Days</th>
                <th className="px-4 py-3 font-semibold">Level</th>
                <th className="px-4 py-3 font-semibold">Session</th>
                <th className="px-4 py-3 font-semibold">Sets / week</th>
                <th className="px-4 py-3 font-semibold">Best for</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-panel">
              {PROGRAMS.map((p) => (
                <tr
                  key={p.id}
                  className="cursor-pointer transition-colors hover:bg-panel2"
                  onClick={() => onOpen(p.id)}
                >
                  <td className="px-4 py-3 font-medium text-slate-200">
                    {p.name}
                  </td>
                  <td className="px-4 py-3 text-slate-400">{p.daysPerWeek}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[11px] ${LEVEL_TONE[p.level]}`}
                    >
                      {LEVEL_LABEL[p.level]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    ~{p.sessionMinutes} min
                  </td>
                  <td className="px-4 py-3 text-slate-400">{totalSets(p)}</td>
                  <td className="max-w-md px-4 py-3 text-slate-400">
                    {p.bestFor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Stacked cards on narrow screens */}
        <div className="mt-4 space-y-2 lg:hidden">
          {PROGRAMS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpen(p.id)}
              className="w-full rounded-xl border border-line bg-panel p-3 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[14px] font-medium text-slate-200">
                  {p.name}
                </span>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] ${LEVEL_TONE[p.level]}`}
                >
                  {LEVEL_LABEL[p.level]}
                </span>
              </div>
              <p className="mt-1 text-[12px] text-slate-500">
                {p.daysPerWeek} days · ~{p.sessionMinutes} min ·{' '}
                {totalSets(p)} sets/week
              </p>
              <p className="mt-1.5 text-[12.5px] leading-snug text-slate-400">
                {p.bestFor}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* ---------------- how to choose ---------------- */}
      <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
        <h2 className="text-base font-semibold text-slate-100 sm:text-lg">
          Not sure which to pick?
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Advice title="New to the gym">
            Start with the <strong>3-day Push / Pull / Legs</strong>. Three
            sessions you actually attend beats five you plan and skip.
          </Advice>
          <Advice title="6–18 months in">
            Move to the <strong>4-day Upper / Lower</strong>. Twice-weekly
            frequency is where most people see the biggest jump.
          </Advice>
          <Advice title="Unpredictable schedule">
            The <strong>4 + 2 split</strong> is built so the first four days are
            always a complete week on their own.
          </Advice>
          <Advice title="Training is your hobby">
            <strong>5 or 6 days</strong>, provided you sleep well and eat
            enough. If either is lacking, four days will out-perform six.
          </Advice>
        </div>
      </section>
    </div>
  )
}

function Chip({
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
      className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors sm:text-[13px] ${
        active
          ? 'border-accent bg-accent/15 text-accent'
          : 'border-line bg-panel text-slate-400 hover:text-slate-200'
      }`}
    >
      {children}
    </button>
  )
}

function Advice({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-line bg-panel2 p-3">
      <h3 className="text-[13px] font-semibold text-slate-200">{title}</h3>
      <p className="mt-1 text-[12.5px] leading-snug text-slate-400">
        {children}
      </p>
    </div>
  )
}

function ProgramCard({
  program: p,
  onOpen,
}: {
  program: Program
  onOpen: (id: string) => void
}) {
  const addons = p.days.filter((d) => d.kind === 'addon').length

  return (
    <button
      type="button"
      onClick={() => onOpen(p.id)}
      className="group flex h-full flex-col rounded-xl border border-line bg-panel p-4 text-left transition-colors hover:border-accent/60 hover:bg-panel2"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-3xl font-bold leading-none text-accent sm:text-4xl">
          {p.daysPerWeek}
        </span>
        <span
          className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${LEVEL_TONE[p.level]}`}
        >
          {LEVEL_LABEL[p.level]}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500">
        days per week
      </p>

      <h3 className="mt-3 text-[15px] font-semibold leading-tight text-slate-100 group-hover:text-accent sm:text-base">
        {p.name}
      </h3>
      <p className="mt-1 text-[12.5px] leading-snug text-slate-400 sm:text-[13px]">
        {p.tagline}
      </p>

      <div className="mt-3 flex flex-wrap gap-1">
        {p.days.slice(0, 6).map((d) => (
          <span
            key={d.id}
            className={`rounded px-1.5 py-0.5 text-[10px] ${
              d.kind === 'addon'
                ? 'bg-warn/10 text-warn'
                : 'bg-panel2 text-slate-400'
            }`}
          >
            {d.title}
          </span>
        ))}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 pt-4 text-[11px] text-slate-500">
        <span>~{p.sessionMinutes} min / session</span>
        <span className="text-right">{totalSets(p)} sets / week</span>
      </div>
      {addons > 0 && (
        <p className="mt-1 text-[11px] text-warn/80">
          {addons} optional add-on {addons === 1 ? 'day' : 'days'}
        </p>
      )}
    </button>
  )
}
