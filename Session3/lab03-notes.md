# Lab 03 – Notes (Plan → Build → Verify)

Stories implemented: **US-02** (board columns & move) and **US-03** (filter & search). Progress file: [`docs/notes/us-02.md`](docs/notes/us-02.md). Log: [`logs/quannguyen89s.md`](logs/quannguyen89s.md).

## Autonomy level used
| Step | Mode | Why |
|------|------|-----|
| Plan for US-02 / US-03 | Plan mode | touches server + client, several files |
| Implementation | Default (ask before edits) | small steps, read every diff |
| `npm install` / migrations | Default – read every command | changes dependencies |

## PR 1 draft – `feat/us-02-board-columns`
**What & why:** Implements US-02. Tasks are shown in To do / Doing / Done columns with counts; ← / → buttons move a task; status is stored on the server via `PATCH /api/tasks/:id/status`.

**How it was built:** Claude Code, plan mode: yes. Plan in `docs/notes/us-02.md`.

**Acceptance criteria – verified by hand**
| Criterion | Result |
|-----------|--------|
| Tasks shown in matching column with a count per column | ✅ (browser snapshot: "Doing 1" containing "Write PRD") |
| Click "Done →" → task moves and stays after reload | ✅ |
| `PATCH …/status` with "archived" → 400, task unchanged | ✅ `{"error":"Status must be one of: todo, doing, done"}` |
| Extra: unknown id → 404 | ✅ |

**Also fixed:** `postinstall: prisma generate` (server crashed after a clean install).

## PR 2 draft – `feat/us-03-filter-search`
**What & why:** Implements US-03. Assignee dropdown + title search, filtering on the client.

| Criterion | Result |
|-----------|--------|
| Filter "Lan" → only Lan's tasks in all columns | ✅ |
| Search "prd" → only "Write PRD" (case-insensitive) | ✅ |
| No match → each column shows "No tasks" | ✅ |

## Diff-reading checklist (both changes)
- [x] Code does what the story says and nothing more (drag-and-drop rejected)
- [x] No debug `console.log`s or commented-out code
- [x] Empty/invalid input handled (400 for bad status/id, 404 for unknown id)
- [x] Nothing hard-coded that should be config
- [x] I can explain every line

## Review (needs a human teammate)
The lab requires another member to review each PR with ≥ 2 comments (one question, one suggestion). Suggested comments for the reviewer to start from:
1. *Question:* "Why `updateMany` + `findUnique` in the PATCH route instead of `update`?" → `update` throws on a missing id, which would become a 500; `updateMany` lets us return 404 cleanly.
2. *Suggestion:* "Show an error toast instead of a page-level error when a move fails."

## New CLAUDE.md rules learned today
- One user story per branch/PR, using the PR template.
- Verify every acceptance criterion before saying "done".
- Test the README from a clean `npm install` after dependency/script changes.

## Exit ticket
Rejected line: `GET /api/tasks?assignee=...&q=...` (server-side filtering proposed for US-03). Reason: with < 100 tasks per board, client-side filtering is simpler, instant, and needs no new API surface or tests.
