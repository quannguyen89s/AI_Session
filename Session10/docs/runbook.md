# Runbook – Team Board

## Service overview
- Frontend URL: `[TODO after first Vercel deploy]`   Backend URL: `[TODO after first Render deploy]`   Health check: `GET <backend>/health` → `{"status":"ok","db":"ok"}`
- Hosting: Vercel (static React build) / Render web service (Express)   Database: Neon or Supabase (PostgreSQL, free tier)
- Owners (on-call this week): Security & DevOps lead `[TODO]`
- Free tier: Render sleeps after ~15 min idle – the first request can take 30–60 s. Open the app a few minutes before a demo.

## Run locally
```bash
docker compose up -d                    # PostgreSQL 17 on localhost:5432 (dummy local credentials)
cp .env.example server/.env
npm install
npm run db:migrate                      # prisma migrate dev
npm run dev                             # http://localhost:5173 (API on :3001)
npm test && npm run test:e2e            # tests use the "test" and "e2e" Postgres schemas
```

## Environment variables
| Name | Where set | Required | Purpose |
|------|-----------|----------|---------|
| `DATABASE_URL` | Render env (secret) / `server/.env` locally | **yes** – server refuses to start without a `postgresql://` URL | DB connection |
| `PORT` | set by Render | no (default 3001) | HTTP port |
| `CORS_ORIGIN` | Render env | yes in production | comma-separated frontend origins, e.g. `https://team-board.vercel.app` |
| `LOG_LEVEL` | Render env | no (default `info`) | pino log level |
| `VITE_API_URL` | Vercel env (build time) | yes in production | backend base URL used by the client |
| `TEST_DATABASE_URL`, `E2E_DATABASE_URL` | CI / local shell | no | override the test/E2E databases |

The server validates its environment at startup (`server/src/config.ts`) and exits with a list of problems – it never prints the values.

## Deploy (first time)
1. **Database:** create a Neon (or Supabase) project → copy the pooled connection string.
2. **Backend (Render):** New → Blueprint → this repo. Set the Blueprint file path to `Session10/render.yaml`. For a manually configured Web Service, use:
   - Root directory `Session10` (latest folder), build `npm ci && npm run build -w server && npm run db:deploy -w server`, start `npm run start -w server`, health check path `/health`.
   - Env: `DATABASE_URL`, `CORS_ORIGIN` (fill in after step 3), `NODE_VERSION=22`.
3. **Frontend (Vercel):** Import repo → Root directory `Session10/client` → Framework *Vite* → env `VITE_API_URL=https://<render-service>.onrender.com` → Deploy.
4. Set `CORS_ORIGIN` on Render to the Vercel URL → Render redeploys.
5. **Verify:** `curl https://<backend>/health` → `ok/ok`. On a phone, create a demo account, add and move a task, post a comment, then delete the task. Verify that the Render log viewer shows one JSON line per request and capture it for M3.
6. Preview a public GitHub issue through the task form. The backend fetches GitHub's public API without a key. If GitHub's unauthenticated quota is exhausted, the manual task form remains available.

## Deploy (normal)
Merge a PR into `main` → Render and Vercel auto-deploy. Success = Render deploy "Live", `/health` ok, Vercel deployment "Ready", main flow works.

Migrations run in the Render build (`prisma migrate deploy`) – they are forward-only; never run `prisma migrate reset` against production.

The collaboration migration preserves existing tasks and gives them a null owner. Those tasks can be read and discussed. If the team needs to assign a legacy task to a verified owner, the database operator can update `Task.ownerId` after confirming the intended account.

## Roll back
- **Backend:** Render → service → *Deploys* → pick the last good deploy → *Rollback*. (Code-only rollback; if the bad deploy included a migration, write a new forward migration instead of reverting the DB.)
- **Frontend:** Vercel → *Deployments* → last good one → *Promote to Production* (instant).
- **Config:** Render → *Environment* → restore the previous value → *Save, rebuild and deploy*.
- Then: `git revert <bad commit>` on a branch → PR → merge, so `main` matches production.

## Known issues / common alerts
| Symptom | Likely cause | First action |
|---------|-------------|--------------|
| `/health` → 503 `db: unreachable`; API 500s with `requestId` | DB down, wrong/rotated `DATABASE_URL`, Neon compute suspended | Render logs: filter `"level":50`, look for `PrismaClient…Error`; check Neon status & the env var |
| Server exits at start with "Invalid environment configuration" | missing/invalid env var | add it in Render → Environment (see table) |
| Server exits with "could not start the HTTP server" (`EADDRINUSE`) | port taken (local) | stop the other process; on Render, check `PORT` was not overridden |
| Browser console: CORS error, API calls blocked | `CORS_ORIGIN` does not match the Vercel URL exactly (scheme, no trailing slash) | fix `CORS_ORIGIN` |
| First request takes 30–60 s | free-tier sleep | wait / ping `/health` before demos |
| Client shows "Request failed (404)" for every call | `VITE_API_URL` missing or wrong at build time | fix env on Vercel → redeploy |
| Sign-in screen reports that the session ended | Session expired or was revoked | Sign in again. Sessions expire after 12 hours. |
| GitHub preview fails while task CRUD works | Issue URL is private, moved or unavailable, or GitHub rate-limited the server | Check the public link and retry later, or enter the draft manually. |
| User reports a 500 | – | ask for the `requestId` from the error, search Render logs for it |
