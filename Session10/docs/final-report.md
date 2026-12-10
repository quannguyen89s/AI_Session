# Final Report – Team Board

## 1. Problem & users
University project teams of 4–5 students agree on tasks in group chat (Zalo/Messenger), where tasks get buried: nobody sees at a glance who does what, what is blocked or what is due. Jira/Trello feel too heavy for a 10-week course project. Evidence: in Session 1 our own team lost track of the owner of "Write PRD draft" within two days, under ~80 chat messages ([problem statement](problem-statement.md)).

## 2. Solution
Team Board is a shared board for signed-in users. Cards move from *To do* through *Doing* to *Done*. The [PRD](PRD.md) records eight Must stories.

| Story | Feature |
|-------|---------|
| US-01 | create, view, edit, delete tasks (title ≤ 80, description, assignee) with inline validation |
| US-02 | three columns with counts; move tasks with ← / → buttons; persisted on the server |
| US-03 | filter by assignee, case-insensitive title search |
| US-04 | due dates (`YYYY-MM-DD`, real-calendar validation) and an "Overdue" badge (+ overdue count in the header) |
| US-05 | priority low/medium/high (default medium); columns ordered high → low, newest first |
| US-06 | task comments with create, read, edit and delete |
| US-07 | signup, sign-in, sign-out, owner-only task mutations and author-only comment mutations |
| US-08 | preview a public GitHub issue as an editable task draft |

![Board](screenshots/board-desktop.png)

Sign in and add “Viết báo cáo tuần” for Lan with High priority and tomorrow's due date. Move it to *Doing*, post a comment, reload and filter for Lan. Use a second account to demonstrate the task ownership rule, then preview a public GitHub issue.

[GitHub issue preview from the live API](screenshots/github-issue-preview.png)

## 3. Architecture
```
Browser ── React 19 + Vite SPA (Vercel) ── fetch /api (VITE_API_URL) ──► Express 5 API (Render)
                                                               ┌─────────┴───────────┐
                                                               ▼                     ▼
                                                    PostgreSQL via Prisma 6    GitHub Issues API
                                                    tasks, comments, users    public issue previews
                                                    and sessions
```
Key decisions:
- **npm workspaces.** One install covers `client` and `server`.
- **Accounts and ownership.** Passwords use salted scrypt. The server stores digests of 12-hour session tokens and checks ownership in the database mutation. Each deployment has one board shared across its registered accounts.
- **Client-side filtering/sorting** (US-03, US-05) – < 100 tasks per board; no extra API surface.
- **`dueDate` as a `YYYY-MM-DD` string** – avoids time-zone shifts of `DateTime`.
- **Atomic task and comment writes.** The owner or author check runs in the same database statement as the write. The migration preserves legacy tasks with no owner.
- **Fail-fast config** (`config.ts`) and **generic errors + request id** to clients; details only in server logs.

## 4. AI-native workflow
- **CLAUDE.md** grew from 45 lines (Session 2) with one rule per lesson: test-first, never edit tests to pass, never `prisma migrate reset`, verify AI findings in context, security rules, operations rules.
- **Plan mode.** The [US-02 notes](../../Session3/docs/notes/us-02.md) capture the board-column plan and verification steps for a fresh agent session.
- **Test-first evidence.** US-04, US-05 and the Lab 08 bug-hunt have separate test and implementation commits. The collaboration update adds acceptance coverage for sign-in, authorization, comments and import.
- **Automations**: `/test-and-fix` command, read-only `code-reviewer` subagent, Playwright MCP ([automations](automations.md)).
- **What the agent got wrong / what we caught:** README setup broken on a clean install (Prisma client not generated); duplicate "Assignee" labels (caught by E2E); test fixtures missing new fields; a regex-only review comment that ignored the next line; Express 5 swallowing `listen` errors (caught by the incident drill). Prisma itself blocked the agent from running `migrate reset` – we redesigned the test setup instead of bypassing the guard.

## 5. Quality
| Area | Result |
|------|--------|
| Tests | **57** unit and API tests (Vitest, Supertest, Testing Library) and **5** Playwright E2E tests (including drag-and-drop), including axe at 1280 px and 375 px |
| CI | GitHub Actions: `npm audit --audit-level=high`, type check, tests, E2E on Postgres service; Semgrep job; actions pinned to commit SHAs |
| Security | Lab 07 recorded five fixes. The final update adds coverage for session revocation and permissions. Local Semgrep and npm audit scans reported zero findings. See the [security report](security-report.md). |
| Review | AI review of the Lab 07 security diff recorded 6 findings, with 5 valid and 4 fixed in Lab 08. The paired-team review is still pending. The bug-hunt notes record five fixes. See the [comparison](review-comparison.md). |
| Accessibility | 0 axe violations; every input labelled; visible focus; works at 375 px |

## 6. Deployment & operations
- URL: frontend `[TODO]`, backend `[TODO]` (deployment needs the team's Render/Vercel/Neon accounts; `render.yaml` and the [runbook](runbook.md) are ready).
- Runbook: local run with Docker Postgres, env-var table, first deploy, rollback (Render rollback / Vercel promote / forward-only migrations), known issues.
- Drill ([postmortem](postmortem-drill.md)): DB outage → `/health` 503, 500s with request ids, automatic recovery; the drill also exposed an ignored `listen` error, now fatal.

## 7. Team contribution
| Member | Role(s) | Main features | PRs authored / reviewed |
|--------|---------|---------------|-------------------------|
| @quannguyen89s | Tech lead (Sessions 1–5) | Repo history attributes the PRD/scaffold, board features and PostgreSQL release work to this handle | Commits `3206d12`, `b35b42d` and `316ed91`. Team PR/review evidence pending. |
| `[TODO]` | Product / Spec owner | `[TODO]` | `[TODO]` |
| `[TODO]` | QA / Test lead | `[TODO]` | `[TODO]` |
| `[TODO]` | Security & DevOps lead | `[TODO]` | `[TODO]` |
| `[TODO]` | Reviewer | `[TODO]` | `[TODO]` |

## 8. Lessons learned & next steps
- Test the README from a clean install every time dependencies change.
- Probing the running system with hostile input found what scanners missed.
- Fix bugs one at a time in dependency order – one bug can mask another.
- Next: invite-only membership and uptime monitoring for `/health`.
- **EXE101 potential:** a lightweight board for student teams with a teacher view (progress of all teams in one class) is a realistic next product step.
