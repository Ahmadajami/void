# 07 · Sliding sessions for VOID

**Handoff for the implementing agent.** Work in the VOID repository. Implement server-enforced sliding inactivity timeouts for Club members, Managers and Admins. Keep an absolute deadline that only a fresh sign-in can reset. This is a proposal, not a description of deployed behavior.

## 1. Start here

Read [AGENTS.md](../../../AGENTS.md), [the project map](../../../PROJECT_STRUCTURE.md), [the backend handoff](HANDOFF.md) and the applicable [architecture](../../../.agents/rules/architecture.md), [routing](../../../.agents/rules/routing-layout.md), [Svelte](../../../.agents/rules/svelte.md) and [localization](../../../.agents/rules/localization.md) rules. Check `rtk git status --short --branch` and preserve existing work. Use Graphify to trace `handleAuth`, `resolveSession`, `createSession` and revocation, then verify in source. Check the installed SvelteKit version and use the Svelte MCP.

This task supersedes the fixed-only instruction in [Step 03](03-sessions.md) for session lifetime. Keep its cookie isolation, token handling, database authority and rate limits. Leave the existing login and signup UI work, account provisioning and unrelated lint issues alone. Do not edit new-abq.

## 2. Policy to implement

Use these proposed defaults in one typed server-side policy. Keep elapsed durations independent of local time zones and daylight saving changes.

| Area  | Current role       |       Idle timeout | Absolute lifetime from issuance |
| ----- | ------------------ | -----------------: | ------------------------------: |
| Club  | `user`             | 7 days (168 hours) |             30 days (720 hours) |
| Admin | `manager`, `admin` |         15 minutes |                        12 hours |

An eligible request moves only the inactivity deadline. The existing 30-day and 12-hour values become hard ceilings. No request can revive an expired session, even if the cookie is still present. Timeouts are inclusive at the deadline.

```text
lastActivity = lastActivityAt ?? createdAt
hardEnd      = min(expiresAt, createdAt + role.absoluteLifetime)
effectiveEnd = min(hardEnd, lastActivity + role.idleTimeout)
valid        = databaseNow < effectiveEnd
```

All existing checks for token, area, role, active account and revocation still apply. Evaluate validity **before** recording activity. Only a successful activity update can move the idle deadline. Do not calculate it from a client timestamp.

- **Club example.** Sign in at day 0, visit on day 6, and the next deadline becomes day 13. An uninterrupted series of visits through day 29 can extend access only to day 30. With no visit before day 7, sign-in is required on day 7.
- **Staff example.** Sign in at 08:00, visit at 08:12, and the new deadline is 08:27. A request at exactly 08:27 fails without another intervening visit. Continuous use through 19:59 still ends at 20:00.

### Why this differs from Abqrat

In new-abq at `3b60ba3`, `src/lib/server/models/session/session.bl.ts` extends a valid session with fewer than 15 days remaining to 30 days from the request. Its hook resends the same token. Repeated renewals can continue without an issuance-based ceiling. The helper named `rotateSessionForUser` creates a session without invalidating the prior one.

VOID should limit idle access, cap continuous access, restrict which requests count and check PostgreSQL directly. These are the specific improvements to verify. A stolen, still-valid token can also generate activity. The absolute deadline bounds that exposure. Neither sliding expiration nor a cookie flag proves a human is present.

## 3. Persistence and rollout

