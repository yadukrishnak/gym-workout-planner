import { useMemo, useState } from 'react'
import { GROUPS, MUSCLE_BY_ID } from '../data/muscles'
import { PROGRAM_6_DAY } from '../data/programs'
import { coverageForProgram, verdict } from '../lib/coverage'

const TONE: Record<string, string> = {
  none: 'bg-bad/20 text-bad border-bad/40',
  low: 'bg-warn/15 text-warn border-warn/40',
  ok: 'bg-good/15 text-good border-good/40',
  high: 'bg-accent/15 text-accent border-accent/40',
}

export function CoverageView() {
  const [includeAddons, setIncludeAddons] = useState(true)

  const rows = useMemo(
    () => coverageForProgram(PROGRAM_6_DAY, includeAddons),
    [includeAddons],
  )

  const max = Math.max(...rows.map((r) => r.sets), 1)

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-lg font-semibold text-slate-100">
          Weekly muscle coverage
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-400">
          Effective weekly sets reaching each individual muscle head. A set
          counts fully toward a muscle doing most of the work, half toward a
          muscle taking a moderate share, and a quarter toward an assisting
          muscle. This is how you spot a gap before it becomes a weak point.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setIncludeAddons(true)}
          className={`rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors ${
            includeAddons
              ? 'border-accent bg-accent/15 text-accent'
              : 'border-line text-slate-400 hover:text-slate-200'
          }`}
        >
          Full 6-day week
        </button>
        <button
          type="button"
          onClick={() => setIncludeAddons(false)}
          className={`rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors ${
            !includeAddons
              ? 'border-accent bg-accent/15 text-accent'
              : 'border-line text-slate-400 hover:text-slate-200'
          }`}
        >
          Core 4 days only
        </button>
      </div>

      <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-bad/40 bg-bad/20" />
          Not trained
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-warn/40 bg-warn/15" />
          Light (under 4 sets)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-good/40 bg-good/15" />
          Good (4–16)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-accent/40 bg-accent/15" />
          High (over 16)
        </span>
      </div>

      {GROUPS.map((g) => {
        const groupRows = rows.filter((r) => MUSCLE_BY_ID[r.muscle].group === g.id)
        return (
          <section key={g.id}>
            <h3
              className="mb-2 flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider"
              style={{ color: g.color }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: g.color }}
              />
              {g.name}
            </h3>
            <div className="space-y-1">
              {groupRows.map((r) => {
                const m = MUSCLE_BY_ID[r.muscle]
                const v = verdict(r.sets)
                return (
                  <div
                    key={r.muscle}
                    title={`${m.name}\n\n${m.role}\n\nTrained on: ${
                      r.days.join(', ') || 'no day'
                    }`}
                    className="flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-1.5"
                  >
                    <span className="w-32 sm:w-44 shrink-0 truncate text-[12.5px] text-slate-300">
                      {m.short}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-panel2">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(r.sets / max) * 100}%`,
                          backgroundColor: g.color,
                          opacity: r.sets === 0 ? 0 : 0.85,
                        }}
                      />
                    </div>
                    <span className="w-10 shrink-0 text-right text-[12px] tabular-nums text-slate-400">
                      {r.sets}
                    </span>
                    <span
                      className={`w-20 shrink-0 rounded border px-1.5 py-0.5 text-center text-[10.5px] font-medium ${TONE[v.tone]}`}
                    >
                      {v.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}

      <div className="rounded-xl border border-line bg-panel p-4">
        <h3 className="text-[13px] font-semibold text-slate-200">
          How to read this honestly
        </h3>
        <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-slate-400">
          <li>
            › Some muscles will always read &ldquo;Light&rdquo; and that is
            fine. Pec minor, glute min and the deep quad do not need direct
            work — they are listed for completeness.
          </li>
          <li>
            › Switch to &ldquo;Core 4 days only&rdquo; to see what your week
            looks like when life gets busy. Everything should still be covered.
          </li>
          <li>
            › Legs get one session a week in this plan. That is a deliberate
            trade-off for having an arms day and a chest/back day. If leg
            development becomes the priority, the fix is swapping Day 6 for a
            second leg day.
          </li>
          <li>
            › These set counts are a planning tool, not a law. Recovery, sleep
            and food decide whether the volume actually turns into muscle.
          </li>
        </ul>
      </div>
    </div>
  )
}
