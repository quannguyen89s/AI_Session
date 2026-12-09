# Lab 10 – Notes (Demo Day)

## M4 checklist
| Item | Status |
|------|--------|
| Final report (≤ 6 pages) | [`docs/final-report.md`](docs/final-report.md). Team roles and PR links require confirmation. |
| Demo Day slides, 8 slides, PDF | ✅ [`docs/demo-day.pdf`](docs/demo-day.pdf) (source [`docs/demo-day.html`](docs/demo-day.html); regenerate with Playwright `page.pdf`) |
| AI Engineering Log with final reflection | [`logs/quannguyen89s.md`](logs/quannguyen89s.md). Other members submit their own logs. |
| README: URLs, setup, roles, links to all docs | Setup and document links are ready. Production URLs and remaining team roles are pending. |
| Tag the release | GitHub has `v1.0` on `3811b43`. Submit a release that includes the collaboration update after review and deployment. |
| Production URL works on a phone | Pending deployment and a phone check. The 375 px browser test passes locally. |
| Backup screen recording (2 min) | [`docs/demo-backup.mp4`](docs/demo-backup.mp4), recorded from the local app with sample data |
| Peer evaluation | ⏳ LMS form (individual) |

## Final verification

The collaboration update passed a clean `npm ci`, type checks, production builds, 57 unit and API tests, and 5 Playwright tests with its bundled Chromium. Both migrations applied on local PostgreSQL 17, and Prisma reported no schema differences. The health endpoint returned 200 with `ok/ok`. `npm audit --audit-level=high` found zero vulnerabilities. Semgrep's `p/default` scan found zero findings across 69 targets, including the new route files.

The automated GitHub import tests use simulated upstream responses for repeatability. A separate run in Chromium used [a real public issue](https://github.com/react/react/issues/24502), filled the draft through the actual API, then saved and deleted the task in PostgreSQL. See the [preview screenshot](docs/screenshots/github-issue-preview.png). The GitHub workflow for [the prior commit](https://github.com/quannguyen89s/AI_Session/actions/runs/48066778274) passed.

## Deliverables by lab

| Lab | In the repository | Evidence still due |
|-----|-------------------|--------------------|
| 1 | [Both prompt builds, comparison and problem statement](../Session1/README.md) | Confirm the full roster, instructor access and LMS submission. |
| 2 | [PRD, agent context and Task CRUD scaffold](../Session2/README.md) | Supply the merged scaffold PR. |
| 3 | [Board columns, task moves, search, filtering and first log](../Session3/lab03-notes.md). The [PR template](../.github/pull_request_template.md) is also at the repository level. | Supply two merged feature PRs with teammate comments and a log per member. |
| 4 | [Unit, API and browser tests, CI and test-first due dates](../Session4/lab04-notes.md) | The prior CI run passed. The ruleset's required-check list is empty, so configure and verify the required checks. |
| 5 | [Priority, command, subagent definition and Playwright MCP](../Session5/lab05-notes.md) | Provide evidence of use in Claude Code by another member and link the feature PR. |
| 6 | [MVP UI, design tokens and accessibility evidence](../Session6/lab06-notes.md). Lighthouse Accessibility scored 100/100 on desktop and mobile. | Supply the generator comparison, reviewed UI PR, role rotation and `mvp-feedback` issues from the demo. |
| 7 | [Security report, regression coverage and CI scan](../Session7/lab07-notes.md) | Link reviewed security PRs and add each member's lab observations. |
| 8 | [Review comparison draft and bug-hunt notes](../Session8/lab08-notes.md) | Link the paired team's human and AI review, record the measured comparison and show follow-up commits. |
| 9 | [Health check, structured logs, runbook, postmortem and rehearsal deck](../Session9/lab09-notes.md) | Deploy the frontend and backend, record their URLs and capture structured logs in the deployed log viewer. |
| 10 | Final report, slide PDF, video, one final reflection and the collaboration update | Verify production on a phone, confirm the release commit, add team contribution evidence and submit individual logs and peer evaluations. |

GitHub lists zero PRs, issues and deployments. Branch rules protect `main` and specify one approving review, with an empty required-status-check list.

Local follow-up on 2026-12-09: the Session 1 static server served the board and script, and the structured app built successfully. The Session 2 through 9 application builds passed. The unit and API suites passed for Sessions 4 (29), 5 (35), 7 (45), 8 (46) and 9 (52). The Session 9 browser suite passed all four tests on PostgreSQL 17. Playwright MCP opened the Session 5 board and returned its sample priority task.

## Demo run-sheet (12 min)
| Time | Part | Slide |
|------|------|-------|
| 0:00 | Problem & user | 1 |
| 0:45 | Solution | 2 |
| 1:30 | **Live demo on the public URL** (sign in, create a task, move it, comment, reload and preview an issue) | 3 |
| 4:00 | Architecture | 4 |
| 4:45 | How we worked with agents | 5 |
| 5:45 | Quality: tests, CI, security, drill | 6 |
| 6:30 | Team & next steps | 7–8 |
| 7:00 | Q&A (5 min) | – |

## Q&A preparation (own code)
- *"Walk us through what happens when the user clicks Add task."* → `TaskForm.handleSubmit` validates (title required, ≤ 80) → `App.handleSubmit` → `api.createTask` (`POST /api/tasks`, `dueDate` '' → null) → `tasksRouter.post` → zod `taskInputSchema` (400 on error) → `prisma.task.create` → 201 → task prepended to state → shown in *To do*, sorted by priority.
- *"Why validate on the server too?"* → the client can be bypassed with curl; the server is the trust boundary (PRD §6).
- *"If this endpoint returned 500 in production?"* → ask for the `requestId`, `/health`, Render logs filtered by `"level":50` and that id; see runbook "Known issues".
