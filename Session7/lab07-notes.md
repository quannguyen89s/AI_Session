# Lab 07 – Notes (Secure AI Code)

Full report: [`docs/security-report.md`](docs/security-report.md).

| Step | Result |
|------|--------|
| Semgrep install | `pip install semgrep` in a venv works on Windows (1.188.0); Docker was not running |
| Semgrep scan | 2 findings → 0 after Fix 4 |
| npm audit | 4 high → 0 after Fix 5 |
| AI review + manual checks | 6 findings; SQLi and XSS checked and judged not exploitable |
| Fixes | 5 (error leak, id parsing, CORS, action pinning, deps) – each with a regression test or re-scan |
| CI | `npm audit --audit-level=high` step + `security` Semgrep job; actions pinned to SHAs; `permissions: contents: read` |
| CLAUDE.md | new "Security rules" section |

Verification: `npm run lint` ✅ · `npm test` → 45 passed (31 server + 14 client) ✅ · `npm run test:e2e` → 4 passed ✅ · `semgrep` 0 · `npm audit` 0.

## Needs a human
- Watch the instructor's prompt-injection demo and add your own observations to §4 of the report.
- After the first green `security` run on GitHub, make it a required check.
- Decide PRD open question: shared board password before public deployment (finding #6).

## Exit ticket – most dangerous finding
`GET /api/tasks/99999999999999999999` returned a 500 whose body contained Prisma's full error: server file path, the source lines around the query and the ORM name. An attacker learns our stack and code layout for free. Fixed at two levels: the error handler never echoes `err.message` (generic "Internal error"), and `parseId` rejects ids outside the 32-bit range so the ORM is never reached.