1. In [the Drizzle schema](../../../src/lib/server/db/schema/auth.ts), keep `createdAt` and `expiresAt` immutable after issuance. Add one nullable timezone-aware `lastActivityAt` column to `sessions`. Null means no qualifying activity since issuance. There is no need for a second token table, a role snapshot or an activity index for a lookup by unique token digest.
2. Generate and review a forward migration using `pnpm db:generate`. Keep the [existing migration order](../../SCHEMA.md#coordinated-cutover). Do not edit historical migrations. Never backfill existing rows with the deployment time. Fall back to each row's actual creation time. Older sessions may require immediate sign-in because past activity is unknown. Document this before rollout.
3. In [session CRUD](../../../src/lib/server/modules/session/session.crud.ts), use PostgreSQL time for issuance, lookup and activity writes. Use a consistent instant per decision, actual elapsed hours or minutes and full timestamp precision. Keep cookie expiry aligned with the stored absolute expiry. Avoid extending a legacy row beyond its original deadline.
4. Apply the additive migration before serving the new code in an approved deployment. Drain old instances during cutover. An old validator ignores the idle deadline and could accept idle-expired rows. Document a rollback that preserves the new check or revokes affected sessions before restoring the old validator. Do not apply migrations, provision accounts or deploy as part of this handoff.

## 4. Request flow and concurrency

### Validate once in the hook

- Preserve the order `sequence(handleParaglide, handleAuth)` in [hooks.server.ts](../../../src/hooks.server.ts). Use the existing normalized pathname and complete first segment. Keep route IDs, group names and `authPath` out of the decision. Preserve both English and Arabic URLs.
- Keep unrelated pages free of session imports. For Club or Admin, select only the area cookie. Missing or malformed tokens require no database query. A well-formed token goes through [resolveSession](../../../src/lib/server/modules/session/session.bl.ts) and one joined lookup with the new time predicates. Do not update activity just because a cookie arrived.
- Return only the existing `AuthContext` to `locals.auth`. Do not add expiry fields, tokens, hashes or a global user payload to page data. Keep the [dashboard](<../../../src/routes/(admin)/admin/+page.server.ts>) result empty and the [Club profile](<../../../src/routes/(auth)/club/profile/+page.server.ts>) limited to the member's own ID and name.
- Keep the existing localised 401, 403 and 503 behavior, private headers and noindex policy. Preserve the exact public auth exceptions. Invalid sessions clear only the matching cookie. A storage failure must not clear a potentially valid cookie or allow protected work. Keep downstream route errors and redirects outside session-error catches.

### Count deliberate activity only

Use an explicit opt-in at the protected operation boundary. For this iteration, count authorized top-level document visits to `/admin` and `/club/profile` in either language. Call the session service after the role guard and successful protected read, before returning data. For future protected mutations, record activity only with a successful authorized transaction. Keep event inspection in the SvelteKit layer and pass narrow server-derived inputs to business logic.

- Exclude public auth forms, login redirects, logout, recovery, failed authorization, missing routes, static assets, HEAD/OPTIONS, background polling, internal subrequests and speculative loads. Never add a heartbeat or renew an idle tab on a timer.
- [app.html](../../../src/app.html) enables hover preloading. In SvelteKit 3.5.3 a data request alone does not distinguish navigation from preload. Exclude `isDataRequest`, `isSubRequest` and `isRemoteRequest` from document activity. Exclude requests marked for prefetch and cross-site navigation. Use browser fetch metadata as an activity filter only. It must never grant access. Preserve normal same-origin document visits and direct visits without JavaScript.
- A client-only transition will not renew under this rule. Check existing protected links. Use SvelteKit's scoped full-navigation option on those links where a deliberate visit must count. Do not disable preloading site-wide. Document this trade-off. Avoid adding a public keep-alive endpoint.

### Update without resurrecting a session

Implement one narrow activity operation in session BL and CRUD. Use the validated session ID and user ID from trusted locals. Never accept these from a form. Keep normal validation read-only. Allow at most one additional guarded activity update per qualifying request.

1. Validate expiry, null revocation, user ID, active account, current role and allowed area **again as database write conditions**. Match the role originally authorized for this request. Use a fresh database timestamp after any lock wait. Never write a timestamp computed before a wait that crossed expiry.
2. Serialize competing updates safely. If taking row locks, use the same order as password reset, user then session. Advance `lastActivityAt` monotonically. Never overwrite revocation, change the hard deadline, insert a replacement row or recreate a missing session. Reuse an existing transaction where appropriate.
3. A zero-row result means the request lost authorization. Fail closed before returning protected data. A database exception is a service failure. Never launch a fire-and-forget update. Do not let two tabs roll activity backward or a delayed response restore an old cookie.
4. Keep privileged writes independently guarded in their own transaction. Updating activity is not authorization for a later mutation. Recheck the actor and session at the point of the write.

## 5. Cookies, token replacement and revocation

Keep the browser cookie valid only until the **absolute** deadline. The sliding deadline lives in PostgreSQL. Routine activity sets no cookie and produces no new token. This avoids competing renewal responses and prevents a stale renewal from overwriting a newer login or logout. After idle expiry a browser may still send the old cookie. Reject it server-side and clear it using the existing invalid-cookie handling. Never renew a missing or expired cookie.

- Keep separate Club and Admin cookie names and the [current cookie options](../../../src/lib/server/modules/session/session.bl.ts). Keep opaque 32-byte random tokens, SHA-256 storage digests, host-only production cookies, Secure, HttpOnly, SameSite=Lax and path `/`. No new environment secrets, refresh tokens, JWTs, Redis, browser storage or cross-request role cache.
- Successful sign-in and Club signup issue fresh tokens. If replacing a still-valid session during explicit reauthentication, revoke the old session and create the replacement atomically. Send the replacement only after commit. Ordinary activity never counts as fresh authentication. Do not implement a timer that issues extra tokens and silently leaves older tokens valid.
- Preserve [password reset](../../../src/lib/server/modules/auth/auth.bl.ts) revocation of all member sessions. Existing or future password, role and disablement changes must revoke all affected sessions in the same transaction. Require fresh authentication after a privilege change. Never transfer a Club session to Admin, or silently elevate a Manager session.
- Preserve single-session revocation for logout. Signing out of one area must leave the other alone. The browser logout routes are still pending. Do not expand this task into a new login, recovery or account-management interface.

## 6. Acceptance checklist

Follow repository approval rules before creating tests, test dependencies, fixtures, seeds or setup scripts. Use existing checks and authorized isolated environments. Report unavailable scenarios as unverified.

| Scenario                                                                     | Required result                                                                                                 |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Just before, at and just after both deadlines                                | A qualifying visit before the deadline can extend idle time. Equality and later requests fail.                  |
| Repeated activity through the hard limit                                     | Original creation time, hard expiry and cookie value never change. Reauthentication is required at the cap.     |
| Two tabs, reversed response order, lock wait across expiry                   | No lost revocation, time regression, duplicate session, stale replacement cookie or expired renewal.            |
| Reset, logout, disablement or role change racing activity                    | Revocation remains effective. The old token cannot regain access.                                               |
| Hover preload, public page, background call, wrong area or insufficient role | No activity write. No cross-area cookie changes.                                                                |
| Unavailable database during lookup or activity update                        | Localized 503, no protected payload, no false logout.                                                           |
| English and Arabic document visits with and without JavaScript               | Matching area and role rules, correct private headers and expected activity. Verify the full-navigation choice. |
| Existing row with null activity                                              | Original creation time controls inactivity. Migration grants no extra time.                                     |
| Response inspection                                                          | No raw credentials, token digests, session IDs or activity timestamps in serialized page data, reports or logs. |

Update [Step 03](03-sessions.md), [HANDOFF.md](HANDOFF.md), [SCHEMA.md](../../SCHEMA.md) and [PROJECT_STRUCTURE.md](../../../PROJECT_STRUCTURE.md) with actual behavior. Leave historical HTML reviews dated. Run `pnpm db:check`, `pnpm check`, `pnpm lint`, `pnpm build` and `graphify update .` after structural changes. Run focused Prettier and ESLint checks if the repository-wide command fails. Review tracked and untracked changes. Report the generated migration, rollout implications, verification results and remaining gaps.

## References

- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) covers idle and absolute deadlines, reauthentication, renewal races and privilege changes. The numeric choices above are VOID policy proposals.
- [SvelteKit hooks](https://svelte.dev/docs/kit/hooks), [RequestEvent](https://svelte.dev/docs/kit/@sveltejs-kit#RequestEvent) and [link options](https://svelte.dev/docs/kit/link-options) describe the server boundary and navigation behavior.
