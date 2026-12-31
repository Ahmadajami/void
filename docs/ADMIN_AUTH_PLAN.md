# Admin authentication plan

> Superseded for role policy and implementation. See the [three-role backend handoff](auth/backend/HANDOFF.md). The original plan below is historical.

## Starting point

The [initial migration](../drizzle/20261227154132_operator_access/migration.sql) is applied to Neon. It created the five [access tables](../src/lib/server/db/schema/auth.ts). No Owner has been created. The [admin shell](../src/lib/components/app/AdminShell.svelte) currently displays a public placeholder. Keep private data and operations out of that placeholder until server authorization is in place.

Follow the [product requirements](../VOID_DISCOVERY.md), [permission list](PLAN.md#staff-access) and [schema](SCHEMA.md). Keep the existing request-time SSR behavior. Use the [Drizzle client](../src/lib/server/db/index.ts) in server-only modules. Use synthetic records and separate credentials in preview.

## Route decisions

Use one route tree for English and Arabic. This plan separates sign-in from the dashboard so visitors never see the sidebar before authentication.

| English         | Arabic             | Behavior                                                                                        |
| --------------- | ------------------ | ----------------------------------------------------------------------------------------------- |
| `/admin/login`  | `/ar/admin/login`  | Show the sign-in form or redirect a signed-in operator to the dashboard.                        |
| `/admin`        | `/ar/admin`        | Redirect anonymous visitors to localized sign-in. Show a permitted starting view for operators. |
| `/admin/logout` | `/ar/admin/logout` | Accept POST only, revoke the session and redirect to localized sign-in.                         |
| `/admin/staff`  | `/ar/admin/staff`  | Restrict staff administration to the Owner.                                                     |

Keep `noindex,nofollow` in the outer admin layout and exclude all admin routes from the sitemap. Move the shell and dashboard into an internal `(protected)` route group without changing their URLs. Keep shell navigation based on the unlocalized URL path. Give login its own main landmark and skip target. Keep private responses `private, no-store`.

## Implementation sequence

### 1. Credentials and first Owner

- Implement Argon2id hashing and verification in `src/lib/server/auth/password.ts` using a maintained Node-compatible library. Test the production runtime on Vercel.
- Define a consistent operator login normalization rule for provisioning and login. Keep member phone identities separate. Never normalize passwords.
- Add a private setup command that reads the password from a hidden prompt. Confirm the target environment without printing credentials. Serialize setup attempts in a transaction, refuse a second bootstrap and create the account, Owner profile and audit record atomically. Never ship a default password or public registration route.

### 2. Sessions and authorization

- In `session.ts`, generate a random opaque token and store only its digest. Use an HTTP-only, SameSite=Lax cookie with path `/` and Secure on HTTPS. Start with a proposed 12-hour absolute lifetime. Align cookie and database expiry.
- Resolve the session, active account, operator profile and current grants together. Reject expired or revoked sessions, disabled accounts and member identities. Clear invalid cookies. Revoke sessions on logout, account disablement and password reset.
- Type the request identity in `src/app.d.ts`. Extend the [server hook](../src/hooks.server.ts) inside the existing Paraglide flow. Preserve the localized request and HTML direction. Match the admin URL segment after locale removal, explicitly allow sign-in, and avoid database reads on anonymous public pages.
- Implement `requireOperator`, `requireOwner` and `requirePermission` using the [permission enum](../src/lib/server/db/schema/auth.ts). Check every protected load, action and endpoint independently. Redirect anonymous page requests to login, reject unauthenticated mutations with 401 and deny insufficient privileges with 403. Fail closed on database errors.

### 3. Sign-in and logout

- Follow the [form rules](../.agents/rules/superforms.md). Add a localized Zod schema, route-local LoginForm, server load and POST action. Support native submissions and progressive enhancement. Use username and current-password autocomplete.
- Rate-limit attempts across function instances before expensive password verification. Choose shared storage within the deployment budget. Use generic localized credential errors and remove passwords from every returned form. Keep secrets out of logs, analytics and audit records.
- Issue a fresh session on success and redirect with 303 to the localized dashboard. Use a POST endpoint for logout. Preserve SvelteKit origin checks and update request locals when session state changes.

### 4. Dashboard and Staff access

- Return only safe display fields and permitted navigation from the protected layout. Start order-enabled operators at reference lookup once available. Otherwise show permitted actions or an access-pending message with logout.
- Only the Owner can provision Staff, grant or revoke permissions and disable accounts. Start Staff with no grants. Check the actor and target on the server. Write each sensitive change and its audit entry in one transaction. Exclude secrets and guest contact details.
- Verify that revoking a grant blocks the next protected request even if an old tab still displays the control. Keep paid-order corrections, purchase history and points adjustments independent.

## Release checks

- Exercise first-run setup, repeated setup and concurrent attempts against an isolated database. Confirm one Owner and no partial records.
- Test anonymous, member, disabled, expired, revoked, zero-grant Staff, limited Staff and Owner requests. Include direct POSTs, forged permission fields and cross-origin submissions. Verify logout prevents cookie reuse.
- Test both locales with JavaScript enabled and disabled, including keyboard navigation, focus, error announcements, language switching, back navigation and redirects. Inspect HTML, action responses, cache headers and logs for secrets.
- Run `pnpm db:check`, `pnpm check`, `pnpm lint` and `pnpm build`. Isolate existing lint failures. Verify preview with synthetic accounts before provisioning the live Owner. Update the [project map](../PROJECT_STRUCTURE.md) and refresh Graphify after implementation.
