# Lab 04 – Notes (Testing with AI)

## Part A – Test setup
| Layer | Tool | Location | Notes |
|-------|------|----------|-------|
| API | Vitest + Supertest | `server/tests/*.test.ts` | imports `app` from `server/src/app.ts` (no `listen`); separate `prisma/test.db`, recreated per run, tables cleared before each test; files run serially |
| Client unit | Vitest + Testing Library + jsdom | `client/src/__tests__/` | |
| E2E | Playwright | `e2e/`, `playwright.config.ts` | `webServer` starts the API on a fresh `prisma/e2e.db` and the Vite dev server |

Scripts: `npm test` (both workspaces), `npm run test:e2e`.

**Issue found:** `prisma migrate reset --force` is blocked by Prisma when run by an AI agent (it asks for explicit user consent). Rather than bypass that guard, the test setup deletes its own DB file and runs `prisma migrate deploy`. Rule added to CLAUDE.md.

## Part B – Test-first feature: US-04 due dates
Git history shows the order:
1. `test: US-04 acceptance tests (failing)` – `server/tests/due-date.test.ts`, `client/src/__tests__/overdue.test.tsx`. Run result: **6 server tests failed, client test file failed** (module `dates.ts` missing).
2. `feat: US-04 due dates and overdue badge` – all green. The test files were **not** modified, except adding `dueDate: null` to the shared fixture in `TaskCard.test.tsx` (type shape only, no assertion changed).

Diff review: no special-casing of test data; `z.iso.date()` rejects `2026-02-30` (real calendar check, not just a regex on digits).

## Part C – Suite + E2E
| Suite | Tests |
|-------|-------|
| Server API (`tasks.test.ts`) | 12 |
| Server API US-04 (`due-date.test.ts`) | 6 |
| Client `TaskForm` | 3 |
| Client `TaskCard` | 3 |
| Client US-04 overdue | 5 |
| **Total unit + API** | **29** |
| E2E (`main-flow.spec.ts`): create → move to Doing → reload → delete | 1 |

The E2E test found a real accessibility bug: the form input and the filter `<select>` were both labelled "Assignee". Fixed by renaming the filter label to "Filter by assignee".

### Weak-test hunt
| Test | Why weak | Fix |
|------|----------|-----|
| `DELETE /api/tasks/:id › deletes a task` | only asserted `status 204`; a handler that returns 204 without deleting would pass | now also asserts `GET /api/tasks/:id` → 404 |

## Part D – CI
- Lab version: `.github/workflows/ci.yml` (in this folder).
- Active in this repo: `/.github/workflows/ci.yml` at the repo root, running the latest session folder (`PROJECT_DIR`).
- **GitHub follow-up (2026-12-09):** CI passed on the current remote commit. The ruleset for `main` has an empty required-status-check list, so the repository owner still needs to select and enforce the `test` check.

## Verification (local)
`npm run lint` ✅ · `npm test` → 29 passed ✅ · `npm run test:e2e` → 1 passed ✅

## Exit ticket – which test type catches it first?
| Bug | Test type |
|-----|-----------|
| `isOverdue` treats a done task as overdue | Unit |
| API accepts status "archived" | API |
| Clicking "Doing →" moves the card but it jumps back after reload | E2E |
| Empty title returns 500 instead of 400 | API |
