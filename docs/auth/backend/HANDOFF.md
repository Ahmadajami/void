# VOID backend handoff

Steps 01–07 provide server operations and protect the dashboard. [Admin login](<../../../src/routes/(auth)/admin/login/+page.server.ts>) and [Club signup](<../../../src/routes/(auth)/club/signup/+page.server.ts>) have server loads and default POST actions. [Club profile](<../../../src/routes/(auth)/club/profile/+page.server.ts>) has a guarded server load for the signup destination. The [Club login](<../../../src/routes/(auth)/club/+page.server.ts>), bilingual forms, profile and [area-specific POST logout](<../../../src/routes/(auth)/logout.server.ts>) are wired. Recovery and reset pages remain open. See [Step 05](05-integration.md) and the [migration checkpoint](../../SCHEMA.md#coordinated-cutover).

## Import map

- `#lib/schemas/auth/auth.schema.js` exports `signupSchema()`, `loginSchema()`, `adminLoginSchema()`, `resetPasswordSchema()`. For each, use the corresponding PascalCase stem plus `Schema`, `Input` or `Data` for schema, raw or parsed types. Resolve factories per request. The shared `profileSchema` yields `Profile = { id: string, name: string }` with UUIDv4/v7 support.
- `#lib/server/db/schema/index.js` exports `userRole`, `UserRole`, `users`, `sessions`, `passwordResetTokens`, `auditLogs`, `authRateLimits`.
- `#lib/server/modules/session/session.bl.js` exports `AuthArea = 'club' | 'admin'`, `AuthContext = { userId: string, sessionId: string, role: UserRole, name: string }`, `IssuedSession = { token: string, expiresAt: Date, auth: AuthContext }`. Internal operations are `createSession(tx, user, previous)`, `resolveSession(token, area)`, `revokeSession(token, area)`, `revokeUserSessions(tx, userId)`. Malformed tokens skip storage. Invalid sessions resolve to null.
- `#lib/server/modules/auth/security.js` provides `hashPassword(password): Promise<string>`, `verifyPassword(encoded, password): Promise<boolean>` and `validToken(token): boolean`. New passwords require matching confirmation and 15–128 Unicode code points. Preserve password input exactly. Normalize Syrian numbers including Arabic digits to E.164 and trim and lowercase 3–64 character ASCII usernames.
- Import the following use cases from `#lib/server/modules/auth/auth.bl.js`. Call signup, login and reset directly from SvelteKit request handlers with validated data. Do not pass an IP or call a second limiter in hooks or routes. Business logic calls `enforceRateLimit(operation, identity)` once. The server service uses `getRequestEvent()` and the IP plugin from `sveltekit-rate-limiter`. A separate identity plugin checks the normalized phone, username or reset digest. Both checks use the same PostgreSQL transaction and return the longest applicable retry time through `Throttled`. The limiter uses its default SHA-256 keys without an environment secret. When switching from the old keyed format, each budget starts fresh and old rows expire through normal cleanup.

```ts
type IssuedReset = { token: string; expiresAt: Date };
declare function registerUser(data: SignupData): Promise<IssuedSession>;
declare function loginUser(data: LoginData, previous: AuthContext | null): Promise<IssuedSession>;
declare function loginAdmin(
	data: AdminLoginData,
	previous: AuthContext | null
): Promise<IssuedSession>;
declare function getOwnProfile(actor: AuthContext): Promise<Profile>;
declare function issueMemberReset(actor: AuthContext, memberId: string): Promise<IssuedReset>;
declare function resetMemberPassword(token: string, data: ResetPasswordData): Promise<void>;
```

- `#lib/server/modules/auth/guards.js` exports `requireAuth(event): AuthContext` and `requireRole(event, allowedRoles: readonly UserRole[]): AuthContext`. Guard every protected load, action and endpoint. Missing authentication gives 401 and insufficient role gives 403.
- Import `sessionCookies`, `sessionCookieOptions` and `revokeSession` from `#lib/server/modules/session/session.bl.js`. Choose the area from the route. Use `event.cookies` directly. Production names are `__Host-void-club` (30 days) and `__Host-void-admin` (12 hours). Development uses `void-club` and `void-admin`. Keep SvelteKit's HttpOnly and SameSite=Lax defaults, Secure in production, path `/` and no Domain.
- Pass the area’s trusted `event.locals.auth` as `previous` to login. Credential verification precedes atomic revocation and replacement. After successful login or signup commits, use `event.cookies.set(sessionCookies[area], session.token, { ...sessionCookieOptions, expires: session.expiresAt })` and assign `event.locals.auth = session.auth` before redirecting. In the POST logout handler, read the area's token via `event.cookies.get(sessionCookies[area])`, await `revokeSession(token, area)` if present, call `event.cookies.delete(sessionCookies[area], sessionCookieOptions)` and set `event.locals.auth = null`. Preserve the other cookie.
- `#lib/server/modules/auth/errors.js` exports `Throttled` with code `throttled` and numeric `retrySeconds` (429, Retry-After and `auth_retry`), and `AuthError` with codes `invalid_credentials`, `registration_rejected`, `invalid_reset`, `forbidden`, `unavailable`. Use generic localized messages `auth_credentials`, `auth_registration`, `auth_reset`, `auth_forbidden` (403), `auth_unavailable` (503). Preserve framework errors and redirects.

## Request handling

The [server hook](../../../src/hooks.server.ts) runs `handleAuth` after Paraglide. It uses `unlocalizedPath(event.url)` once for both locales, matches the first path segment, reads the area's cookie and validates a presented session once. Only the identity goes into `locals.auth`. The policy also covers unknown subpaths under Admin and Club, so anonymous requests outside the public list receive 401 before route resolution. Unrelated routes skip session imports. Club and Admin responses carry `Cache-Control: private, no-store` and `X-Robots-Tag: noindex, nofollow`, including localized storage failures (503).

Admin routes require Manager or Admin by default, with only the exact `/admin/login` reserved for public access. The dashboard load repeats the role guard. Anonymous dashboard and profile document GETs receive a localized 303. Other protected requests receive 401. Session lookup treats invalid, expired, revoked and wrong-area sessions as anonymous. A trusted actor lacking the required role receives 403. Keep guards on every protected load, action and endpoint.

[Sliding sessions](03-sessions.md#sessions) require a fresh sign-in after 7 idle days or 30 total days for Club and 15 idle minutes or 12 total hours for staff. The cookie keeps the absolute expiry. Only successful dashboard and own-profile loads opt into `recordDocumentVisit` after the role guard and read. A failed activity check clears only that area and returns 401. Storage errors return localized 503 without clearing the cookie.

Only top-level GET navigations marked as documents with same-origin or direct Fetch Metadata count, including with JavaScript disabled. Missing metadata, cross-site visits, speculative requests, Kit data loads, remote calls and subrequests never extend access. Metadata cannot authorize access. Use `data-sveltekit-reload` on protected links as on the dashboard and language switcher. Client-only navigation and hover preload cannot reliably be distinguished in Kit 3.5.3. Neither renews access.

Privileged mutations must recheck the actor and session inside their own transaction. In `issueMemberReset`, lock the verified member first, then call `requireCurrentSession(tx, actor, 'admin')` to lock and revalidate the Admin and session before writing. This operation does not count as a visit. Any future mutation activity update must commit with the authorized change. See [cutover and rollback](../../SCHEMA.md#coordinated-cutover).

## Error handling

Let typed failures escape ordinary loads. [Auth storage](../../../src/lib/server/modules/auth/storage.ts) classifies known outages as unavailable. Unexpected defects receive a sanitized 500. Direct session lookup failures reuse the [server handler](../../../src/lib/server/errors/handle.ts) and keep private headers and existing cookies. The [form adapter](<../../../src/routes/(auth)/form.server.ts>) takes the cause, sanitized form, event and expected rejection code. Keep redirects outside the catch. See [error handling](../../error-handling.md).

## Form actions

Admin login accepts `username` and `password`. Club signup accepts `name`, `phone`, `password` and `confirmPassword`. Club login accepts `phone` and `password`. All three return `form` for Superforms and clear password values before returning validation or service failures. Use the form's root errors for service messages. Successful POSTs and authenticated GET visitors receive a localized 303 to the appropriate landing page. Signed-in Club signup still redirects. No public route creates a Manager or Admin.

An explicit Club or Admin login POST verifies credentials even when signed in. Keep the signed-in login redirect limited to GET so a failed native POST can render its errors. Replacing a session requires revoking the presented row in the same transaction. If concurrent sign-ins present the same session, only one can replace it. The losing request returns a generic credentials error and sends no session cookie. Other devices and the other area are unaffected.

## Route contracts

Redirect anonymous protected page visits to the matching localized login. Keep 401 for anonymous protected mutations and endpoints. Redirect signed-in login visitors to their own localized landing page (`/admin` or `/club/profile`). The hook already allows the exact Club login, signup, recovery and reset pages. Validate the reset token in the reset action. Require the `user` role for profile and POST for logout.

Build equivalent English and /ar routes. Keep fixed localized destinations and private, no-store responses. Use Superforms with server-side zod4 validation. Remove password and confirmation from every failure. Never serialize sessions, context, tokens or hashes.

| Route                          | Behavior                                                                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| /club/signup and /club         | Register or log in, set Club session, then 303 to /club/profile.                                                                          |
| /club/profile                  | Require user and return only the own profile.                                                                                             |
| /admin/login                   | Allow anonymous access outside AdminShell. Set admin session and 303 to /admin.                                                           |
| /admin                         | Require manager or admin. Redirect anonymous document visits to login. Retain mutation and endpoint 401/403.                              |
| /club/logout and /admin/logout | POST logout for the matching area then 303 to /club or /admin/login.                                                                      |
| /club/recovery and /club/reset | Show manual instructions. Validate the raw token separately in trusted transport, never in form data. Reset once and require fresh login. |

An Admin must verify the WhatsApp sender against the selected verified member before issuing a link. Validate the selected UUID with z.uuid(). For uncertain identity leave the account unchanged and request in-person review. Name and birthday are insufficient. Return the 15-minute token once only to the trusted delivery boundary. Exclude it from logs, analytics, page data and referrers. No automated delivery, phone verification process or privileged recovery is supplied.

First Admin provisioning requires separate approval. Future Admin-only management must protect the final active Admin and revoke sessions atomically on role changes, disablement and credential changes. Retire the legacy Owner command in scripts/create-owner.mjs, tests/auth.test.mjs separately. The [cleanup record](../../cleanup-plan.md) tracks archived previews and legacy plans. Earlier role descriptions in PLAN.md are historical.
