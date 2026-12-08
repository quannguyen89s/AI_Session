# Lab 02 – Notes (Context Is Everything)

## Part A – Agent as interviewer → PRD v1
Prompt used: the interview prompt from the lab (one question at a time, max 10).

> Note: this lab was completed by Claude Code alone, so the interview answers below are **proposed decisions** based on `docs/problem-statement.md` and Session 1. The team should review and change them.

Interview questions and the decisions taken:

| # | Question (agent) | Our answer / decision |
|---|------------------|-----------------------|
| 1 | Who exactly uses the board, and how many people per board? | One student project team, 4–5 people, one board per team. |
| 2 | What do they use today and why does it fail? | Group chat; tasks get buried, no overview of who does what. |
| 3 | Do users need accounts? | **No** for v1 – whoever has the URL is a member. Login is out of scope. |
| 4 | What information does a task need? | Title, description, assignee, status. Due date and priority come later (US-04, US-05). |
| 5 | Which statuses? | Exactly three: To do / Doing / Done (same as Session 1). |
| 6 | Is drag-and-drop required? | No – buttons are enough (accessible, easier to test). Drag-and-drop is *Could*. |
| 7 | Notifications/reminders? | **Cut** (Won't). An "Overdue" badge is enough. |
| 8 | Multiple boards / teams? | **Cut** (Won't). |
| 9 | Do you need comments or attachments? | Comments = *Should* (US-06, likely not built); attachments = Won't. |
| 10 | What is the single most important flow for Demo Day? | Create a task → move it To do → Doing → Done. |

Scope cuts we made against the agent's proposals: notifications, real-time sync, multiple boards, attachments, user accounts.

Human pass: 5 **Must** stories (US-01…US-05), each with ≥ 2 Given/When/Then criteria; explicit Out-of-scope list (PRD §7).

## Part B – CLAUDE.md
Written from `Templates/CLAUDE_template.md`, edited to match what is true **now** (no test commands yet, port 3001, `npm run lint` = type check). 45 lines.

## Part C – Scaffold + US-01
- Libraries deliberately **not** added: `dotenv` (Node's `--env-file` is enough), `axios` (native `fetch`), a `services/` layer (one entity, one router is enough for now).
- Result: npm workspaces `client/` + `server/`, Prisma SQLite model `Task`, full CRUD REST API, React page that lists, creates, edits and deletes tasks, zod validation → `400 { error }`.

### Manual CRUD test (`npm run dev`)
| Action | Result |
|--------|--------|
| POST empty title | 400 `{"error":"Title is required"}` ✅ |
| POST "Write PRD draft" / Lan | 201, task returned with `status: "todo"` ✅ |
| PUT /api/tasks/1 new title | 200, new title ✅ |
| GET /api/tasks | 200, list contains task ✅ |
| DELETE /api/tasks/1 | 204 ✅, then GET → 404 ✅ |
| GET /api/tasks/abc | 400 "Invalid task id" ✅ |
| Malformed JSON body | 400 ✅ (message is the raw parser message – noted for Session 7) |

`npm run lint` and `npm run build` pass.

## Still to do by humans (cannot be done by the agent)
- Test the README on a teammate's machine word for word.
- Push branch `feat/scaffold`, open the PR, have another member review and merge.

## Exit ticket – acceptance criterion I own
"Given I submit a title of 81+ characters, when I submit, then I see 'Title must be at most 80 characters' and nothing is saved."
