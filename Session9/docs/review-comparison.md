# Review Comparison Report – Team Board (Session 8)

> Mini research question: **How does AI code review compare with human code review on our real code?**

## 1. Setup
- Changes reviewed: the Session 7 security diff (`Session6 → Session7`, server code, tests and CI workflow, ≈ 180 lines). The cross-team GitHub PR is pending.
- Human reviewers: `[TODO – the paired team]`; time spent: `[TODO]`.
- AI reviewer: Claude Code with the lab prompt + our `code-reviewer` checklist (story = security findings #1–#5 in `docs/security-report.md`); time spent ≈ 5 min.

> The cross-team human review needs another team, so the **Human** column is still to be filled in. The AI review results below are real; the author-team judgement (Valid? / Severity) was done by us.

## 2. Results
| # | Comment summary | Category | Found by | Valid? | Severity | Action |
|---|-----------------|----------|----------|--------|----------|--------|
| 1 | `app.ts` – `CORS_ORIGIN=` (empty, as in `.env.example`) or a trailing comma yields `['']` as an allowed origin; works by accident, confusing | correctness | AI | Y | L | fixed: `.filter(Boolean)` |
| 2 | `routes/tasks.ts` PUT – `findUnique` then `update`: if the task is deleted in between, Prisma throws P2025 → 500 instead of 404 | correctness | AI | Y | L | fixed: `updateMany` + count check (same pattern as PATCH/DELETE) |
| 3 | `security.test.ts` – `vi.spyOn(prisma.task, 'findMany')` is never restored; a later test in the same file could get the mock | tests | AI | Y | M | fixed: `restoreMocks: true` in `vitest.config.ts` |
| 4 | `app.ts` – a 413 (body too large) is reported as "Invalid request body"; the client can't tell what to fix | api-design | AI | Y | L | fixed: "Request body too large" + test |
| 5 | `routes/tasks.ts` – regex `\d{0,9}` allows 10-digit ids above `MAX_ID` | correctness | AI | **N** – the `id <= MAX_ID` check right after handles it (covered by test `2147483648`) | – | none |
| 6 | `app.ts` – `console.error(err)` is unstructured; hard to search in production logs | performance/ops | AI | Y | L | later – structured logging is Session 9 |
| 7 | `[TODO human comments]` | | Human | | | |

## 3. Summary numbers
- Human comments: `[TODO]` (valid: `[TODO]`)  AI comments: **6** (valid: **5**)  Overlap: `[TODO]`
- AI was strong on: edge cases of the changed lines (empty env var, race between two queries, test isolation).
- AI did **not** comment on: whether "no auth" is acceptable before deploying (business/product decision) – expect humans to raise this.

## 4. Examples
- AI comment humans may miss: #3 – a mock that is never restored is invisible in the diff of the production code.
- Human comment AI missed: `[TODO]`
- AI comment that was wrong: #5 – it read the regex in isolation and missed the bound check on the next line.

## 5. Our heuristics for trusting AI review
1. Trust AI on **local** correctness of changed lines (null/empty values, races, missing awaits) – 5/5 of its local findings were valid.
2. Verify every AI finding against the **surrounding code** before acting – its one false positive came from reading a line out of context.
3. Don't expect AI to judge **product risk** (e.g. "no login before public deploy") – that needs the PRD and a human.
4. AI review complements tests, it doesn't replace them: in the bug hunt, all 5 bugs survived a passing test suite and were only proven by targeted failing tests.
5. Ask AI to report "only issues you are confident about" – it keeps the noise low enough to read.
