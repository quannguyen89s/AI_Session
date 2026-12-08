---
description: Run the test suite, fix failures in source code (never in tests), repeat up to 3 times
argument-hint: [optional test file or pattern]
---
If no argument was given (`$ARGUMENTS` is empty), run `npm test` from the repository root (Vitest in both workspaces).
Otherwise run `npx vitest run $ARGUMENTS` inside the workspace that contains that file (`server/` or `client/`).

If all tests pass, reply with a one-line summary and stop.

If tests fail:
1. Summarise each failure in one line (test name → reason).
2. Fix the SOURCE code. Do NOT edit files under `server/tests/`, `client/src/__tests__/` or `e2e/`.
   If you believe a test is wrong, stop and explain why instead.
3. Run `npm run lint` and the tests again. Repeat at most 3 times.

Never run `prisma migrate reset`, `git push`, or anything that touches `.env`.

Finish with: a table of failures and fixes, the files you changed, and anything you could not fix.
