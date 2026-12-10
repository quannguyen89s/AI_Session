# Team Board – v1.0 (Session 10: Demo Day)

**Live:** frontend `[TODO Vercel URL]` · backend `[TODO Render URL]` · health `[TODO]/health`

Shared task board for student project teams. Spec: [`docs/PRD.md`](docs/PRD.md) · Final report: [`docs/final-report.md`](docs/final-report.md) · Slides: [`docs/demo-day.pdf`](docs/demo-day.pdf) · Agent context: [`CLAUDE.md`](CLAUDE.md) · Lab notes: [`lab10-notes.md`](lab10-notes.md)

## Stack
React 19 + Vite + TypeScript (`client/`) · Express 5 + TypeScript (`server/`) · Prisma 6 + PostgreSQL 17 · zod · pino · npm workspaces

![Board](docs/screenshots/board-desktop.png)

## Team roles (rotated after Session 6)
| Role | Sessions 1–5 | Sessions 6–10 |
|------|--------------|---------------|
| Product / Spec Owner | `[TODO]` | `[TODO]` |
| Tech Lead | @quannguyen89s | `[TODO]` |
| QA / Test Lead | `[TODO]` | `[TODO]` |
| Security & DevOps Lead | `[TODO]` | `[TODO]` |
| Reviewer | `[TODO]` | `[TODO]` |

## Setup & run
Requires Node.js 22+, npm and Docker (for the local database).

```bash
docker compose up -d            # PostgreSQL on localhost:5432
npm install
cp .env.example server/.env     # Windows PowerShell: Copy-Item .env.example server/.env
npm run db:migrate              # applies Prisma migrations
npm run dev                     # client http://localhost:5173, API http://localhost:3001
```

Other commands: `npm run lint` (type check), `npm run build`.

## Tests
```bash
npm test                        # 52 unit + API tests (Vitest, Supertest, Testing Library)
npx playwright install chromium # first time only
npm run test:e2e                # Playwright: main flow + drag-and-drop + axe accessibility (desktop & 375 px)
```
Agent automations: see [`docs/automations.md`](docs/automations.md).

CI: `.github/workflows/ci.yml` runs lint, unit/API and E2E tests on every PR.

## API
| Method | Path | Body | Success |
|--------|------|------|---------|
| GET | `/api/tasks` | – | 200 `Task[]` (newest first) |
| GET | `/api/tasks/:id` | – | 200 `Task` · 404 |
| POST | `/api/tasks` | `{ title, description?, assignee?, status?, priority?, dueDate? }` | 201 `Task` |
| PUT | `/api/tasks/:id` | same as POST | 200 `Task` · 404 |
| PATCH | `/api/tasks/:id/status` | `{ status: "todo" \| "doing" \| "done" }` | 200 `Task` · 404 |
| DELETE | `/api/tasks/:id` | – | 204 · 404 |

Invalid input → `400 { "error": "..." }`. Unexpected errors → `500 { "error": "Internal error" }` (no details).

Operations: [`docs/runbook.md`](docs/runbook.md) (deploy, rollback, env vars) · [`docs/postmortem-drill.md`](docs/postmortem-drill.md). `GET /health` → `{ status, db }`.

Security: see [`docs/security-report.md`](docs/security-report.md). Review study: [`docs/review-comparison.md`](docs/review-comparison.md).

## All documents
| Doc | Purpose |
|-----|---------|
| [`docs/problem-statement.md`](docs/problem-statement.md) | M0 problem statement |
| [`docs/PRD.md`](docs/PRD.md) | user stories & acceptance criteria |
| [`docs/automations.md`](docs/automations.md) | agent automations (command, subagent, MCP) |
| [`docs/security-report.md`](docs/security-report.md) | scans, triage, fixes |
| [`docs/review-comparison.md`](docs/review-comparison.md) | human vs AI review study |
| [`docs/runbook.md`](docs/runbook.md) | run, deploy, roll back |
| [`docs/postmortem-drill.md`](docs/postmortem-drill.md) | incident drill postmortem |
| [`docs/final-report.md`](docs/final-report.md) | final report |
| [`docs/demo-day.pdf`](docs/demo-day.pdf) | Demo Day slides (source: `docs/demo-day.html`) |
| [`logs/`](logs) | AI Engineering Logs |
