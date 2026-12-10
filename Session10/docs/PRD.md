# PRD – Team Board (v1)

> Written for humans and coding agents. Update it whenever scope changes.

## 1. Goal
Team Board helps a university project team of 4–5 students see **who is doing what** in one screen, by
tracking tasks through *To do → Doing → Done* instead of losing them in group chat.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Visitor | Opens the board URL | Create an account or sign in |
| Team member | Signed-in user of the shared board | Read tasks, create tasks, post comments and preview public GitHub issues |
| Task owner | Member who created the task | Edit, move or delete the task |
| Comment author | Member who wrote the comment | Edit or delete the comment |

## 3. User stories & acceptance criteria

### US-01 (Must) – Manage tasks (CRUD)
**As a** team member, **I want** to create, view, edit and delete tasks, **so that** the team's work is written down in one place.

- **Given** the board is open, **when** I submit the form with an empty title, **then** I see "Title is required" and no request is sent.
- **Given** the board is open, **when** I submit a title of 81+ characters, **then** I see "Title must be at most 80 characters" and nothing is saved.
- **Given** I submit a valid title "Write PRD draft" with assignee "Lan", **when** the request succeeds, **then** the task appears in the list with status "To do", and is still there after a page reload.
- **Given** I own a task, **when** I click Edit, change the title and save, **then** the list shows the new title and the API returns the new title for `GET /api/tasks/:id`.
- **Given** I own a task, **when** I click Delete and confirm, **then** it disappears from the list and `GET /api/tasks/:id` returns 404.
- **Given** any API request with an invalid body, **when** it is sent, **then** the API returns 400 with `{ "error": "<message>" }`.

### US-02 (Must) – Board columns & move tasks
**As a** team member, **I want** to see tasks in three columns and move them between columns, **so that** everyone sees progress at a glance.

- **Given** tasks with statuses todo/doing/done, **when** I open the board, **then** each task is shown in the matching column *To do*, *Doing* or *Done* with a task count per column.
- **Given** a task I own in *To do*, **when** I click "Doing →", **then** it moves to *Doing* and stays there after reload.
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

### US-06 (Must) – Task comments

- **Given** a task is visible, **when** a signed-in member opens Comments and posts 1–500 characters, **then** the comment appears with the author's username and survives a reload.
- **Given** a posted comment, **when** its author edits or deletes it, **then** the thread reflects the change. Other members cannot change it.
- **Given** a task has comments, **when** its owner deletes it, **then** the task and comments are removed together.

### US-07 (Must) – Accounts and ownership

- **Given** a unique username and a password of at least 12 characters, **when** a visitor signs up, **then** the board opens and the owner of each new task is taken from the active session.
- **Given** an existing account, **when** the member signs in with valid credentials, **then** the board opens. Signing out revokes the current session. An expired or missing session receives 401.
- **Given** a teammate's task, **when** another member attempts to edit, move or delete it, **then** the API denies the mutation. Tasks from before accounts were introduced remain visible with no owner, and their task fields are read-only.

### US-08 (Must) – Import a GitHub issue

- **Given** a public GitHub issue URL, **when** a member requests a preview, **then** Team Board fills the task title and description within the form limits, with the issue URL in the description. The member can edit the draft before saving.
- **Given** an invalid URL or an unavailable issue, **when** a member requests a preview, **then** the app shows an error and preserves the draft. The manual form is still available.

### Could / Won't
- **Could:** drag-and-drop between columns; dark mode.
- **Won't (this course):** see §7.

## 4. Data model
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| Task | id, title (1–80), description (≤ 500), assignee (≤ 40, optional), status, priority, due date, timestamps | Optional owner (User), many Comments |
| Comment | id, body (1–500), createdAt | One Task and one author (User) |
| User | id, unique username, password hash | Owns tasks, writes comments and opens sessions |
| Session | token digest, expiration | Belongs to a User |

## 5. Main screens / flow
1. Sign in or create an account to open the shared board.
2. Create a task manually or use **Import from GitHub** to fill the draft.
3. Edit owned tasks inline and discuss any visible task through its **Comments** panel.

## 6. Non-functional requirements
- The board shows 50 tasks in < 1 s on localhost.
- All input is validated on the server (zod), not only in the browser.
- Works on a 375 px wide phone screen; every input has a label; usable with the keyboard only.
- API errors never expose stack traces to the client.

## 7. Out of scope
Separate boards or team invitations, password recovery, notifications (email/push), file attachments,
real-time collaboration (websockets), drag-and-drop, mobile apps, paid APIs.

## 8. Constraints
- Stack: React + Vite + TypeScript, Node.js + Express + TypeScript, Prisma + PostgreSQL (Docker locally, Neon/Supabase in production), zod, npm workspaces.
- ~7 weeks part-time; free tiers only.

## 9. Open questions
- A public demo shares one board across self-registered accounts. Would a future pilot need invite-only membership?
