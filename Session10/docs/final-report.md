# Final Report – Team Board

## 1. Problem & users
University project teams of 4–5 students agree on tasks in group chat (Zalo/Messenger), where tasks get buried: nobody sees at a glance who does what, what is blocked or what is due. Jira/Trello feel too heavy for a 10-week course project. Evidence: in Session 1 our own team lost track of the owner of "Write PRD draft" within two days, under ~80 chat messages ([problem statement](problem-statement.md)).

## 2. Solution
Team Board is a single-page shared board – *To do → Doing → Done* – that anyone on the team opens by URL. All 5 Must stories in the [PRD](PRD.md) are done:

| Story | Feature |
|-------|---------|
| US-01 | create, view, edit, delete tasks (title ≤ 80, description, assignee) with inline validation |
| US-02 | three columns with counts; move tasks with ← / → buttons or by **drag-and-drop** between columns (post-v1.0 addition); persisted on the server |
| US-03 | filter by assignee, case-insensitive title search |
| US-04 | due dates (`YYYY-MM-DD`, real-calendar validation) and an "Overdue" badge (+ overdue count in the header) |
| US-05 | priority low/medium/high (default medium); columns ordered high → low, newest first |

![Board](screenshots/board-desktop.png)

Main flow: add "Viết báo cáo tuần" for Lan, High, due tomorrow → appears at the top of *To do* → *Doing* → *Done* → reload, still there → filter "Lan".

## 3. Architecture
```
Browser ── React 19 + Vite SPA (Vercel) ── fetch /api (VITE_API_URL) ──► Express 5 API (Render)
                                                                         │ zod validation, CORS allow-list,
                                                                         │ pino JSON logs, /health
                                                                         ▼
                                                                PostgreSQL (Neon/Supabase) via Prisma 6
```
Key decisions:
- **npm workspaces monorepo** (`client`, `server`) – one install, one CI job.
- **No auth in v1** (PRD §7) – the biggest accepted risk; no personal data stored.
- **Client-side filtering/sorting** (US-03, US-05) – < 100 tasks per board; no extra API surface.
- **`dueDate` as a `YYYY-MM-DD` string** – avoids time-zone shifts of `DateTime`.
- **Dedicated `PATCH /api/tasks/:id/status`** for moves; `updateMany` + count everywhere a row may vanish, so a race gives 404 not 500.
- **Fail-fast config** (`config.ts`) and **generic errors + request id** to clients; details only in server logs.

## 4. AI-native workflow
- **CLAUDE.md** grew from 45 lines (Session 2) with one rule per lesson: test-first, never edit tests to pass, never `prisma migrate reset`, verify AI findings in context, security rules, operations rules.
- **Plan mode** for every multi-file story (US-02 plan with a context-reset file `docs/notes/us-02.md`), default permission mode for installs, migrations and deletes.
- **Test-first**: US-04, US-05 and all Session 7/8 fixes have a red-tests commit before the implementation.
- **Automations**: `/test-and-fix` command, read-only `code-reviewer` subagent, Playwright MCP ([automations](automations.md)).
- **What the agent got wrong / what we caught:** README setup broken on a clean install (Prisma client not generated); duplicate "Assignee" labels (caught by E2E); test fixtures missing new fields; a regex-only review comment that ignored the next line; Express 5 swallowing `listen` errors (caught by the incident drill). Prisma itself blocked the agent from running `migrate reset` – we redesigned the test setup instead of bypassing the guard.

## 5. Quality
| Area | Result |
|------|--------|
| Tests | **52** unit + API (Vitest, Supertest, Testing Library) + **5** Playwright E2E (main flow, drag-and-drop, axe WCAG A/AA at 1280 px and 375 px, no horizontal scroll) |
| CI | GitHub Actions: `npm audit --audit-level=high`, type check, tests, E2E on Postgres service; Semgrep job; actions pinned to commit SHAs |
| Security | Semgrep 2 → 0, npm audit 4 high → 0, 5 fixes incl. a 500 that leaked source paths ([report](security-report.md)) |
| Review | AI review of the security PR: 6 findings, 5 valid, 4 fixed ([comparison](review-comparison.md)); bug hunt 5/5 |
| Accessibility | 0 axe violations; every input labelled; visible focus; works at 375 px |

## 6. Deployment & operations
- URL: frontend `[TODO]`, backend `[TODO]` (deployment needs the team's Render/Vercel/Neon accounts; `render.yaml` and the [runbook](runbook.md) are ready).
- Runbook: local run with Docker Postgres, env-var table, first deploy, rollback (Render rollback / Vercel promote / forward-only migrations), known issues.
- Drill ([postmortem](postmortem-drill.md)): DB outage → `/health` 503, 500s with request ids, automatic recovery; the drill also exposed an ignored `listen` error, now fatal.

## 7. Team contribution
| Member | Role(s) | Main features | PRs authored / reviewed |
|--------|---------|---------------|-------------------------|
| @quannguyen89s | Tech lead | `[TODO]` | `[TODO]` |
| `[TODO]` | Product / Spec owner | `[TODO]` | `[TODO]` |
| `[TODO]` | QA / Test lead | `[TODO]` | `[TODO]` |
| `[TODO]` | Security & DevOps lead | `[TODO]` | `[TODO]` |
| `[TODO]` | Reviewer | `[TODO]` | `[TODO]` |

## 8. Lessons learned & next steps
- Test the README from a clean install every time dependencies change.
- Probing the running system with hostile input found what scanners missed.
- Fix bugs one at a time in dependency order – one bug can mask another.
- Next: shared board password (or simple auth) before real use; comments (US-06); uptime monitor on `/health`.
- **EXE101 potential:** a lightweight board for student teams with a teacher view (progress of all teams in one class) is a realistic next product step.
