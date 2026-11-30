# Workout Planner

A free gym training site: five complete programmes from 3 to 6 days a week,
137 exercises with animated demonstrations, a breakdown of which individual
muscle heads each movement works, three swappable alternatives per exercise,
and a per-set weight log. No account, no backend, no tracking.

## Programmes

| Programme | Structure | Level | Days |
| --- | --- | --- | --- |
| 3-Day Push / Pull / Legs | Push, Pull, Legs | Beginner | 3 |
| 4-Day Upper / Lower | Upper A, Lower A, Upper B, Lower B | Intermediate | 4 |
| 5-Day PPL + Upper / Lower | Push, Pull, Legs, Upper, Lower | Intermediate | 5 |
| 6-Day Push / Pull / Legs | PPL run twice | Advanced | 6 |
| 4 + 2 Day Split | 4 core days + 2 optional add-ons | Beginner | 6 |

Each programme page states who it suits **and what it gives up**. No split is
free of trade-offs, and the site says so rather than selling every option as
optimal.

## What makes it different

- **Alternatives are real exercises, not footnotes.** Tap an alternative and it
  swaps into the session with its own animation, muscle breakdown, cues and
  common mistake. Your log follows the exercise you actually performed.
- **46 individual muscle heads**, not six muscle groups. Chest splits into
  clavicular, sternal and costal heads; hamstrings into biceps femoris long and
  short head, semitendinosus and semimembranosus; calves into gastrocnemius and
  soleus. Each one explains what it does and why it matters.
- **Weekly coverage view** grades effective sets per muscle head, so a gap is
  visible before it becomes a weak point.
- **Honest trade-offs.** The guide states plainly that training builds muscle
  but food decides bodyweight, and that a 4-day split performs about as well as
  a 6-day one for most people.

## Running it

```powershell
npm install
```

```powershell
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run typecheck` | Type-check only |
| `npm run lint` | oxlint |

### Windows note

This project was developed under a folder containing an `&`, which is a command
separator in `cmd.exe` and corrupts the `PATH` npm passes to scripts. Windows
PowerShell 5.1 also lacks `&&`. Both are worked around:

- `package.json` scripts call `node node_modules/<tool>` directly rather than
  relying on `node_modules/.bin` being on `PATH`.
- `scripts/build.mjs` chains type-check and bundle through Node, not `&&`.
- `postcss.config.js` and `tailwind.config.js` resolve paths relative to
  themselves, with forward slashes, so the build never depends on the current
  working directory.

## Deploying

Connected to Vercel. Pushing to `main` redeploys automatically. There is no
backend, no database and no environment variable to set.

`vercel.json` rewrites all paths to `/` because routing is hash-based
(`#/program/ul-4`), which keeps programme URLs shareable.

## Architecture

```
src/
  types.ts                 Shared types
  data/
    muscles.ts             46 muscle heads, grouped, with plain-language roles
    exercises/
      chest.ts  back.ts  shoulders.ts
      arms.ts   legs.ts  core.ts      The library, split by region
      index.ts                        Combines them; resolves alternatives
    programs.ts            The five programmes and the training rules
  lib/
    storage.ts             localStorage weight log
    coverage.ts            Effective-sets calculation per muscle head
  components/
    Dashboard.tsx          Programme catalogue, filters, comparison table
    ProgramView.tsx        Overview, day tabs, coverage
    ExerciseCard.tsx       One exercise: demo, tabs, swappable alternatives, log
    ExerciseLibrary.tsx    Searchable/filterable library
    CoverageView.tsx       Weekly muscle heatmap
    GuideView.tsx          Training principles
    ExerciseAnimation.tsx  Cross-fades start/finish frames
    MuscleEmphasis.tsx     Percentage bars per muscle head
    SetLogger.tsx          Per-set weight and rep inputs
  App.tsx                  Hash router and layout
```

### The key decision

Programmes are **data, not pages**. Adding another split means adding a
`Program` object to `programs.ts` — no component changes. Alternatives are
stored as `altIds` referencing other library entries rather than inline text,
which is precisely what lets an alternative render a full card of its own.

### Where the animations come from

Each exercise carries a `dbId` pointing at
[free-exercise-db](https://github.com/yuhonas/free-exercise-db), a public-domain
dataset of ~870 exercises with a start frame and a finish frame per movement.
`ExerciseAnimation` cross-fades between them. Images are served from jsDelivr
with raw.githubusercontent.com as a fallback host, and are not bundled.

Public domain was a deliberate choice: scraped GIFs from commercial fitness
sites would be both a licensing problem and fragile. All 137 image IDs are
verified against the dataset.

## Muscle coverage maths

| The exercise gives that muscle | The set counts as |
| --- | --- |
| 50% or more of the work | 1.0 set |
| 20–49% | 0.5 set |
| listed as secondary | 0.25 set |

Weekly totals are graded: under 4 "Light", 4–18 "Good", over 18 "High". A
planning aid, not a rule.

## Responsive

Built for phone, tablet, laptop, desktop and TV. Content caps at 1700px and the
exercise grid steps from 1 column to 4 as width allows. Inputs use 16px text on
mobile so iOS does not zoom on focus.

## Disclaimer

General training information, not medical or clinical advice, and not tailored
to any individual. Muscle-emphasis percentages are coaching estimates, not
measured EMG values. Stop any movement that causes sharp or joint pain and have
your technique checked by a qualified trainer.
