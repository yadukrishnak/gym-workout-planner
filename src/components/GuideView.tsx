import { PROGRAM_6_DAY, TRAINING_RULES, WEEK_ORDER } from '../data/programs'

export function GuideView() {
  const byId = Object.fromEntries(PROGRAM_6_DAY.days.map((d) => [d.id, d]))

  return (
    <div className="space-y-6">
      {/* ---------- weekly schedule ---------- */}
      <section>
        <h2 className="text-lg font-semibold text-slate-100">Your week</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-400">
          Ordered so chest and back get about three days between sessions, and
          so arms day never falls immediately before a pressing day.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {WEEK_ORDER.map(({ day, dayId }) => {
            const d = dayId ? byId[dayId] : null
            return (
              <div
                key={day}
                className={`rounded-lg border p-2.5 ${
                  d
                    ? d.kind === 'core'
                      ? 'border-accent/40 bg-accent/5'
                      : 'border-warn/40 bg-warn/5'
                    : 'border-line bg-panel'
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {day}
                </p>
                <p className="mt-0.5 text-[13px] font-medium leading-tight text-slate-200">
                  {d ? d.title : 'Rest'}
                </p>
                {d && (
                  <p className="mt-1 text-[10.5px] uppercase tracking-wide text-slate-500">
                    {d.kind === 'core' ? 'Core' : 'Add-on'} · {d.estMinutes}m
                  </p>
                )}
              </div>
            )
          })}
        </div>
        <p className="mt-3 rounded-lg border border-line bg-panel p-3 text-[12.5px] leading-snug text-slate-400">
          <span className="font-semibold text-slate-200">
            Busy week?
          </span>{' '}
          Drop Friday and Saturday. Days 1 to 4 train every muscle group on
          their own, so a 4-day week is a complete week — not a failed 6-day
          one.
        </p>
      </section>

      {/* ---------- rules ---------- */}
      <section>
        <h2 className="text-lg font-semibold text-slate-100">
          How to run the programme
        </h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {TRAINING_RULES.map((r) => (
            <div
              key={r.title}
              className="rounded-lg border border-line bg-panel p-3"
            >
              <h3 className="text-[13px] font-semibold text-slate-200">
                {r.title}
              </h3>
              <p className="mt-1 text-[12.5px] leading-snug text-slate-400">
                {r.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- the honest bit ---------- */}
      <section>
        <h2 className="text-lg font-semibold text-slate-100">
          The part that actually decides your result
        </h2>
        <div className="mt-3 rounded-xl border border-warn/40 bg-warn/5 p-4">
          <p className="text-[13px] leading-relaxed text-slate-300">
            Your September guide recorded you at{' '}
            <strong className="text-slate-100">78 kg targeting 70 kg</strong>.
            Two months later you are still at 78 kg. Training is not what moves
            that number — a calorie deficit is. No workout programme, including
            this one, changes that.
          </p>
          <ul className="mt-3 space-y-1.5 text-[12.5px] leading-snug text-slate-400">
            <li>
              › Your targets were ~2,100 kcal and 140 g protein per day. The
              three biggest sources of hidden calories in your meals are dosa
              size, cooking oil, and whether the chicken is weighed with bone
              or skin. Those three alone can hide 400–600 kcal a day.
            </li>
            <li>
              › Weigh yourself on at least three mornings a week, after the
              bathroom and before eating, and compare{' '}
              <strong className="text-slate-300">weekly averages</strong>, never
              single days.
            </li>
            <li>
              › If your waist is shrinking and your lifts are climbing while the
              scale sits still, you are gaining muscle and losing fat at the
              same time. That is a good outcome, not a stall — keep going.
            </li>
            <li>
              › If waist, weight and lifts are all flat after three consistent
              weeks, reduce intake by roughly 100–150 kcal a day, or add
              walking. Change one thing at a time.
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- progression worked example ---------- */}
      <section>
        <h2 className="text-lg font-semibold text-slate-100">
          Double progression, worked through
        </h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-line">
          <table className="w-full text-[12.5px]">
            <thead className="bg-panel2 text-slate-400">
              <tr>
                <th className="px-3 py-2 text-left font-semibold">
                  Chest press, prescribed 3 × 8–12
                </th>
                <th className="px-3 py-2 text-left font-semibold">
                  What to do next session
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-panel text-slate-300">
              <tr>
                <td className="px-3 py-2">You got 12 / 10 / 9</td>
                <td className="px-3 py-2 text-slate-400">
                  Keep the same weight, aim to add reps
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2">
                  You got 12 / 12 / 12 with ~2 reps left
                </td>
                <td className="px-3 py-2 text-good">
                  Add the smallest increment available
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2">You got 7 / 6 / 5, or form broke</td>
                <td className="px-3 py-2 text-warn">
                  Reduce the load or check technique
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- disclaimer ---------- */}
      <section className="rounded-xl border border-line bg-panel p-4">
        <h3 className="text-[13px] font-semibold text-slate-200">
          What this is, and what it is not
        </h3>
        <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
          This is a personal training plan built from your stated details and
          photographs of your gym on 30 November 2026. Exercise selection, set
          counts and the muscle emphasis percentages are coaching estimates,
          not measured values or clinical advice. Stop any movement that causes
          sharp or joint pain and get a qualified trainer to check your
          technique. Demonstration images come from the public-domain
          free-exercise-db project and show the start and finish position of
          each lift; your gym&rsquo;s machines may look different.
        </p>
      </section>
    </div>
  )
}
