# AI Engineering Log – quannguyen89s (Team Board)

> Draft entries written with Claude Code. Edit them in your own words – the log must reflect what *you* checked.

### 2026-12-08 – US-02 Board columns & move tasks
- **Goal:** three columns with counts and buttons to move a task between them, persisted on the server.
- **Key prompt(s):** "Implement US-02 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, new files, data model changes, how you will verify each acceptance criterion. Keep the change as small as possible." (plan mode)
- **What the agent did:** added `PATCH /api/tasks/:id/status` with a zod enum, `TaskCard.tsx`, a 3-column board in `App.tsx`.
- **What I checked:** `npm run lint`, `npm run build`; curl for 200 / 400 ("archived") / 404; clicked "Done →" in the browser and reloaded.
- **What was wrong / what I changed:** starting the server from a clean `npm install` crashed with "@prisma/client did not initialize yet" – the Prisma client is never generated because the schema lives in `server/prisma` while `@prisma/client` is hoisted to the root. Fixed with `"postinstall": "prisma generate"` in `server/package.json` (also back-ported to Session 2). Rejected drag-and-drop from the plan (out of scope).
- **What I learned:** a README is only correct if it works from a clean install – "works on my machine" hid this bug in Session 2.

### 2026-12-08 – US-03 Filter and search
- **Goal:** filter by assignee and case-insensitive title search.
- **Key prompt(s):** same plan-mode prompt for US-03.
- **What the agent did:** client-side filtering in `App.tsx` (assignee `<select>` built from existing assignees + search input).
- **What I checked:** with tasks for Lan and Minh, filter "Lan" shows only Lan's tasks; "prd" matches "Write PRD"; a non-matching search shows "No tasks" in each column.
- **What was wrong / what I changed:** the first idea was a server query (`GET /api/tasks?assignee=`). For ≤ 100 tasks per team this is unnecessary – filtering on the client is simpler and instant. Kept it client-side.
- **What I learned:** "smallest change" often means *not* touching the server.

### 2026-12-08 – Session 4: test setup + US-04 test-first
- **Goal:** Vitest/Supertest/Testing Library/Playwright + CI, then US-04 (due date, overdue badge) built test-first.
- **Key prompt(s):** "Implement US-04 so that the tests in server/tests/due-date.test.ts and client/src/__tests__/overdue.test.tsx pass. You must NOT modify the test files."
- **What the agent did:** `dueDate String?` column + migration, `z.iso.date()` validation, `dates.ts` (`isOverdue`), date input in the form, "Overdue" badge.
- **What I checked:** commit `test: US-04 acceptance tests (failing)` is before `feat: US-04 ...`; 6 failing tests turned green; diff has no special-casing of test data (`2026-10-01` appears only in tests).
- **What was wrong / what I changed:** (1) the first test setup used `prisma migrate reset`, which Prisma refuses to run from an AI agent without explicit user consent – replaced with "delete test.db + `prisma migrate deploy`" (no destructive command needed). (2) The E2E test found two inputs labelled "Assignee" (form + filter) → renamed the filter label. (3) Weak test: "deletes a task" only checked the 204 status – now also checks that GET returns 404.
- **What I learned:** E2E tests with label locators double as an accessibility check.

### 2026-12-08 – Session 5: automations + US-05 priority
- **Goal:** build `/test-and-fix` and a read-only `code-reviewer` subagent, then build US-05 with them.
- **Key prompt(s):** `/test-and-fix` after implementing US-05; "Use the code-reviewer subagent on my branch."
- **What the agent did:** `priority` column (default "medium") + zod enum, priority select in the form, badge on the card, `sortByPriority` (high → medium → low, newest first).
- **What I checked:** failing tests committed first (3 server tests + 1 client file red), then green; lint; E2E still green.
- **What was wrong / what I changed:** two client test fixtures were missing the new `priority` field (type error only). Following the `/test-and-fix` rules (never edit tests), this was not "fixed" automatically – the fixture change (`priority: 'medium'`) was made deliberately as a type-shape update, with no assertion changed. Review finding kept as LOW: `e.target.value as TaskPriority` cast in the form (safe because the `<select>` only offers valid values; the server validates anyway).
- **What I learned:** the "never edit tests" rule needs a human escape hatch for pure fixture-shape changes.

### 2026-12-08 – Session 6: UI, design tokens, accessibility
- **Goal:** consistent UI with a mini design system, responsive at 375 px, accessible.
- **Key prompt(s):** "Audit client/src for accessibility issues (labels, roles, contrast, keyboard). List them, then fix the top 5." + "Create client/src/styles/tokens.css and use only those tokens."
- **What the agent did:** `tokens.css` (primary, accent, greys, 2 heading sizes + body, spacing scale), rewrote `styles.css` on tokens, sidebar layout ≥ 1024 px, `<main>`/`<aside>`/`role="search"` landmarks, overdue count in the header, axe-core E2E check.
- **What I checked:** axe WCAG A/AA → 0 violations at 1280 px and 375 px; no horizontal scroll at 375 px; Tab order form → filters → cards; screenshots in `docs/screenshots/`.
- **What was wrong / what I changed:** no app generator was used (needs a personal v0/Bolt/Lovable account) – the UI was iterated directly in our codebase, which avoided the "replace mock data" integration step entirely.
- **What I learned:** an automated axe check in E2E turns accessibility from a one-time audit into a regression test.

