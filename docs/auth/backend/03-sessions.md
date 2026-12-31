# 03 · Sessions and rate limits

Read the [backend agent prompt](README.md). Requires the [Step 01 tables](01-schema.md). Own the session module, throttling service and private configuration. Inspect the [token helpers](../../../src/lib/server/modules/auth/security.ts) and [database client](../../../src/lib/server/db/index.ts).

## Sessions

- Implement `src/lib/server/modules/session/session.bl.ts` and `session.crud.ts`. Replace the old account-kind and grant-based helpers. Derive role types from Drizzle. Define server-only `AuthContext` with `userId`, `sessionId`, `role` and `name`, and `AuthArea = 'club' | 'admin'`.
- `createSession(tx, user, previous)` generates 32 random bytes encoded as base64url and stores only the SHA-256 digest. Return the raw token and exact expiry only to server code setting the cookie. PostgreSQL sets issuance and absolute expiry from the same instant. Club members have 168 idle hours and a 720-hour cap. Managers and Admins have 15 idle minutes and a 12-hour cap. Explicit reauthentication revokes the previous session from trusted locals within the issuance transaction. Send the fresh cookie only after commit.
- [Session CRUD](../../../src/lib/server/modules/session/session.crud.ts) requires database time strictly before all three limits. These are stored expiry, creation plus the absolute lifetime, and last activity (creation when null) plus the idle timeout. Use elapsed hours and minutes throughout. A cookie can outlive idle access.
- Only authorized dashboard and own-profile document loads call `recordDocumentVisit(event, area, actor)` after the protected read. It filters requests before calling `recordActivity(actor, area)`. See the [request rules](HANDOFF.md#request-handling).
- Acquire [row locks](https://www.postgresql.org/docs/18/explicit-locking.html#LOCKING-ROWS) on the user, then the session. The guarded update uses [statement_timestamp()](https://www.postgresql.org/docs/18/functions-datetime.html#FUNCTIONS-DATETIME-CURRENT) in a separate statement after those waits. It rechecks ownership, active status, area, exact role, revocation and both deadlines. Activity advances monotonically without changing issuance, expiry or cookies. Zero updated rows deny the request.
- `resolveSession(token, area)` returns a validated context or null. Reject malformed tokens before querying. Join session and user in one explicit projection using token digest, active status, future expiry, null revocation and role allowed for the area. Never store a role snapshot in the cookie or session. Propagate storage failures separately from invalid credentials.
- `revokeSession(token, area)` revokes the matching session idempotently. Password reset explicitly calls `revokeUserSessions(tx, userId)`. The [migration trigger](../../SCHEMA.md#coordinated-cutover) also covers changes outside this service, including promotion from Manager to Admin. Sessions never inherit new privileges.
- Do not write cookies here. No Redis or cross-request authorization cache. Reuse the resolved identity only within the request.

## Shared throttling

Implement `enforceRateLimit(operation, identity)` in `src/lib/server/services/rate-limit.ts` with database operations in the authentication CRUD layer. Use independent operation and dimension scopes. Read the current SvelteKit event with `getRequestEvent()` inside the service. Use `sveltekit-rate-limiter/server` with the built-in IP limiter and a custom identity plugin. Give each its own check inside one transaction so denial on one dimension still counts the other. Use a PostgreSQL-backed `RateLimiterStore` and the database window expiry for retry timing. Avoid in-memory counters and duplicate checks in routes.

| Operation        | Per IP      | Per identity |
| ---------------- | ----------- | ------------ |
| Club login       | 20 / 15 min | 4 / 15 min   |
| Admin login      | 10 / 15 min | 3 / 15 min   |
| Signup           | 6 / hour    | 2 / hour     |
| Reset submission | 5 / 15 min  | 2 / 15 min   |

- Use normalized identifiers for login/signup and the reset token digest for the reset bucket. Let `sveltekit-rate-limiter` hash the IP and identity with its default SHA-256 function. Store the complete library key in `key_digest` and keep the operation and dimension in `scope`. No limiter secret or cookie is required. Treat these deterministic keys as sensitive data.
- Use database-time fixed windows and atomic upserts. Commit counters independently of credential failures. Perform bounded cleanup of expired rows during limiter traffic. Return retry seconds for exhausted budgets. If storage is unavailable, fail closed for affected operations without breaking public pages.
- Step 04 calls this service once per credential submission before costly work. Do not duplicate counters in hooks and actions.

## Handoff

Report the exported interfaces, private configuration, session lifetimes, invalid-token behavior and typed throttling/unavailability errors. Run focused checks. Identify any remaining legacy consumers and avoid rewriting unapproved tests or bootstrap scripts.
