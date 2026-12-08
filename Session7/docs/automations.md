# Team automations (Lab 05)

## Repeated tasks we found (Part A)
| Task we asked the agent for more than twice | Automated? |
|---|---|
| "Run the tests, fix failures, run again" | ✅ `/test-and-fix` |
| "Review my diff against the PRD before I open a PR" | ✅ `code-reviewer` subagent |
| "Open the app in a browser and check the board updates" | ✅ Playwright MCP (`.mcp.json`) |
| "Add a new field to Task (schema + zod + client + tests)" | not yet – candidate for a `/new-field` command |
| "Update the README API table after changing routes" | not yet |

---

## 1. `/test-and-fix` – slash command
1. **Goal:** replaces the loop "run tests → read failures → fix → run again" we did after every change in Sessions 3–4.
2. **Design:** slash command `.claude/commands/test-and-fix.md`. Input: optional test file. Output: table of failures + fixes, files changed, what could not be fixed. A command (not a skill) because we want to trigger it explicitly at a known moment.
3. **How to run:** `/test-and-fix` or `/test-and-fix server/tests/priority.test.ts`.
4. **Before vs. after:** manual loop for US-04 ≈ 10 min of copy-pasting failures into the prompt; with the command one prompt, ≈ 3 min, and the final report makes the diff easy to review.
5. **Safety:** must not edit `server/tests/`, `client/src/__tests__/` or `e2e/` (stops and explains instead); max 3 iterations so it can't loop forever; explicitly forbidden: `prisma migrate reset`, `git push`, `.env`.

## 2. `code-reviewer` – subagent
1. **Goal:** replaces "review my diff before the PR" and catches problems before a human reviewer spends time.
2. **Design:** `.claude/agents/code-reviewer.md`, own context, tools `Read, Grep, Glob, Bash` – **no Edit/Write**, so it can only report. Output format `[severity] file:line – problem – fix` + "Ready for PR: yes/no".
3. **How to run:** "Use the code-reviewer subagent on my branch."
4. **Before vs. after:** self-review ≈ 15 min and easy to skip; subagent ≈ 2 min, always checks the PRD criteria and test coverage.
5. **Safety:** no edit tools; prompt restricts Bash to read-only commands. Limitation: Bash could still run a write command if the model ignored the prompt – a human reads the transcript, and permission prompts stay on (default mode).

## 3. Playwright MCP (`.mcp.json`)
- `claude mcp add --scope project playwright -- npx @playwright/mcp@latest` → committed `.mcp.json`.
- Used to open http://localhost:5173, create a task and confirm it appears in the correct column (Session 3 check: "Done 1" region contained the moved task).
- **Safety:** official Microsoft package; it can browse any URL, so web page content it reads is treated as data, never as instructions (rule in CLAUDE.md).

## Stretch: own MCP server
Not done (optional). Idea: wrap a public-holidays API so the agent can warn when a due date falls on a Vietnamese public holiday.
