# AI_Session – Course 4: The Modern AI Software Developer

One folder per session. Each `SessionN/` is a self-contained snapshot of the team project **Team Board** after that session's lab, plus the lab's notes and deliverables.

| Folder | Lab | Highlights |
|--------|-----|-----------|
| [`Session1`](Session1) | From Prompt to Running App | vague vs. structured prompt apps, M0 problem statement |
| [`Session2`](Session2) | Specs & Agent Context | PRD, CLAUDE.md, full-stack scaffold (React + Express + Prisma), Task CRUD |
| [`Session3`](Session3) | Plan → Build → Verify | US-02 board columns, US-03 filter/search, PR template, AI log |
| [`Session4`](Session4) | Testing with AI | Vitest, Supertest, Testing Library, Playwright, US-04 test-first, CI |
| [`Session5`](Session5) | Extending Your Agent | `/test-and-fix`, `code-reviewer` subagent, Playwright MCP, US-05 |
| [`Session6`](Session6) | Rapid UI + MVP | design tokens, responsive layout, axe accessibility E2E |
| [`Session7`](Session7) | Secure AI Code | Semgrep + npm audit, 5 fixes with regression tests, security report |
| [`Session8`](Session8) | Code Review & Debugging | bug hunt 5/5, AI review comparison |
| [`Session9`](Session9) | Ship It: Deploy & Operate | PostgreSQL, env validation, `/health`, JSON logs, runbook, drill postmortem |
| [`Session10`](Session10) | Demo Day | latest app with accounts, task comments and GitHub issue import; final report, slides and demo recording |

Each folder has its own `README.md` (setup & run) and `labNN-notes.md` (what was done, verification, what still needs a human).

CI (`.github/workflows/ci.yml`) runs on the latest folder (`PROJECT_DIR`).

The [Session 10 submission checklist](Session10/lab10-notes.md) records repository evidence and the remaining course deliverables. The existing `v1.0` tag points to the earlier Demo Day commit.
