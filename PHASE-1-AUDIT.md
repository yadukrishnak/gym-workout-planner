# Phase 1 — Formline audit and migration plan

Audited 10 December 2026 against the React/Vite checkout at commit `2069d59`.

## Current application

| Area | What exists | What the upgrade needs to preserve or change |
|---|---|---|
| Hosting and routing | Vite builds a static React app. Vercel serves the frontend and a catch-all rewrite. React handles hash routes in `src/App.tsx`. There is no application API, database or server session. | Keep the existing public URLs. Add same-origin Node API functions and verify that routing reaches them before the SPA fallback. |
| Exercise library | `src/data/exercises/` defines 142 exercises with stable IDs, equipment, muscle groups, technique cues and alternative exercise IDs. The library has 79 bundled video loops and 63 hosted video guides. | Keep the catalog, IDs, media credits and playback. Continue serving public video assets outside the database. |
| Programs | `src/data/programs.ts` and `trainingTemplates.ts` supply nine built-in programs. `Program → Day → Block → exerciseId` describes the schedule and prescription. | Reuse the existing program, day and block UI. Organize public programs into home, gym and general categories using equipment and program metadata. Verify which home categories need additional content. |
| Personal page | `PersonalGate` includes a personal routine in the public bundle. `auth.ts` compares a bundled credential in the browser and stores an unlock flag in session storage. | Move any personal content retained for migration behind an authenticated API. Treat the old credential and previously published material as public. Replace the gate, and rotate that password wherever it was reused. |
| Browser data | `workout-log-v1` stores up to 60 date-based entries per exercise. `formline-v3/routine/*` and `formline-v3/workout/*` store custom routines and dated sessions. `training-preferences` stores local profile and schedule preferences. | Keep local functionality and offer signed-in users a previewable import. Data lives in the browser and origin that saved it. Existing records cannot be collected from the server. |
| Workout edits | The routine builder edits browser-owned routines. Active local workouts can substitute exercises from the whole catalog. | Keep that behavior for personal local routines. For assigned workouts, accept only trainer-approved alternatives on the session. The underlying plan version stays intact. |

## Target architecture and access

Keep the React frontend, public library and existing Vercel project. Use a Node API and MongoDB Atlas for accounts, assignments, private plans and logs. The browser uses the API with a secure session cookie. Keep the database URI server-side and reuse the MongoDB connection across warm function invocations. Preserve public catalog IDs as references. Before adding global catalog editing, supply one versioned catalog source and an idempotent seed keyed by the existing IDs.

Provide separate Admin Login and User Login pages backed by the same authentication system. The staff entry routes administrators and trainers to their respective dashboards. The customer entry routes active customers to their plans. Use a maintained authentication library with server-side session revocation, single-use invitation and recovery tokens, secure password hashing where applicable, and rate limits for sign-in and recovery. Provision the first administrator through a controlled setup step and prevent concurrent changes from removing the last active administrator.

| Actor | Authorized scope |
|---|---|
| Visitor | Public catalog and programs without login. Existing routines and tracking can still stay on their own browser. |
| Platform administrator | Staff and customer management, trainer reassignment, active status, approved public catalog changes, all plans and relevant progress, and audit review. |
| Trainer | Create customers through an invitation, manage currently assigned customers, build their private plans, and view their workout history. Manage their own custom exercises. State changes such as deactivation require an explicit permission. |
| Customer | Read their own assigned plans and approved alternatives. Log sessions and view their own progress. |

Resolve membership and current assignments on the server. Scope every detail, list and write by the session's identity and permissions. Reassignment revokes the former trainer's access immediately, keeps published prescriptions available to the customer and gives the new trainer access to their current assignments. Decide explicitly how to transfer or replace any trainer-owned exercise referenced by a retained plan. Keep internal trainer notes in a protected response shape separate from customer-visible coaching instructions. Use validated request schemas, CSRF protection for cookie-authenticated writes, escaped content and allowlisted YouTube URLs. Customer data uses private, no-store responses. Private image uploads, if added, need authenticated retrieval. An embedded YouTube video's URL is disclosed to viewers who can load it.

## Proposed MongoDB collections

