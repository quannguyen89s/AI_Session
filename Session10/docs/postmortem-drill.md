# Postmortem – Database outage during incident drill (blameless)

- **Date / duration:** 2026-12-08, ≈ 7 s of outage (local drill environment)   **Severity:** SEV2 (all task reads/writes failed; no data loss)
- **Detected by:** health check (`/health` → 503) and 500 responses with `requestId`

> The class drill is run by the instructor on the deployed app. Before deploying, we rehearsed the same playbook locally: the API ran against Docker PostgreSQL and the database was stopped without warning (`docker compose stop db`). The rehearsal also surfaced a second, real bug (below).

## Summary
The PostgreSQL container stopped while the API was running. `/health` returned 503 and every `/api/tasks` call returned `500 {"error":"Internal error","requestId":…}`. Restarting the database restored service with no API restart. In the first attempt the drill measurements were misleading because a second API instance had silently failed to start (Express 5 listen error ignored) – fixed the same day.

## Timeline (local time)
| Time | Event |
|------|-------|
| 19:55:42 | Drill API instance started; logs "Team Board API listening" (**but** port 3001 was still held by an older instance – see root cause 2) |
| 19:55:45 | Baseline: `/health` → `ok/ok` |
| 19:55:46 | Fault injected: DB stopped |
| 19:55:46 | `/health` → 503 `db: unreachable`; `/api/tasks` → 500 with `requestId` |
| 19:55:50 | Mitigation: DB started |
| 19:55:55 | `/health` → no response (connection refused) – **unexpected** |
| 19:56 | Investigation: drill log contained only the "listening" line; the request logs were in the *other* instance's log → two instances, one never bound the port |
| 19:57 | Fix: handle the `app.listen` error callback, exit with `fatal` |
| 19:57:36 | Drill re-run: second instance now exits with `EADDRINUSE` fatal log; DB stopped → 503/500; |
| 19:57:43 | DB started → `/health` 200 `ok/ok`, `/api/tasks` 200. **Recovered** without restarting the API |

## Root cause
1. **Outage (injected):** the database became unreachable. The API itself behaved correctly: Prisma errors were logged server-side at `level 50` with stack, the client got a generic 500 + `requestId`, `/health` reported 503, and Prisma reconnected automatically when the DB came back.
2. **Observability bug (found by the drill):** `app.listen(port, () => logger.info('listening'))` – in Express 5, listen errors such as `EADDRINUSE` are passed to that callback instead of being thrown. Our callback ignored its argument, so a failed start logged "listening" and the process kept running doing nothing. In production this would hide a failed restart.

## How we diagnosed it
- `/health` first (503 → DB problem, not code).
- Filtered the JSON logs for `"level":50` → `PrismaClientKnownRequestError … Server has closed the connection` with the `req.id` matching the `requestId` the client received.
- "What changed recently?" → nothing deployed; DB container state → stopped.
- For the second issue: the drill log had **one** line while requests were clearly being answered → the answers came from another process. Prompt used with the agent: *"Here are the last log lines (no secrets) … Here is /health … List the 3 most likely root causes, ranked, with evidence."* The ranked list put "DB unreachable" first (correct) but did not consider "a different process is answering" – that came from noticing the empty log.

## Fix
- Mitigation: restart the database (`docker compose start db`; on Neon: resume compute / fix `DATABASE_URL`).
- Code: `server/src/index.ts` – `app.listen(port, (err) => { if (err) { logger.fatal(...); process.exit(1) } ... })`.

## Action items
| Action | Owner | Due |
|--------|-------|-----|
| Handle listen errors and exit non-zero (done) | Tech lead | 2026-12-08 ✅ |
| Render health check on `/health` so a DB outage shows in the dashboard (in `render.yaml`) | DevOps | before deploy |
| Add an uptime monitor (e.g. free UptimeRobot) on `/health` with an alert to the team chat | DevOps | `[TODO]` |
| Runbook row for "server exits at start" and "500 with requestId" (done) | DevOps | ✅ |
| Repeat the drill on the deployed app with the instructor's fault | whole team | Session 9 |
