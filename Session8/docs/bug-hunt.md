# Bug hunt (Lab 08 Part B)

App: [`bug-hunt/`](../bug-hunt) (copy of the instructor's demo). Method: reproduce → isolate → hypothesise → fix → regression test.
Reproduction tests: [`bug-hunt/tests/bugs.test.js`](../bug-hunt/tests/bugs.test.js) – committed **red** (5 failing) in `Lab 08: bug-hunt app + 5 failing reproduction tests`, before any fix.

**Result: 5 / 5 bugs found and fixed; 8 / 8 tests pass.**

| # | Symptom | Reproduce (failing test) | Isolate | Hypothesis (before fixing) | Fix (root cause) | Regression |
|---|---------|--------------------------|---------|-----------------------------|------------------|------------|
| 1 | Page 1 never shows "Write PRD draft" | `GET ?page=1&limit=3` expected first 3 seed titles | `app.js` pagination | `start = page * limit` treats pages as 0-based, so page 1 skips the first `limit` items | `start = (page - 1) * limit` | ✅ |
| 2 | Search "write" finds 1 of 2 tasks | `?q=write` expected "Write PRD draft" + "write test plan" | `app.js` `q` filter | `String.includes` is case-sensitive | lower-case both sides | ✅ |
| 3 | `?done=false` returns nothing / wrong tasks | mark task 2 done; `?done=false` → 6 open tasks, `?done=true` → [2] | `app.js` `done` filter | query values are strings; `Boolean("false") === true`, and `==` hides the type problem | `req.query.done === "true"` with strict `===` | ✅ |
| 4 | User 2 deleted user 1's task | `DELETE /api/tasks/1` as user 2 → expect 403 and task still listed | `app.js` DELETE route | DELETE checks sign-in but never ownership (PATCH does) | `if (task.ownerId !== req.userId) 403` | ✅ |
| 5 | Tag `urgent` appears on a teammate's new task | create with `["urgent"]`, then without tags → expect `[]` | `store.js` `createTask` | `Object.assign(DEFAULT_TASK, …)` **mutates** the shared default, and `{ ...task }` is a shallow copy, so every task shares one `tags` array | build a fresh object + `tags: tags ? [...tags] : []` per task; removed `DEFAULT_TASK` | ✅ |

## Observations
- **Bugs interact:** test #3 used `?limit=100` and still returned **0 items** after the `done` logic looked right – because of bug #1 (`page 1 × limit 100` skipped everything). Fixing #1 first (isolate!) made #3's real failure visible. This is the case where the first guess was wrong: the first hypothesis for #3 ("only the Boolean conversion is wrong") explained wrong items but not *zero* items.
- The original `basic.test.js` passed with all 5 bugs present: it only checked `Array.isArray(items)` and status codes – a textbook weak test.
- Bug #5 is the hardest to see by reading: the code "looks" like it copies (`{ ...task }`), but the copy is shallow.
- Time: ≈ 25 min total (≈ 10 min writing the 5 reproductions, ≈ 10 min fixing, ≈ 5 min verifying). Bugs 2–5 were fixed in one commit after #1; in class, commit each fix separately.
