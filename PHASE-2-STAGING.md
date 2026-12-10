# Phase 2 — Pilot staging setup

## Formline Global progress

- Staging has shared authentication, separate role entry points, the public workout and exercise catalog, and private published plans readable only by their assigned customer.
- The Super Admin workspace manages invitations, account status, assignments, programme visibility, and audit history. Trainers use a separate workspace to invite and update their own customers and view published programme summaries.
- Trainer ownership is derived from the signed-in account. MongoDB filters by the customer's current trainer and records changes in the same transaction as the audit event. A Super Admin reassignment changes access without requiring a new trainer login.
- The existing routine builder and tracking are browser-local. Server-side plan authoring, trainer custom exercises and alternatives, customer session logging, and reports remain separate milestones. Public catalog editing and platform analytics also remain open.
- Formline Global evolves in this repository and Atlas project. Formline Gym is a separate product.

## Review locally

Run `npm ci` and `node scripts/pilot-local.mjs` from the project directory. The local server listens at `127.0.0.1:4197`. Without a MongoDB URI, it supplies three loopback-only demo accounts. Their shared demo password is `Formline-Demo-Local-26!`. Restarting clears their sessions.

| Entry point | Demo email | Expected workspace |
|---|---|---|
| [Admin Login](http://127.0.0.1:4197/#/admin-login) | `admin@formline.test` | Super Admin Dashboard |
| [Admin Login](http://127.0.0.1:4197/#/admin-login) | `trainer@formline.test` | Trainer Dashboard |
| [User Login](http://127.0.0.1:4197/#/customer-login) | `customer@formline.test` | Customer Dashboard |

These screens verify session and role access. Customer assignments, private plans, account invitations and self-service recovery follow in later phases. The existing public library and local planner are still available.

## Create the Atlas staging database

1. In Atlas, create a project called **Formline Staging** and a **Free (M0)** cluster. Pick a region near the Vercel function region you plan to use.
2. Under **Database Access**, create a password-authenticated database user, for example `formline_staging_app`. Give it the built-in `readWrite` role scoped to database `formline_staging`. Use a generated password and keep it in your password manager. Atlas creates the database on the first write.
3. Under **Network Access**, add your current public IP for the seed script and local Atlas testing. Under the cluster's **Connect → Drivers → Node.js**, copy the SRV URI. Substitute the database-user password, URL-encoding special characters if needed.
4. In the checkout, create the ignored file `.env.staging.local` with the following two keys. Replace the URI placeholder locally.

   ```dotenv
   MONGODB_DB=formline_staging
   MONGODB_URI=mongodb+srv://...
   ```

5. From PowerShell 7, run the following once per role, using a distinct address and password of at least 14 characters. The script provisions the account and the indexes for session and rate-limit cleanup. It rejects an existing email. It deliberately has no HTTP bootstrap endpoint.

   ```powershell
   $env:PILOT_PASSWORD = Read-Host 'Staging account password' -MaskInput
   try {
     node --env-file=.env.staging.local scripts/pilot-seed.mjs admin admin@example.com
   } finally {
     Remove-Item Env:PILOT_PASSWORD
   }
   ```

   Repeat with `trainer` and `customer` and their own addresses. For a local Atlas-backed check, run `node --env-file=.env.staging.local scripts/pilot-local.mjs`.

## Connect a Vercel branch preview

1. In the existing Vercel project's **Settings → Environment Variables**, add `MONGODB_DB` with value `formline_staging` and `MONGODB_URI` with the SRV URI. Scope both to **Preview**, preferably the staging branch only, and mark the URI **Sensitive**. Leave Production settings as they are. Vercel's generated Preview URLs are accepted automatically if its system variables are exposed. For a custom staging hostname, add `AUTH_ORIGIN` set to its exact HTTPS origin without a trailing slash.
2. Vercel Hobby does not supply fixed function egress IPs. A direct Preview-to-Atlas connection with dynamic egress may require the staging cluster to allow `0.0.0.0/0`. This permits connection attempts from anywhere. Use that only for this isolated staging cluster with a generated, database-scoped credential and demo accounts. If staying IP-restricted, use your own allowlisted IP for the local Atlas review. [Atlas and Vercel networking](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)
3. Once the settings are saved, deploy the Phase 2 branch to Preview and check each login plus direct navigation to the wrong workspace. Remove any temporary Atlas IP access entries after the staging review. Keep real customer details out of this preview.

Share the staging cluster name and a confirmation that the settings are saved. The passwords and URI can stay in your password manager and deployment settings. [Atlas database connection setup](https://www.mongodb.com/docs/atlas/driver-connection/) · [Vercel sensitive variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables/)
