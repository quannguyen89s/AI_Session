# Lab 08 – Notes (Code Review & Debugging)

| Part | Output |
|------|--------|
| A – Human vs AI review | [`docs/review-comparison.md`](docs/review-comparison.md): AI review of the Session 7 security changes – 6 findings, 5 valid, 4 fixed in this folder (+1 test); human column to fill in with the paired team |
| B – Bug hunt | [`docs/bug-hunt.md`](docs/bug-hunt.md): 5/5 bugs, failing tests first ([`bug-hunt/tests/bugs.test.js`](bug-hunt/tests/bugs.test.js)), fixes in `bug-hunt/src/` |
| C – Heuristics | §5 of the review report |

Changes to the app from review findings: CORS origin list ignores empty entries; PUT uses `updateMany` (no 404→500 race); 413 message; `restoreMocks: true` for Vitest.

## Verification
- App: `npm run lint` ✅ · `npm test` → 46 passed (32 server + 14 client) ✅ · `npm run test:e2e` ✅
- Bug hunt: `cd bug-hunt && npm test` → 8 passed ✅

## Needs a human
- Exchange PRs with the paired team; post human comments with `[category]` tags, then the AI review as one comment labelled "AI review"; fill in the `[TODO]` cells.
- Address the other team's review comments with follow-up commits.

## Exit ticket – personal rule
I trust an AI review comment only after I have read the surrounding code myself; I never act on it from the comment text alone.
