import { TRAINING_RULES } from '../data/programs'

export function GuideView() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold text-slate-50 sm:text-2xl xl:text-3xl">
          How to train
        </h1>
        <p className="mt-1 max-w-3xl text-[13px] text-slate-400 sm:text-sm">
          The handful of principles that decide whether a programme works. They
          matter more than which split you picked.
        </p>
      </header>

      <section>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {TRAINING_RULES.map((r) => (
            <div
              key={r.title}
              className="rounded-lg border border-line bg-panel p-3"
            >
              <h2 className="text-[13px] font-semibold text-slate-200">
                {r.title}
              </h2>
              <p className="mt-1 text-[12.5px] leading-snug text-slate-400">
                {r.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="sheet"><small>Programme selection</small><h2>Choose a starting point</h2><p>Match the weekly schedule to the time and equipment you have. For strength, practise your main lifts with enough rest between sets. For muscle growth, build weekly volume gradually as you recover. Scale the starting sets to your experience.</p><a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noreferrer">ACSM resistance training guidance ↗</a></section>
      {/* ---------- progression ---------- */}
      <section>
        <h2 className="text-lg font-semibold text-slate-100 sm:text-xl">
          Double progression, worked through
        </h2>
        <p className="mt-1 text-[13px] text-slate-400">
          This is the single most important habit in the gym. It is how you know
          when to add weight instead of guessing.
        </p>
        <div className="mt-3 overflow-hidden rounded-xl border border-line">
          <table className="w-full text-left text-[12.5px] sm:text-[13px]">
            <thead className="bg-panel2 text-slate-400">
              <tr>
                <th className="px-3 py-2 font-semibold sm:px-4">
                  Chest press, prescribed 3 × 8–12
                </th>
                <th className="px-3 py-2 font-semibold sm:px-4">
                  What to do next session
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-panel text-slate-300">
              <tr>
                <td className="px-3 py-2 sm:px-4">You got 12 / 10 / 9</td>
                <td className="px-3 py-2 text-slate-400 sm:px-4">
                  Keep the same weight, aim to add reps
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 sm:px-4">
                  You got 12 / 12 / 12 with ~2 reps left
                </td>
                <td className="px-3 py-2 text-good sm:px-4">
                  Add the smallest increment available
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 sm:px-4">
                  You got 7 / 6 / 5, or form broke down
                </td>
                <td className="px-3 py-2 text-warn sm:px-4">
                  Reduce the load or check technique
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- nutrition reality check ---------- */}
      <section>
        <h2 className="text-lg font-semibold text-slate-100 sm:text-xl">
          What training can and cannot do
        </h2>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-good/30 bg-good/5 p-4">
            <h3 className="text-[13px] font-semibold text-good">
              Training decides this
            </h3>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-slate-300">
              <li>› How much muscle you build and keep</li>
              <li>› How strong you get</li>
              <li>› Posture, joint health and how you carry yourself</li>
              <li>› Where on your frame the muscle actually goes</li>
            </ul>
          </div>
          <div className="rounded-xl border border-warn/30 bg-warn/5 p-4">
            <h3 className="text-[13px] font-semibold text-warn">
              Food decides this
            </h3>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-slate-300">
              <li>› Whether the number on the scale goes up or down</li>
              <li>› How visible the muscle you build actually is</li>
              <li>› Whether you have the energy to progress week to week</li>
              <li>› How much of a weight change is fat versus muscle</li>
            </ul>
          </div>
        </div>
        <p className="mt-3 rounded-lg border border-line bg-panel p-3 text-[12.5px] leading-relaxed text-slate-400">
          If the scale has not moved in a month of consistent training, the
          programme is almost never the problem. Weigh yourself on at least
          three mornings a week under the same conditions and compare{' '}
          <strong className="text-slate-300">weekly averages</strong>, never
          single days. If your waist is shrinking and your lifts are climbing
          while the scale sits still, you are gaining muscle and losing fat at
          once — that is a good outcome, not a stall.
        </p>
      </section>

      {/* ---------- disclaimer ---------- */}
      <section className="rounded-xl border border-line bg-panel p-4">
        <h2 className="text-[13px] font-semibold text-slate-200">
          What this site is, and what it is not
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
          These are general training programmes, not medical or clinical advice,
          and they are not tailored to you. Exercise selection, set counts and
          the muscle-emphasis percentages are coaching estimates, not measured
          values. If you have an injury, a medical condition, or you are new to
          lifting, get a qualified trainer to check your technique. Stop any
          movement that causes sharp or joint pain — do not push through it with
          an alternative. Demonstration images come from the public-domain
          free-exercise-db project and show the start and finish of each lift;
          your gym&rsquo;s machines may look different.
        </p>
      </section>
    </div>
  )
}
