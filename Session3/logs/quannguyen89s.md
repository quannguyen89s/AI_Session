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
