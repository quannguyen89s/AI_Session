# Lab 06 – Notes (Rapid UI + MVP Checkpoint)

## Part A – Two UI options
> The app-generator step (v0 / Bolt / Lovable) needs a team member's personal account, so it was **not run** here. The two options below were compared directly as layouts of our real app. If the team wants the generator comparison for grading, run the design prompt below and add the screenshots.

Design prompt (ready to paste):
```
Design the "Board" screen for Team Board, a web app for university project teams of 4–5 students.
Users need to: add a task, move a task between To do / Doing / Done, find their own tasks.
Data shown: title, assignee, priority, due date, overdue badge. Sample data: "Viết PRD v1" – Lan – High – 01/12/2026,
"Cài đặt CI" – Minh – Medium, "Thiết kế tokens" – Huy – Low.
Style: clean, friendly, mobile-first, lots of white space, one accent colour.
Use React + TypeScript + Tailwind. Components only, no backend, mock data in a separate file.
```

| | Option 1 – stacked (Sessions 2–5) | Option 2 – sidebar + board (chosen) |
|---|---|---|
| Layout | form → filters → 3 columns, top to bottom | form + filters in a sticky left sidebar, board on the right (≥ 1024 px); stacked on phones |
| Main flow (create → move) | must scroll down after creating to see the card | form and new card visible at the same time |
| Phone (375 px) | identical | identical (one column) |

Decision criterion (PRD main flow "create a task → move it to Done"): option 2 keeps the form and the board in view together on laptops, which is where students plan their sprint.

## Part B – Integration + design system
- No generated code was integrated (see above), so no mock data had to be replaced and the server was not touched.
- Tailwind **not** added: the project uses plain CSS (CLAUDE.md), and one stylesheet on tokens is enough.
- Design system: [`client/src/styles/tokens.css`](client/src/styles/tokens.css) – 1 primary, 1 accent, danger, neutral greys, priority badge pairs, `--font-size-h1/h2/body/small`, spacing scale `--space-1…6`. `styles.css` uses only tokens. Rule added to CLAUDE.md.
- Lab 04 E2E test still passes with the new UI (no locator changes needed – it uses roles/labels).

## Part C – Responsive + accessibility checklist
| Check | How | Result |
|-------|-----|--------|
| Works at 375 px wide | Playwright 375×667 + screenshot [`board-phone-375.png`](docs/screenshots/board-phone-375.png); no horizontal scroll test | ✅ |
| All buttons/inputs reachable with Tab, visible focus | keyboard walk-through; `:focus-visible` 3 px accent outline on buttons, inputs, selects | ✅ |
| Every input has a label | axe `label` rule + E2E uses `getByLabel` | ✅ |
| Text contrast | axe `color-contrast` (WCAG AA) at both sizes → 0 violations | ✅ |
| Images have alt text | the app has no images | n/a |
| Landmarks | `header`, `aside` (form & filters), `role="search"`, `main` (board), labelled column `section`s | ✅ |

Automated: `e2e/accessibility.spec.ts` (axe-core, tags `wcag2a`, `wcag2aa`) – runs in CI.

Lighthouse Accessibility follow-up (2026-12-09): **100/100** on desktop (1350 × 940) and mobile (375 × 667). Lighthouse 13.7.0 audited this Session 6 production build against the real local API and a temporary SQLite database with an overdue sample task.

## MVP checkpoint – demo script (3 min)
1. **User & problem:** "Student project teams lose tasks in group chat; Team Board shows who does what in one screen."
2. **Main flow live:** add "Viết báo cáo tuần" for Lan, High, due tomorrow → it appears at the top of *To do* → move to *Doing* → *Done* → reload, still there → filter "Lan".
3. **Next:** security hardening (Session 7) and deployment (Session 9).

## Needs a human
- Present the demo; collect feedback; the Product owner creates GitHub issues labelled `mvp-feedback`, e.g.
  `gh issue create --label mvp-feedback --title "..." --body "..."`.
- Record rotated roles in `README.md`.

## Verification
`npm run lint` ✅ · `npm test` → 35 passed ✅ · `npm run test:e2e` → 4 passed (main flow, axe desktop, axe 375 px, no horizontal scroll) ✅

## Exit ticket
Better (app generator): produces several visual directions in a minute, without touching the codebase. Worse: it only knows mock data and its own stack (Tailwind), so integrating it costs more than iterating with the coding agent inside the real app.