| Collection | Records and constraints |
|---|---|
| `users`, `sessions`, `invitations` | Unique normalized email, role and status. Track current trainer on the customer record and index trainer plus status. Store hashed session or invitation tokens with explicit expiration checks and TTL cleanup. |
| `plans`, `planVersions` | Customer ID, plan metadata and current published version. Unique plan ID plus revision. Store bounded days and blocks in each immutable published revision. Each block references existing exercise IDs and records prescriptions and approved alternatives. Use an expected version check for concurrent edits. |
| `customExercises` | Creator, publication status, exercise fields and validated media references. Trainer-owned and private by default. Customers may read items reachable from their own plans. Preserve historical exercise labels in workout logs if source content changes. |
| `workoutSessions` | Customer ID, day, date and time zone, assigned plan version where applicable, actual sets/reps/weight with units, selected alternative, duration, completion and notes. Index customer plus date. Unique customer plus source/import key for retries. Keep repeat same-day workouts distinct. |
| `auditEvents` | Actor, action, target ID, timestamp and minimal change metadata. Audit invitations, role/access changes, assignment, publishing and plan updates. Exclude credentials and private note bodies. |

Use application validation and database indexes together. For weekly and monthly reports, derive scheduled sessions from their effective plan versions and distinguish logged sets, missed days and unrecorded activity. Keep imported legacy exercise entries identifiable where full sessions, dates or units are ambiguous.

## Migration and implementation order

1. **Phase 1 — Complete.** Establish the code and data baseline and agree on the hosting and sign-in direction.
2. **Phase 2 — Authentication and RBAC.** Work on a branch and preview deployment with test accounts. Connect a separate staging database, implement the two entry points and role guards, and add controlled administrator provisioning.
3. **Phase 3 — Public/private separation.** Preserve public URLs and equipment/media filters. Remove personal data and credentials from the frontend bundle as part of private cutover. Verify that public API responses and builds contain no private records.
4. **Phases 4–5 — Administrator and trainer workflows.** Add staff and customer management, invitations, assignments, state changes and audit views.
5. **Phases 6–8 — Plans, custom exercises and customer dashboard.** Reuse the planner and exercise UI. Add draft/published revisions, alternatives, validated video previews and customer read access.
6. **Phase 9 — Logs, import and reporting foundation.** Add authenticated workout logging. Preview browser imports with counts, skipped records and ambiguous duplicates before committing. Import into the signed-in account only. Preserve original browser storage and offer an export. Give imports stable source keys and keep legacy per-exercise logs distinct from richer session data unless they can be reliably matched.

Before cutover, export and restore a staging database backup, run the importer twice to prove idempotence, and verify public routes and media on mobile and desktop. Test cross-customer and cross-trainer reads/writes, reassignment, session revocation, stale concurrent edits, and customer attempts to publish or alter a prescription. Rehearse a rollback that keeps private routes closed and retains committed records. A rollback after private cutover must use a build without the old personal bundle. Production changes require separate approval.

## Hosting and access

Use **MongoDB Atlas Free (M0)** for development and a small pilot. Atlas provides 512 MB of storage including indexes. Keep workout and account records in Atlas, and keep media with the current delivery paths. Plan manual encrypted backups and a tested restore for the free pilot. [MongoDB pricing](https://www.mongodb.com/pricing) · [Atlas backup options](https://www.mongodb.com/docs/atlas/backup-restore-cluster/)

The existing Vercel project can stay on Hobby for personal, non-commercial use within its quotas. For a commercial gym service, choose a hosting plan whose terms allow that use before bringing in real customers. Email delivery, traffic and backup requirements can affect cost independently of Atlas. [Vercel Hobby terms and limits](https://vercel.com/docs/plans/hobby)

No credentials are needed for Phase 1. For Phase 2, use a user-owned Atlas project with an M0 staging cluster and a database user scoped to the staging database. Set `MONGODB_URI` in Vercel's Preview environment variables. Use an ignored local environment file if needed. Evaluate the Atlas IP allowlist and Vercel egress together before connecting production. Keep staging and production users and secrets separate. Account passwords, database URIs and tokens should stay in their providers' configuration, outside chat and Git. [Atlas connection setup](https://www.mongodb.com/docs/atlas/driver-connection/) · [Atlas and Vercel integration](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)
