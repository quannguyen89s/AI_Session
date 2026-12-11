# Team Board – Session 10 Demo Day

**Deployment status:** public frontend, API and health URLs are pending. See the [runbook](docs/runbook.md).

Shared task board for student project teams. Spec: [`docs/PRD.md`](docs/PRD.md) · Final report: [`docs/final-report.md`](docs/final-report.md) · Slides: [`docs/demo-day.pdf`](docs/demo-day.pdf) · Agent context: [`CLAUDE.md`](CLAUDE.md) · Lab notes: [`lab10-notes.md`](lab10-notes.md)

Create an account to open the shared board. You can edit, move and delete tasks you create, and edit or delete your own comments. Signed-in users can read the board and comment on its tasks. Existing tasks without an owner are read-only at the task level.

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
npm ci
cp .env.example server/.env     # Windows PowerShell: Copy-Item .env.example server/.env
npm run db:migrate              # applies Prisma migrations
npm run dev                     # client http://localhost:5173, API http://localhost:3001
```

Other commands: `npm run lint` (type check), `npm run build`.

### Demo flow

1. Open the board and create a demo account with a unique username and a password of at least 12 characters.
2. Add a task for Lan, set it to High priority and move it to Doing.
3. Add a comment, edit it and reload to verify persistence. Sign in as a second demo user to show that the task is readable and its edit controls belong to its creator.
4. Open **Import from GitHub**, paste a public issue URL such as `https://github.com/react/react/issues/24502` and review the populated draft before saving.

## Tests
```bash
npm test                        # unit and API tests (Vitest, Supertest, Testing Library)
npx playwright install chromium # first time only
npm run test:e2e                # Playwright: main flow + drag-and-drop + axe accessibility (desktop & 375 px)
```
Agent automations: see [`docs/automations.md`](docs/automations.md).

CI: `.github/workflows/ci.yml` runs lint, unit/API and E2E tests on every PR.

## API
Task, comment and import requests require `Authorization: Bearer <token>`. The app keeps the session in the browser tab and restores it on reload.

| Method | Path | Body | Success |
|--------|------|------|---------|
| POST | `/api/auth/signup` or `/api/auth/login` | `{ username, password }` | 201 / 200 `{ user, token }` |
| GET | `/api/auth/me` | – | 200 `{ id, username }` |
| POST | `/api/auth/logout` | – | 204 |
| GET | `/api/tasks` | – | 200 `Task[]` (newest first) |
| GET | `/api/tasks/:id` | – | 200 `Task` · 404 |
| POST | `/api/tasks` | `{ title, description?, assignee?, status?, priority?, dueDate? }` | 201 `Task` |
| PUT | `/api/tasks/:id` | same as POST | 200 `Task` · 404 |
| PATCH | `/api/tasks/:id/status` | `{ status: "todo" \| "doing" \| "done" }` | 200 `Task` · 404 |
| DELETE | `/api/tasks/:id` | – | 204 · 404 |
| GET | `/api/tasks/:taskId/comments` | – | 200 comments in posting order |
| POST | `/api/tasks/:taskId/comments` | `{ body }` | 201 comment |
| PUT | `/api/tasks/:taskId/comments/:commentId` | `{ body }` | 200 comment · 404 |
| DELETE | `/api/tasks/:taskId/comments/:commentId` | – | 204 · 404 |
| POST | `/api/integrations/github/issue` | `{ url }` | 200 `{ title, description }` |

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
| [`docs/demo-backup.mp4`](docs/demo-backup.mp4) | Two-minute local recording of the main flow and permission check |
| [`logs/`](logs) | AI Engineering Logs |
