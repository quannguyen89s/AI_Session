# PRD – Team Board (v1)

> Written for humans and coding agents. Update it whenever scope changes.

## 1. Goal
Team Board helps a university project team of 4–5 students see **who is doing what** in one screen, by
tracking tasks through *To do → Doing → Done* instead of losing them in group chat.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Team member | anyone who opens the team's board URL (no login in v1) | create, view, edit, move and delete tasks |

All members have the same rights. Authentication is explicitly out of scope for v1 (see §7).

## 3. User stories & acceptance criteria

### US-01 (Must) – Manage tasks (CRUD)
**As a** team member, **I want** to create, view, edit and delete tasks, **so that** the team's work is written down in one place.

- **Given** the board is open, **when** I submit the form with an empty title, **then** I see "Title is required" and no request is sent.
- **Given** the board is open, **when** I submit a title of 81+ characters, **then** I see "Title must be at most 80 characters" and nothing is saved.
- **Given** I submit a valid title "Write PRD draft" with assignee "Lan", **when** the request succeeds, **then** the task appears in the list with status "To do", and is still there after a page reload.
- **Given** a task exists, **when** I click Edit, change the title and save, **then** the list shows the new title and the API returns the new title for `GET /api/tasks/:id`.
- **Given** a task exists, **when** I click Delete and confirm, **then** it disappears from the list and `GET /api/tasks/:id` returns 404.
- **Given** any API request with an invalid body, **when** it is sent, **then** the API returns 400 with `{ "error": "<message>" }`.

### US-02 (Must) – Board columns & move tasks
**As a** team member, **I want** to see tasks in three columns and move them between columns, **so that** everyone sees progress at a glance.

- **Given** tasks with statuses todo/doing/done, **when** I open the board, **then** each task is shown in the matching column *To do*, *Doing* or *Done* with a task count per column.
- **Given** a task in *To do*, **when** I click "Doing →", **then** it moves to *Doing* and stays there after reload.
- **Given** a request `PATCH /api/tasks/:id/status` with status "archived", **when** it is sent, **then** the API returns 400 and the task is unchanged.

### US-03 (Must) – Filter and search
**As a** team member, **I want** to filter the board by assignee and search by title, **so that** I can find my own tasks quickly.

- **Given** tasks assigned to Lan and Minh, **when** I pick "Lan" in the assignee filter, **then** only Lan's tasks are shown in all columns.
- **Given** tasks "Write PRD" and "Fix login bug", **when** I type "prd" in the search box, **then** only "Write PRD" is shown (case-insensitive).
- **Given** a filter matches nothing, **when** the board renders, **then** each column shows "No tasks".

### US-04 (Must) – Due dates & overdue indicator
**As a** team member, **I want** to set a due date and see overdue tasks highlighted, **so that** deadlines are not missed.

- **Given** I create a task with due date 2026-10-01, **when** it is saved, **then** the API returns `dueDate: "2026-10-01"`.
- **Given** a due date that is not a valid `YYYY-MM-DD` date, **when** I submit, **then** the API returns 400 with an error mentioning "dueDate".
- **Given** a task that is not done and whose due date is before today, **when** the board renders, **then** the card shows an "Overdue" badge. Done tasks are never overdue.

### US-05 (Must) – Priority
**As a** team member, **I want** to set a priority (low / medium / high) and see high-priority tasks first, **so that** we work on what matters most.

- **Given** I create a task without a priority, **when** it is saved, **then** its priority is "medium".
- **Given** a column with low, high and medium tasks, **when** the board renders, **then** they are ordered high → medium → low, newest first within the same priority.
- **Given** a priority value "urgent", **when** it is sent to the API, **then** the API returns 400.

### US-06 (Should) – Task comments
Team members can leave short comments on a task. *(Not planned before Demo Day.)*

### Could / Won't
- **Could:** drag-and-drop between columns (done after v1.0, native HTML5, buttons kept for keyboard users); dark mode.
- **Won't (this course):** see §7.

## 4. Data model (first version)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| Task | id (int), title (1–80), description (≤ 500), assignee (≤ 40, optional), status (todo/doing/done), createdAt, updatedAt | none in v1 |

Fields added by later stories: `dueDate` (US-04), `priority` (US-05).

## 5. Main screens / flow
1. **Board** (single page): header → "New task" form → filter bar → three columns of task cards.
2. Edit happens inline in the form (the form switches to "Edit task" mode).

## 6. Non-functional requirements
- The board shows 50 tasks in < 1 s on localhost.
- All input is validated on the server (zod), not only in the browser.
- Works on a 375 px wide phone screen; every input has a label; usable with the keyboard only.
- API errors never expose stack traces to the client.

## 7. Out of scope
User accounts / login, multiple boards or teams, notifications (email/push), file attachments,
real-time collaboration (websockets), mobile apps, paid APIs.

## 8. Constraints
- Stack: React + Vite + TypeScript, Node.js + Express + TypeScript, Prisma + PostgreSQL (Docker locally, Neon/Supabase in production), zod, npm workspaces.
- ~7 weeks part-time; free tiers only.

## 9. Open questions
- Should we add a simple shared "board password" before deploying publicly? (Decide in Session 7.)
