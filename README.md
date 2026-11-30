# Gym Plan — 4 + 2 Day Split

A personal training web app built for Yadu: six training days (four core, two
optional add-ons), every exercise matched to the equipment actually present in
his gym, with animated demonstrations, a per-muscle-head breakdown, three
alternatives per movement, and a weight log.

---

## Running it

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5173 (Vite will pick another port if that one is
busy).

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run typecheck` | Type-check only |
| `npm run lint` | oxlint |

### A note on the folder name

This project lives under a folder called **`R&D`**. The `&` is a command
separator in Windows `cmd.exe`, which corrupts the `PATH` that npm passes to
scripts, and Windows PowerShell 5.1 does not support `&&` at all. Both problems
were hit while building this.

They are worked around here:

- `package.json` scripts call `node node_modules/<tool>` directly instead of
  relying on `node_modules/.bin` being on `PATH`.
- `scripts/build.mjs` chains type-check and bundle through Node rather than
  with `&&`.
- `postcss.config.js` and `tailwind.config.js` resolve their paths relative to
  themselves, not to the current working directory, and use forward slashes.

The workarounds are robust, but **renaming the parent folder to something
without `&` (for example `RnD` or `R-and-D`) would remove the whole class of
problem** and is worth doing if other tooling starts misbehaving.

---

## Deploying to Vercel

The repo already contains `vercel.json`.

1. Push this folder to a GitHub repository.
2. At vercel.com, choose **Add New → Project** and import that repository.
3. If the repository root is the parent folder rather than this one, set
   **Root Directory** to `workout-app`.
4. Framework preset: **Vite**. Build command `npm run build`, output
   directory `dist`. Vercel normally detects these.
5. Deploy.

There is no backend, no database and no environment variable to set. The free
tier is sufficient.

---

## How it is put together

```
src/
  types.ts               Shared TypeScript types
  data/
    muscles.ts           47 individual muscle heads, grouped, with plain-language roles
    exercises.ts         The exercise library: muscles, cues, mistakes, 3 alternatives each
    programs.ts          Which exercises run on which day, with sets/reps/rest
  lib/
    storage.ts           localStorage read/write for the weight log
    coverage.ts          Weekly effective-sets calculation per muscle
  components/
    ExerciseAnimation.tsx  Cross-fades the start/finish frames
    MuscleEmphasis.tsx     Percentage bars per muscle head
    SetLogger.tsx          Per-set weight and rep inputs
    ExerciseCard.tsx       One exercise: demo, tabs, logger
    CoverageView.tsx       Weekly muscle heatmap
    GuideView.tsx          Schedule, training rules, progression
  App.tsx                Tabs and layout
```

### The important architectural decision

The programme is **data, not pages**. `exercises.ts` holds movements and
`programs.ts` holds the day structure. Adding a 3-day, 4-day or 5-day programme
later means adding another `Program` object to `programs.ts` and rendering a
second set of tabs — no component needs rewriting. This was done deliberately
because the stated plan is to open the app up to other people with different
training frequencies.

### Where the animations come from

Each exercise has a `dbId` pointing at
[free-exercise-db](https://github.com/yuhonas/free-exercise-db), a public-domain
dataset of ~870 exercises. It ships a start frame (`0.jpg`) and a finish frame
(`1.jpg`) per movement; `ExerciseAnimation` cross-fades between them to show the
rep. Images are served from jsDelivr and are not bundled.

Public domain was chosen on purpose, since the plan is to share this app with
other people. Scraped GIFs from commercial fitness sites would be both a
licensing problem and fragile.

Every exercise and every alternative also carries a "Watch demo" link to a
YouTube search for that movement name, for when a real human demonstration is
wanted.

---

## Muscle coverage maths

A set counts toward a muscle as:

| The exercise gives that muscle | The set counts as |
| --- | --- |
| 50% or more of the work | 1.0 set |
| 20–49% | 0.5 set |
| listed as secondary | 0.25 set |

Weekly totals are then graded: under 4 is "Light", 4–16 is "Good", over 16 is
"High". These thresholds suit a trainee around three months in who is also
eating in a calorie deficit; they are a planning aid, not a rule.

---

## Known gaps

- **Calf and hip-thrust machines are unconfirmed.** No standing calf raise
  machine was identifiable in the gym photos, so `standing_calf_raise` is
  written against the Smith machine or leg press. Update `equipment` in
  `exercises.ts` once confirmed.
- **The gym walkthrough video was not reviewed** — no video tooling was
  available in the environment that built this.
- **Legs are trained once per week.** This is a deliberate trade for having an
  arms day and a chest/back day. The Coverage view shows the consequence
  honestly.
- **No food tracking.** Deliberately out of scope for this version, though the
  Guide view explains why nutrition — not training — is what decides the
  weight target.

---

## Disclaimer

This is a personal training plan, not medical or clinical advice. Muscle
emphasis percentages are coaching estimates, not measured EMG values. Stop any
movement that causes sharp or joint pain and have technique checked by a
qualified trainer.
