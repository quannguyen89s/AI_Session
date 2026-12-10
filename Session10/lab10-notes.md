# Lab 10 – Notes (Demo Day)

## M4 checklist
| Item | Status |
|------|--------|
| Final report (≤ 6 pages) | ✅ [`docs/final-report.md`](docs/final-report.md) (team table `[TODO]`) |
| Demo Day slides, 8 slides, PDF | ✅ [`docs/demo-day.pdf`](docs/demo-day.pdf) (source [`docs/demo-day.html`](docs/demo-day.html); regenerate with Playwright `page.pdf`) |
| AI Engineering Log with final reflection | ✅ [`logs/quannguyen89s.md`](logs/quannguyen89s.md) – every member adds their own |
| README: URLs, setup, roles, links to all docs | ✅ except URLs/roles `[TODO]` |
| Tag the release | `v1.0` tag created on the commit that adds this folder |
| Production URL works on a phone | ⏳ needs deployment (Session 9 Part B) |
| Backup screen recording (2 min) | ⏳ human |
| Peer evaluation | ⏳ LMS form (individual) |

## Final verification (clean `npm ci`)
`npm run lint` ✅ · `npm test` → 52 passed ✅ · `npm run test:e2e` → 5 passed (incl. drag-and-drop added after v1.0) (stable over repeated runs) ✅ · `npm run build` ✅ · `npm audit` → 0 ✅

Fixed during final verification: the main-flow E2E test clicked "Doing →" anywhere in the *To do* column; with Postgres the E2E schema keeps tasks from earlier runs, so the locator matched several buttons. The click is now scoped to the test's own card (also back-ported to Session 9).

## Demo run-sheet (12 min)
| Time | Part | Slide |
|------|------|-------|
| 0:00 | Problem & user | 1 |
| 0:45 | Solution | 2 |
| 1:30 | **Live demo on the public URL** (create → move → done → reload → filter) | 3 |
| 4:00 | Architecture | 4 |
| 4:45 | How we worked with agents | 5 |
| 5:45 | Quality: tests, CI, security, drill | 6 |
| 6:30 | Team & next steps | 7–8 |
| 7:00 | Q&A (5 min) | – |

## Q&A preparation (own code)
- *"Walk us through what happens when the user clicks Add task."* → `TaskForm.handleSubmit` validates (title required, ≤ 80) → `App.handleSubmit` → `api.createTask` (`POST /api/tasks`, `dueDate` '' → null) → `tasksRouter.post` → zod `taskInputSchema` (400 on error) → `prisma.task.create` → 201 → task prepended to state → shown in *To do*, sorted by priority.
- *"Why validate on the server too?"* → the client can be bypassed with curl; the server is the trust boundary (PRD §6).
- *"If this endpoint returned 500 in production?"* → ask for the `requestId`, `/health`, Render logs filtered by `"level":50` and that id; see runbook "Known issues".
