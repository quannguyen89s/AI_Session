# Security Report – Team Board (Session 7)

## 1. Scans run
| Tool | Command | Date | # findings |
|------|---------|------|-----------|
| Semgrep 1.188.0 | `semgrep scan --config auto` (261 rules, 52 files) | 2026-12-08 | 2 (1 rule, 2 lines) |
| npm audit | `npm audit --workspaces` | 2026-12-08 | 4 high (2 advisories, transitive via `prisma` CLI) |
| Manual / agent review | custom security-review prompt from the lab + 5 manual checks + curl probes | 2026-12-08 | 6 |

## 2. Triage
| # | Source | Finding | File:line | Real issue? | Severity | Decision |
|---|--------|---------|-----------|-------------|----------|----------|
| 1 | Agent review + curl probe | 500 responses echo `err.message`: an id like `99999999999999999999` returns the Prisma error **including the server file path and source lines**; malformed JSON echoes the parser message | `server/src/app.ts:13-16` | Yes | **High** (information disclosure, helps attackers map the server) | **Fix now** (Fix 1) |
| 2 | Agent review | `parseId` accepts `1e3`, and ids above the 32-bit range reach Prisma and crash with 500 (root cause of #1's example) | `server/src/routes/tasks.ts:7-10` | Yes | Medium | **Fix now** (Fix 2) |
| 3 | Agent review + curl | `cors()` with no options → `Access-Control-Allow-Origin: *` for every method, including DELETE | `server/src/app.ts:7` | Yes | Medium (Low today because there is no auth, but becomes an issue as soon as auth/cookies exist) | **Fix now** (Fix 3) |
| 4 | Semgrep `github-actions-mutable-action-tag` | `actions/checkout@v4`, `actions/setup-node@v4` use mutable tags (supply-chain risk) | `.github/workflows/ci.yml:13-14` | Yes | Medium | **Fix now** (Fix 4) |
| 5 | npm audit | `deepmerge-ts <8` (stack exhaustion, GHSA-ggr8-5vv4-36mx) and `effect <=3.22.0` (ReDoS, GHSA-7589-6fvf-x4pw), pulled in by `prisma` → `@prisma/config` | `package-lock.json` | Yes, but only reachable through the Prisma CLI reading **our own** config – no user input reaches it | Low (exploitability) / High (CVSS) | **Fix now** (Fix 5) – suggested `npm audit fix --force` (Prisma 7, breaking) rejected |
| 6 | Manual | **No authentication**: anyone who knows the URL can edit or delete every task | whole API | Yes (product decision, PRD §7) | High once deployed publicly | **Later / accepted for the course demo** – PRD open question: add a shared board password before real use. No personal data is stored. |
| 7 | Agent review | `GET /api/tasks` returns all rows without a limit | `server/src/routes/tasks.ts` | Low (a team has < 100 tasks) | Low | Later (add paging if boards grow) |
| 8 | Agent review | No rate limiting / security headers (helmet) | `server/src/app.ts` | Yes | Low | Later – Render/Vercel add HTTPS; revisit in Session 9 |

### Five checks done by hand (even though no tool reported them)
| Check | Result |
|-------|--------|
| 1. Edit/delete another user's data by changing an id? | No users exist (no auth, finding #6). Every task is editable by everyone **by design** in v1 – documented as accepted risk. |
| 2. Passwords hashed? | No passwords are stored (no accounts). n/a |
| 3. Secrets in code or git history? | `git log -p --all \| grep -iE "secret\|api[_-]?key\|password\|token"` → only rule text and npm package names (`js-tokens`); no `.env`/key files ever added (`git log --diff-filter=A`). ✅ |
| 4. `dangerouslySetInnerHTML`? | `grep` in `client/src`, `server/src` → none. React escapes all task text. ✅ |
| 5. Stack traces returned to the client? | **Yes before Fix 1** (finding #1). After: never. ✅ |

### Categories checked and judged not exploitable
- SQL injection – **not exploitable**: all DB access goes through Prisma's query builder with parameters; there is no raw SQL (`$queryRaw`) anywhere.
- XSS via task title – **not exploitable**: titles are rendered as React text nodes (escaped), never as HTML.

## 3. Fixes
Each fix has a regression test in [`server/tests/security.test.ts`](../server/tests/security.test.ts); the tests were written first and failed (7 failing) before the fixes.

### Fix 1 – No internal details in error responses
- **File / lines:** `server/src/app.ts` (error handler)
- **Category:** information disclosure (verbose errors)
- **Risk:** an attacker sends a crafted id or body and receives Prisma's error with server file paths and source code, learning the stack, ORM and code layout.
- **Change:**
```diff
 const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
+  if (typeof err.status === 'number' && err.status >= 400 && err.status < 500) {
+    res.status(err.status).json({ error: err.type === 'entity.parse.failed' ? 'Invalid JSON body' : 'Invalid request body' });
+    return;
+  }
   console.error(err);
-  res.status(err.status ?? 500).json({ error: err.message });
+  res.status(500).json({ error: 'Internal error' });
 };
```
- **Why it fixes the root cause:** the only place that turns exceptions into responses now never copies `err.message`/stack into the body; details stay in the server log.
- **Alternative considered and rejected:** `process.env.NODE_ENV === 'production' ? 'Internal error' : err.message` – dev builds also get exposed (e.g. a teammate's tunnel), and the check silently fails if `NODE_ENV` is not set on the host.
- **Re-check:** tests `S7-1` green; curl with `99999999999999999999` now returns 400 (see Fix 2), forced DB error returns `{"error":"Internal error"}`.

### Fix 2 – Strict id parsing
- **File / lines:** `server/src/routes/tasks.ts` `parseId`
- **Risk:** out-of-range ids crash Prisma (500 + leak via #1); `1e3` is silently treated as 1000.
- **Change:**
```diff
+const MAX_ID = 2_147_483_647;
 function parseId(raw: string): number | null {
+  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
   const id = Number(raw);
-  return Number.isInteger(id) && id > 0 ? id : null;
+  return id <= MAX_ID ? id : null;
 }
```
- **Why:** validates the input at the trust boundary to exactly what the DB column can hold (PostgreSQL `int4` in Session 9), so invalid ids never reach the ORM.
- **Re-check:** `S7-2` (6 cases) green.

### Fix 3 – CORS allow-list
- **File / lines:** `server/src/app.ts`, `.env.example` (`CORS_ORIGIN`)
- **Risk:** any website can call every API method (incl. DELETE) from a visitor's browser; if auth with cookies is added later this becomes CSRF-like data loss.
- **Change:**
```diff
-app.use(cors());
+const allowedOrigins = process.env.CORS_ORIGIN?.split(',').map((origin) => origin.trim()) ?? [];
+app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : false }));
```
- **Why:** default is now *deny*; only the deployed frontend URL (set in the host's env) is allowed. Local dev uses the Vite proxy (same origin), so it needs no CORS at all.
- **Re-check:** `S7-3` green; `curl -X OPTIONS -H "Origin: https://evil.example"` → no `Access-Control-Allow-Origin` header.

### Fix 4 – Pin GitHub Actions to commit SHAs
- **File:** `.github/workflows/ci.yml` (and the root workflow)
- **Risk:** a compromised/re-pointed tag runs attacker code in CI with the repo token.
- **Change:** `actions/checkout@v4` → `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`, `actions/setup-node@v4` → `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0` (SHAs resolved with `gh api repos/<action>/commits/<tag>`); added `permissions: contents: read`.
- **Re-scan:** Semgrep → **0 findings**.

### Fix 5 – Vulnerable transitive dependencies
- **File:** root `package.json` `overrides`, `package-lock.json`
- **Change:** `"overrides": { "effect": "^3.22.6", "deepmerge-ts": "^8.0.2" }` + `npm update deepmerge-ts effect`.
- **Why:** removes the vulnerable versions without the breaking Prisma 7 upgrade that `npm audit fix --force` proposed.
- **Agent / correction:** `npm install` alone did not rewrite the lockfile (`npm ls` showed `invalid`); `npm update <pkg>` was needed.
- **Re-check:** `npm audit` → **0 vulnerabilities**; `prisma validate`, `prisma migrate status`, `prisma generate`, all tests ✅. Remove the overrides once Prisma ships fixed versions.

## 4. Part D – Prompt-injection demo (discussion notes)
Instructor-led (`Instructor/demos/prompt-injection-demo/`, not run by the team). Where untrusted text can reach **our** agent:
- Task titles/descriptions in our DB (user-generated) when we ask the agent to "look at the data";
- GitHub issues (`mvp-feedback`) pasted into prompts;
- Web pages read through the Playwright MCP server;
- npm package READMEs / postinstall output.
What stops it: permission prompts (default mode) and the model's judgement. In auto-accept / bypass mode, nothing – so we keep default mode for anything touching secrets, deploys or deletes.

## 5. Prevention
- CI (`.github/workflows/ci.yml`): `npm audit --audit-level=high` in the test job + `security` job running `semgrep scan --config auto --error` (start non-required; now 0 findings so it can be made required).
- New **Security rules** in `CLAUDE.md` (see that file).
# Final scope follow-up

The Demo Day update adds authenticated API routes and owner checks for tasks and comments. The server hashes passwords with per-user salts and stores session-token digests. GitHub import validates a public issue URL, uses the fixed GitHub API host, rejects redirects and sends plain-text fields to an editable draft. The new API tests cover anonymous access, logout revocation, denied mutations and import validation. The scan figures above describe Lab 07.

On 2026-12-09, Semgrep 1.188.0 with `p/default` ran 261 rules across 69 targets, including the new source files, and found zero findings. `npm audit --audit-level=high` reported zero vulnerabilities after a clean install.