### 2026-12-08 – Session 7: security scan and fixes
- **Goal:** scan (Semgrep, npm audit, AI review), triage, fix ≥ 3 issues at the root cause.
- **Key prompt(s):** the lab's security-review prompt; then "Fix this issue: <finding>. Make the smallest change that removes the root cause. Add or update a test that would have caught it."
- **What the agent did:** generic error handler, strict `parseId`, CORS allow-list, SHA-pinned actions, `overrides` for 2 vulnerable transitive deps; 10 regression tests.
- **What I checked:** each regression test failed before and passed after; Semgrep 0, npm audit 0; curl probes.
- **What was wrong / what I changed:** neither Semgrep nor npm audit reported the worst issue – it was found by probing the API with a 20-digit id, which returned Prisma's error **with our file path and source lines**. Rejected a `NODE_ENV`-based fix (fails open if the variable is missing) and `npm audit fix --force` (Prisma 7 breaking upgrade).
- **What I learned:** scanners find patterns; probing the running API with hostile input found the real leak.

### 2026-12-08 – Session 8: AI review + bug hunt
- **Goal:** AI review of the security PR; find the 5 seeded bugs with reproduce → isolate → hypothesise → fix → test.
- **Key prompt(s):** "Bug: <symptom>. Steps to reproduce: <steps>. First write a failing test that reproduces this. Do not fix anything yet."
- **What the agent did:** 5 reproduction tests (all red), then root-cause fixes; AI review with 6 findings, 4 fixed.
- **What I checked:** red → green per bug; the original tests passed with all bugs present.
- **What was wrong / what I changed:** first hypothesis for bug #3 (only `Boolean("false")`) did not explain *zero* results – bug #1 (pagination) was hiding it. One AI review finding (regex allows ids > MAX_ID) was wrong because it ignored the next line.
- **What I learned:** fix bugs one at a time, in dependency order, or one bug masks another.

### 2026-12-08 – Session 9: production readiness + incident drill
- **Goal:** PostgreSQL, env validation, `/health`, JSON logs, CORS, deploy config; rehearse an incident.
- **Key prompt(s):** "Switch Prisma from SQLite to PostgreSQL using DATABASE_URL from the environment … Do not print or commit the connection string."; the lab's log-analysis prompt during the drill.
- **What the agent did:** Postgres baseline migration, `docker-compose.yml`, `config.ts` (zod env, fail fast), pino-http request logs with request ids, `/health`, `VITE_API_URL`, `render.yaml`, CI Postgres service.
- **What I checked:** 52 tests + E2E against Postgres; empty/SQLite `DATABASE_URL` → exit 1 with a clear message; one JSON line per request; drill: DB stop → 503/500 → DB start → recovered.
- **What was wrong / what I changed:** (1) Prisma auto-loads `server/.env`, so "unset DATABASE_URL" did not test fail-fast – used an empty value instead. (2) The drill exposed that Express 5 hands `EADDRINUSE` to the `listen` callback; we ignored it and logged "listening" for a server that never started. Fixed. (3) Deploying to Render/Vercel needs the team's accounts – not done yet.
- **What I learned:** a drill tests the observability, not only the app – an empty log was the clue.

---

## Final reflection (Session 10)
1. **How my way of working changed.** In Session 1 I gave one prompt and accepted what came back. By Session 9 every change started from a written spec or a failing test, ran in plan mode, and ended with me reading the diff and checking each acceptance criterion. CLAUDE.md became the place where each lesson turns into a rule the agent follows next time.
2. **Time saved / time lost.** Saved: the scaffold (Session 2) and the test setup (Session 4) – hours of boilerplate in minutes. Lost: the Prisma client not being generated on a clean install (Session 3) and debugging an incident drill whose numbers came from the wrong process (Session 9) – both from trusting "it ran on my machine".
3. **What I can explain line by line.** The API routes, validation, error handler, config/health/logging and the client data flow (`api.ts` → `App.tsx` → `TaskCard`). Less confident: the internals of Prisma's connection handling during a DB outage – I verified the behaviour (it reconnects) but did not read how.
4. **My rules for coding agents from now on.**
   - Spec or failing test first; the agent never edits tests to make them pass.
   - Plan mode for anything touching more than one file; default mode for installs, migrations, secrets and deploys.
   - I read every changed line and verify AI review comments against the surrounding code.
   - Probe the running system with bad input – scanners and reviews miss what only runtime shows.
   - Never bypass a safety guard (like Prisma's `migrate reset` consent) to get unblocked – redesign instead.
