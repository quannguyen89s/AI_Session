# Lab 05 – Notes (Extending Your Agent)

Write-up: [`docs/automations.md`](docs/automations.md).

| Automation | File | Type |
|------------|------|------|
| `/test-and-fix [file]` | `.claude/commands/test-and-fix.md` | slash command |
| `code-reviewer` | `.claude/agents/code-reviewer.md` | subagent (read-only tools) |
| Playwright MCP | `.mcp.json` | MCP server (project scope) |

## Feature 4 – US-05 Priority (built with the automations)
Commit order: `… + US-05 acceptance tests (failing)` → `feat: US-05 priority`.

PR description (excerpt):
> Implements US-05. Tasks get a priority (low/medium/high, default medium); each column is ordered high → medium → low, newest first.
> **Automations used:** the `/test-and-fix` loop (run → fix source only → rerun) to reach green, and the `code-reviewer` checklist on the diff before the PR (result below).
>
> Note: the command and subagent were created in the same Claude Code session, and Claude Code loads `.claude/` files at startup, so their *steps* were followed in this session; invoking `/test-and-fix` and the subagent by name in a fresh session is listed under "Needs a human".

| Acceptance criterion | Test | Result |
|---|---|---|
| No priority → "medium" | `priority.test.ts › defaults to "medium"` | ✅ |
| Column order high → medium → low, newest first | `taskOrder.test.ts` (3 tests) | ✅ |
| "urgent" → 400 | `priority.test.ts › rejects an unknown priority` | ✅ |

### code-reviewer findings (US-05 diff)
| Severity | Finding | Action |
|---|---|---|
| LOW | `TaskForm.tsx` – `e.target.value as TaskPriority` cast | kept: values come from `PRIORITIES`; server validates with zod |
| LOW | `TaskCard.test.tsx`, `overdue.test.tsx` – fixtures missing `priority` (type error) | fixed by a human (tests are off-limits for `/test-and-fix`) |
| – | every criterion has a test; 400 uses `{ error }`; no unrelated changes | Ready for PR: **yes** |

## Verification
`npm run lint` ✅ · `npm test` → 35 passed (21 server + 14 client) ✅ · `npm run test:e2e` → 1 passed ✅

Follow-up (2026-12-09): a clean install passed all 35 unit and API tests again. A separate Playwright MCP run started the configured package in an isolated browser, opened the Session 5 build against the real local API and SQLite, and showed a High-priority test task in the accessibility snapshot.

## Needs a human
- Restart Claude Code in this folder and run `/mcp` to confirm Claude Code connects to the Playwright server under the team's own account.
- Ask a teammate to run `/test-and-fix` and the subagent on their machine (grading: "works for another team member").

## Exit ticket
Risk of more tools: a tool that reads untrusted content (web pages via Playwright MCP) can carry prompt-injection instructions, and a tool that can write (Bash, Edit) lets those instructions do damage. Limit it by giving each agent only the tools its job needs (the reviewer has no Edit/Write), keeping permission prompts on, and treating tool output as data.
