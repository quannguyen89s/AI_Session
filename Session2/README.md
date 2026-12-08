# Team Board – Session 2 (M1: Spec & Scaffold)

Shared task board for student project teams. Spec: [`docs/PRD.md`](docs/PRD.md) · Agent context: [`CLAUDE.md`](CLAUDE.md) · Lab notes: [`lab02-notes.md`](lab02-notes.md)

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

## API
| Method | Path | Body | Success |
|--------|------|------|---------|
| GET | `/api/tasks` | – | 200 `Task[]` (newest first) |
| GET | `/api/tasks/:id` | – | 200 `Task` · 404 |
| POST | `/api/tasks` | `{ title, description?, assignee?, status? }` | 201 `Task` |
| PUT | `/api/tasks/:id` | same as POST | 200 `Task` · 404 |
| DELETE | `/api/tasks/:id` | – | 204 · 404 |

Invalid input → `400 { "error": "..." }`.
