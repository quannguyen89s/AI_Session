# Lab 09 – Notes (Ship It: Deploy & Operate)

## Part A – Production readiness (done and verified locally)
| Item | Where | Verified |
|------|-------|----------|
| PostgreSQL via Prisma (`DATABASE_URL` from env) | `server/prisma/schema.prisma`, new baseline migration `…_init` (SQLite migrations removed – they are provider-specific) | dev, tests and E2E run on Postgres 17 (`docker-compose.yml`) |
| Separate test DBs | Postgres schemas `test` / `e2e` (`TEST_DATABASE_URL`, `E2E_DATABASE_URL` overrides) | ✅ |
| `.env.example` lists every variable with dummies; fail fast | `.env.example`, `server/src/config.ts` | empty or `file:` URL → exit 1 + readable message, value never printed ✅ |
| `GET /health` → `{status, db}` / 503 | `server/src/app.ts` | tests + drill ✅ |
| Structured logs: 1 JSON line/request (method, path, status, `responseTime`, request id); errors with stack server-side only; client gets `{ error: "Internal error", requestId }` | `server/src/logger.ts`, error handler | sample below ✅ |
| CORS only for the frontend URL | `CORS_ORIGIN` (since Session 7) | ✅ |
| Client uses `VITE_API_URL` in production | `client/src/api.ts` | build ✅ |
| CI on Postgres | root `/.github/workflows/ci.yml` – `postgres:17` service container | – |

Sample log lines:
```json
{"level":30,"req":{"id":"663917c6-…","method":"GET","path":"/health"},"res":{"status":200},"responseTime":25,"msg":"request completed"}
{"level":40,"req":{"id":"4cf415e3-…","method":"GET","path":"/api/tasks/99999999999"},"res":{"status":400},"responseTime":1,"msg":"request completed"}
```

## Part B – Deploy
**Not done – needs the team's Render, Vercel and Neon/Supabase accounts.** Everything is prepared:
- `render.yaml` (blueprint: build, migrate, start, `healthCheckPath: /health`, secret env vars as `sync: false`),
- step-by-step instructions in [`docs/runbook.md`](docs/runbook.md#deploy-first-time).
After deploying, put the URLs in `README.md`, check `/health`, run the main flow on a phone and screenshot the Render log viewer.

## Part C – Incident drill
Rehearsed locally (DB stopped without warning). Postmortem: [`docs/postmortem-drill.md`](docs/postmortem-drill.md). The rehearsal found a real bug (Express 5 `listen` errors were ignored) – fixed.

## Part D – Docs
- [`docs/runbook.md`](docs/runbook.md) – run, deploy, roll back, env vars, known issues
- [`docs/postmortem-drill.md`](docs/postmortem-drill.md) – blameless, timeline, action items
- [`docs/demo-day.pdf`](docs/demo-day.pdf) – eight-slide rehearsal deck for the Session 9 version, with [editable HTML](docs/demo-day.html)

## Verification
`npm run lint` ✅ · `npm test` → 52 passed (38 server + 14 client) ✅ · `npm run test:e2e` → 4 passed ✅ · Semgrep 0 · npm audit 0

Follow-up (2026-12-09): the production build, all 52 unit/API tests and all four Chromium tests passed again against a temporary PostgreSQL 17 database.

## Exit ticket – Demo Day run-sheet (draft)
| Part | Who | Backup |
|------|-----|--------|
| Problem & user (slides 1–2) | Product owner `[TODO]` | – |
| Live demo on the public URL (slide 3) | Tech lead `[TODO]` | 2-min screen recording |
| Architecture + agents (slides 4–5) | `[TODO]` | – |
| Quality: tests, security, drill (slide 6) | QA + DevOps `[TODO]` | – |
| Team & next steps (slides 7–8) | Reviewer `[TODO]` | – |
Open the production URL 10 minutes before the slot (free-tier sleep).
