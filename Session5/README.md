# Team Board – Session 5 (Extending Your Agent)

Shared task board for student project teams. Spec: [`docs/PRD.md`](docs/PRD.md) · Agent context: [`CLAUDE.md`](CLAUDE.md) · Lab notes: [`lab05-notes.md`](lab05-notes.md)

## Stack
React 19 + Vite + TypeScript (`client/`) · Express 5 + TypeScript (`server/`) · Prisma 6 + SQLite · zod · npm workspaces

## Setup & run
Requires Node.js 20+ and npm.

```bash
npm install
cp .env.example server/.env     # Windows PowerShell: Copy-Item .env.example server/.env
npm run db:migrate              # creates server/prisma/dev.db
npm run dev                     # client http://localhost:5173, API http://localhost:3001
```

Other commands: `npm run lint` (type check), `npm run build`.

## Tests
```bash
npm test                        # 35 unit + API tests (Vitest, Supertest, Testing Library)
npx playwright install chromium # first time only
npm run test:e2e                # 1 Playwright E2E test of the main flow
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

Invalid input → `400 { "error": "..." }`.
