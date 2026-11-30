# Lab 01 – Pair Lab Notes (Parts A–C)

## Pre-flight Check
- `git --version`: `git version 2.54.0.windows.1`
- `node -v`: `v22.15.0`
- `claude --version`: `2.1.332 (Claude Code)`

---

## Part A – Vague Prompt (`team-board-vague/`)

- **Prompt used:** `make me a team task board app`
- **Technologies chosen (not requested):** Vanilla HTML5, plain CSS, Vanilla JavaScript, and a zero-dependency Node.js `http` static server (`server.js`).
- **Files created:** 5 files (`index.html`, `styles.css`, `app.js`, `server.js`, `package.json`).
- **What works:**
  - Displays three columns (*To do*, *Doing*, *Done*) with seeded sample tasks.
  - Lets users add a new task, move tasks forward/backward across columns, and delete tasks.
  - Runs locally with `npm start` (`http://localhost:3001`).
- **What doesn't / gaps found:**
  - **No persistence:** Tasks live in an in-memory array only; reloading the page wipes all changes.
  - **Missing fields:** No optional `assignee` field and no `createdAt` date on tasks.
  - **Missing validation:** No 80-character title limit, no live character counter, and no visible validation error on empty submit.
  - **No type safety:** Plain JavaScript with no TypeScript or build check.
- **Unexpected commands:** None (`node server.js` only).

---

## Part B – Structured Prompt (`team-board-structured/`)

### Improved Prompt Used
```text
Goal: Build a "Team Board" web app to track a small team's tasks.

Context: This is a learning exercise for 4-5 students. No login needed.

Constraints:
- React + Vite + TypeScript, no backend yet. Store data in localStorage.
- Three columns: To do, Doing, Done.
- Each task has: title (required, max 80 chars), assignee (optional), created date.
- Keep it to at most 5 source files inside src/. No UI library; use plain CSS.
- Handle invalid/corrupted localStorage gracefully and show clear inline validation errors.

Example of a task: { "title": "Write PRD draft", "assignee": "Lan", "status": "todo" }

Steps:
1. First show me a short plan (files + responsibilities). Wait for my OK.
2. Then create the project and implement it.
3. Tell me the exact commands to run it.
4. List 3 edge cases you handled.
```

### Architecture Plan (5 Source Files in `src/`)
1. `src/types.ts` — Defines `Task`, `TaskStatus`, column definitions, `TITLE_MAX_LENGTH = 80`, and safe `loadTasks()` / `saveTasks()` `localStorage` helpers.
2. `src/TaskCard.tsx` — Renders each task card (title, assignee/unassigned label, formatted `createdAt` date, column move buttons, delete button).
3. `src/App.tsx` — Main board state, form validation, character counter, task transitions, and `localStorage` synchronization.
4. `src/main.tsx` — Mounts the React root with `StrictMode` and imports `styles.css`.
5. `src/styles.css` — Plain CSS responsive layout and accessible focus/error states (zero UI libraries).

### Exact Commands to Run
```bash
cd team-board-structured
npm install
npm run dev
```
Production type-check and build:
```bash
npm run build
```

### 3 Edge Cases Handled
1. **Empty or whitespace-only title:** Trims input before checking; blocks submission and displays `"Task title is required."`.
2. **81+ character title:** Tracks trimmed length live (`81/80` highlighted in red) and blocks submission with `"Task title must be at most 80 characters."`.
3. **Page reload & corrupted `localStorage`:** Saves tasks under `team-board-structured:tasks:v1`; on reload, `loadTasks()` wraps `JSON.parse` in `try/catch` and filters items with `isValidTask()` so corrupted JSON or invalid task objects never crash the UI.

---

## Part C – Comparison & Hallucination Check

### Comparison Table

| Question | Vague prompt (`team-board-vague`) | Structured prompt (`team-board-structured`) |
|---|---|---|
| Stack chosen | Vanilla HTML + CSS + JS + Node static server | React 19 + Vite 6 + TypeScript 5 + plain CSS |
| Files created | 5 files total (`index.html`, `styles.css`, `app.js`, `server.js`, `package.json`) | 5 source files in `src/` (+ 4 config files: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`) |
| Requirements met (out of 5) | 1 / 5 (has 3 columns + basic add/move, misses React/TS, `localStorage`, `assignee`/`createdAt`, 80-char limit, and edge-case validation) | 5 / 5 (all stack, schema, persistence, 5-source-file cap, and plain CSS rules met) |
| Bugs / gaps found | Data lost on page reload; allows >80-char titles; no assignee or created date; silent failure on whitespace input | None observed after `tsc -b && vite build` and validation checks |
| Fixes needed | Would need full rewrite to add React + TS, `localStorage`, schema fields, and validation | None required for core spec |

### React Version & Deprecated API Audit

- **Declared in `team-board-structured/package.json`:** `"react": "^19.1.0"`, `"react-dom": "^19.1.0"`
- **Installed version (`npm list react react-dom`):** `react@19.3.1`, `react-dom@19.3.1`
- **React APIs used in `team-board-structured/src/`:**
  - `createRoot` from `react-dom/client` (current React 18/19 root API; replaces deprecated `ReactDOM.render`).
  - `StrictMode`, `useState`, `useEffect`, and `type FormEvent` from `react`.
- **Deprecated APIs present in this code:** None.
- **Hallucination / Wrong Assumption Check (when running the Part C prompt in Claude Code):**
  - *Prompt to run in `team-board-structured` if testing Claude Code interactively:*  
    `Which version of React did you use, and which React APIs in this code are deprecated?`
  - *What to verify against `package.json` and React 19 docs:*
    1. Confirm it cites React `19` (`^19.1.0` in `package.json`, `19.3.1` installed) rather than assuming React `18`.
    2. Confirm it does **not** falsely claim `createRoot` or `useEffect` are deprecated, or falsely claim legacy APIs like `ReactDOM.render` / `defaultProps` are present when they are not in the codebase.
    3. *[Add any live hallucination quote observed during your in-class Claude Code session here before submitting.]*

---

## Exit Ticket Draft (for LMS)
1. **One thing the agent did without being asked:** In the vague-prompt version, it chose Vanilla JS + a Node `http` server instead of React and omitted persistence/metadata; in the structured version, it added a seeded sample task (`Write PRD draft`) and a live character counter.
2. **Which of the 5 prompt rules made the biggest difference:** **Constraints** (specifying React + Vite + TypeScript, `localStorage`, exact fields, max 80 chars, ≤ 5 source files, and plain CSS) prevented guesswork and eliminated rework.
