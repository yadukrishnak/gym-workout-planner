import { GROUP_COLOR, MUSCLE_BY_ID } from '../data/muscles'
import type { MuscleId, MuscleShare } from '../types'

export function MuscleEmphasis({
  primary,
  secondary,
}: {
  primary: MuscleShare[]
  secondary: MuscleId[]
}) {
  const sorted = [...primary].sort((a, b) => b.share - a.share)

  return (
    <div>
      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
        Muscles worked — primary
      </h4>

      <ul className="space-y-1.5">
        {sorted.map((p) => {
          const m = MUSCLE_BY_ID[p.muscle]
          if (!m) return null
          const color = GROUP_COLOR[m.group]
          return (
            <li key={p.muscle} title={m.role}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[13px] text-slate-200 leading-tight">
                  {m.short}
                  <span className="text-slate-500 text-[11px] ml-1.5 hidden sm:inline">
                    {m.name}
                  </span>
                </span>
                <span className="text-[11px] tabular-nums text-slate-400 shrink-0">
                  {p.share}%
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-panel2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${p.share}%`, backgroundColor: color }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      {secondary.length > 0 && (
        <>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-3 mb-1.5">
            Also assisting
          </h4>
          <div className="flex flex-wrap gap-1">
            {secondary.map((id) => {
              const m = MUSCLE_BY_ID[id]
              if (!m) return null
              return (
                <span
                  key={id}
                  title={`${m.name} — ${m.role}`}
                  className="rounded border px-1.5 py-0.5 text-[11px] text-slate-300"
                  style={{
                    borderColor: `${GROUP_COLOR[m.group]}55`,
                    backgroundColor: `${GROUP_COLOR[m.group]}14`,
                  }}
                >
                  {m.short}
                </span>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
