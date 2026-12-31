# Error handling for VOID

Implementation guide for SvelteKit 3.5.3. See the [repository rules](../.agents/rules/error-handling.md).

## Decision

Let ordinary server loads throw typed business failures. Translate them once in the server `handleError` hook. Keep the decisions that require a form, cookies, a redirect target or a transaction next to the operation that owns them. Share the translation of a failure into a safe status and localized message across those boundaries.

The [Club profile](<../src/routes/(auth)/club/profile/+page.server.ts>) uses this flow.

```ts
import { getOwnProfile } from '#lib/server/modules/auth/auth.bl.js';
import { requireRole, recordDocumentVisit } from '#lib/server/modules/auth/guards.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const actor = requireRole(event, ['user']);
	const profile = await getOwnProfile(actor);
	await recordDocumentVisit(event, 'club', actor);
	return { profile };
};
```

A denied read stops before activity. A failed activity write stops before serialization. The dashboard follows the same ordering and returns an empty object. No page wrapper or per-route error mapping is necessary.

## Why this works in Kit 3

The [hook contract](https://svelte.dev/docs/kit/hooks#handleError) and [error categories](https://svelte.dev/docs/kit/errors) distinguish four server cases. The installed package confirms this in `types/index.d.ts`, `src/runtime/server/errors.js` and `src/runtime/server/page/index.js`. For a failed page load, Kit uses the transformed error’s status when rendering the error page.

| Kit kind     | Input                                                         | VOID policy                                                                                                  |
| ------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `app`        | An explicit Kit `error(...)`, including role guards           | Keep the safe status and message. Only put public fields in the original body.                               |
| `framework`  | Kit failures such as an unmatched route                       | Preserve the status. Localize common messages such as 404. Avoid reporting routine missing pages as crashes. |
| `validation` | Invalid remote function arguments                             | Return a generic localized 400. Keep raw issues private. This is separate from Superforms validation.        |
| `unknown`    | A thrown class such as `AuthError`, or any other thrown value | Recognize trusted domain classes, map known cases and sanitize everything else as 500.                       |

Kit merges the hook result over defaults. An omitted field from an existing app error can survive the merge. Never pass a cause, query, row or request object into `error()`, even in development. An arbitrary error with a `status` or `code` property has no authority to choose a response.

Redirects bypass the hook. Returned responses, successful action results and returned form failures do too. A hook cannot return a Superforms failure or perform a transaction rollback. A failure after bytes have streamed cannot change the sent HTTP status. Await authorization, sensitive reads and activity before returning.

## Lessons from new-abq

Reviewed the local checkout at `/home/xxskullxx/Documents/new-abq/src` with Graphify and source inspection. It installs Kit 2.69.3. VOID installs Kit 3.5.3.

| Reference under new-abq/src            | Useful idea                                                                                       | Adaptation for VOID                                                                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/server/errors/app-error.ts`       | Identify business failures explicitly and distinguish invalid credentials from a missing session. | Keep VOID’s small discriminated code union and `Throttled`. Add feature-specific types as needed. Keep HTTP status, localized copy and redirects out of business logic. |
| `lib/server/errors/error-handler.ts`   | Separate load behavior from form behavior.                                                        | Use Kit 3’s hook for loads. Preserve VOID’s Superforms root errors and retry header. Never forward arbitrary messages or development causes.                            |
| `routes/(admin)/admin/+page.server.ts` | An example of the shared handlers in use.                                                         | Its load still wraps the entire operation in a catch. That would retain the boilerplate and risk intercepting Kit control flow.                                         |
| `hooks.server.ts`, `hooks.client.ts`   | Separate server and navigation reporting.                                                         | Use the Kit 3 `kind` union. Omit raw exceptions, paths, user IDs and third-party analytics. Preserve VOID’s client initialization.                                      |

## Module boundaries

| Location                                                             | Responsibility                                                                                                               |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Auth errors](../src/lib/server/modules/auth/errors.ts)              | Keep dependency-light error types and stable codes. No Kit, database imports or translations.                                |
| `src/lib/server/errors/auth.ts`                                      | Pure, synchronous translation from trusted auth failures to public descriptions. Resolve Paraglide messages inside the call. |
| `src/lib/server/errors/handle.ts`                                    | Dispatch by Kit kind, apply feature translators, normalize unknown failures and call a safe reporter.                        |
| `src/lib/server/errors/report.ts`                                    | Emit a bounded set of diagnostic fields. No dependence on the application database.                                          |
| [Server hooks](../src/hooks.server.ts)                               | Export the handler alongside the unchanged Paraglide and auth sequence. Retain the direct auth response path.                |
| [Form adapter](<../src/routes/(auth)/form.server.ts>)                | Use the shared translation for allowed form failures, set headers and return Superforms errors.                              |
| [App types](../src/app.d.ts), [client hooks](../src/hooks.client.ts) | Declare public fields and handle browser navigation failures without importing server code.                                  |
| `src/routes/+error.svelte`, `src/error.html`                         | Render a localized page and an independent last-resort document.                                                             |

Keep translators independent of session services so a public 404 never imports the database or Argon2. Add a second feature translator only when another feature needs one. Avoid a global mutable registry.

## Public contract and mapping

Kit supplies numeric `status` and string `message` on `App.Error`. Augment it with optional `code` and `incidentId` in the existing global namespace. Define the public code union in a browser-safe file if shared. Optional fields allow existing `error(401, m.auth_required())` calls and framework fallbacks to keep working. Only expose codes the UI needs. A generic code must never reveal which credential, account or reset check failed.

| Condition                              | Status | Message or behavior                                              | Owner                      |
| -------------------------------------- | -----: | ---------------------------------------------------------------- | -------------------------- |
| Missing, expired or revoked session    |    401 | `auth_required`, clear only the invalid area cookie when present | Hook or activity guard     |
| Wrong role or inaccessible own profile |    403 | `auth_forbidden`                                                 | Guard or server error hook |
| Invalid credentials                    |    401 | `auth_credentials`                                               | Login form                 |
| Registration rejected                  |    400 | `auth_registration`                                              | Signup form                |
| Invalid or expired reset link          |    400 | `auth_reset`                                                     | Future reset form          |
| Invalid form fields                    |    400 | Existing localized field errors                                  | Superforms                 |
| Rate limit                             |    429 | `auth_retry` with seconds and `Retry-After`                      | Action or endpoint         |
| Known dependency outage                |    503 | `auth_unavailable`, preserve cookies                             | Owning boundary            |
| Unexpected defect                      |    500 | Generic localized message and optional incident ID               | Server or client hook      |

Implement a total switch over `AuthError.code` with a compile-time `never` check. Keep throttling separate because it carries retry metadata. Share the mapping but restrict which codes each boundary accepts. A reset failure in a profile load indicates a programming error. Return a generic 500 for that mismatch. Never translate every non-forbidden error to 503.

## Server handler

[Server hooks](../src/hooks.server.ts) export [handleError](../src/lib/server/errors/handle.ts) separately from `sequence(handleParaglide, handleAuth)`. The synchronous hook delegates unknown exceptions to `serverFailure`. Page reads accept 403 and 503. Direct session lookup accepts 503. Other thrown values receive a generic 500. The [reporter](../src/lib/server/errors/report.ts) absorbs its own failures so reporting cannot alter the response status. The hook has a literal fallback if localization fails.

## Storage failures

[authStorage](../src/lib/server/modules/auth/storage.ts) replaces the former catch-all `protectedOperation`. It recognizes missing database configuration, selected PostgreSQL availability codes, network failures and driver timeouts. It unwraps one Drizzle query error. All other exceptions propagate. Keep the database call or entire transaction inside this boundary so Drizzle can roll back. Parse the returned profile outside it. A broken projection is a 500.

## Boundaries that still need local handling

**Authentication middleware.** Keep the localized direct 401 and 503 responses, area-specific cookie serialization, private no-store headers and noindex policy. A returned `Response` bypasses error hooks. Catch only the session lookup. Reuse the outage translation and safe reporter there. For an unexpected lookup defect, use the same sanitized 500 policy with private headers and no cookie deletion. Keep `resolve(event)` outside the catch. Preserve the exact public exceptions and lazy imports. No global login redirect.

**Form actions.** Validate first and retain only the sanitized form for any failure. Keep the credentials in a separate local for the call. Catch only the service invocation. The `authFailure` helper uses the translator for known failures and rethrows everything else. Keep `setError` for root errors, `fail(400, { form })` for invalid fields and `setHeaders` for retry timing. Set cookies after commit and redirect outside the catch. If repeated action code grows, extract a typed helper for the invocation alone. Preserve both native and enhanced [form submissions](https://svelte.dev/docs/kit/form-actions).

**Endpoints.** Let Kit handle thrown errors when content negotiation meets the contract. For endpoints that promise JSON or require headers, return an explicit safe JSON response for known failures. Use the same descriptions. Never serialize the thrown object. Add an endpoint adapter when a real endpoint needs it.

**Client.** Keep the typed `HandleClientError` export beside the existing observer polyfill. Preserve safe app errors, localize framework failures and give unknown navigation failures a generic message. The client hook receives no remote validation branch and Kit skips already transformed server failures. Avoid duplicate reporting. Component rendering failures outside navigation need separate consideration, such as a local Svelte boundary around a recoverable widget.

## Presentation and diagnostics

- Add matching keys in [English](../messages/en.json) and [Arabic](../messages/ar.json) for not found, bad request, unexpected failure, home and support reference as needed. Preserve placeholder parity. Resolve locale per request. Use a safe literal fallback if locale setup itself fails.
- Use Kit 3’s `error` prop in the root error page. Render safe text, status, an optional reference in `<bdi>` and a localized home link. Provide one `main` with `id="main"` and `tabindex="-1"` for the root skip link, a descriptive heading and noindex metadata. Check inherited layouts before adding nested boundaries. Avoid database-dependent error pages.
- Provide a minimal static bilingual `src/error.html` with explicit language and direction for each message. Use the status placeholder and fixed safe copy. Root layout failures and direct middleware responses cannot rely on a rendered error component.
- Generate an independent incident ID with `crypto.randomUUID()` when reporting unexpected failures. Allow only the ID, status, known category, normalized method and route template. Drop raw URLs, route values, query strings, identities, cookies, headers, tokens, hashes, form data, validation issues, exception text, stacks, causes and SQL. Never spread the event or exception into logs. Keep reporting best-effort and nonthrowing. No new provider is required.
- Report unexpected failures once at the responsible boundary. Count recognized outages consistently across hooks and forms. Do not log routine 401, 403, 404 or validation failures as crashes. Keep any security audit requirements separate from crash diagnostics.

## Acceptance

Verify each case in both languages. Obtain approval before creating tests or fixtures.

| Scenario                                                         | Expected result                                                                                                                              |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Successful profile and dashboard                                 | Same payloads and activity rules. No error metadata on success.                                                                              |
| Denied guard or failed profile ownership                         | Correct 401 or 403. No activity or protected data.                                                                                           |
| Revocation during activity                                       | Matching cookie cleared, 401, no profile returned.                                                                                           |
| Lookup, profile, activity or limiter outage                      | Localized 503, no false logout, no sensitive payload.                                                                                        |
| Unexpected projection failure or thrown non-Error                | Generic 500, one safe report, no exception details.                                                                                          |
| Bad credentials, invalid fields, signup conflict, throttling     | Native and enhanced forms retain safe input, clear secrets and preserve statuses and retry header.                                           |
| Successful sign-in or redirect                                   | Original localized 303 and cookie behavior. No crash report.                                                                                 |
| Missing public route, protected unknown route                    | Public 404 and existing area authorization precedence. Private headers on protected responses.                                               |
| Direct SSR, JavaScript disabled, hydrated navigation and preload | Correct language, direction, error status and navigation. Preload never renews the session.                                                  |
| Broken reporter, locale initialization or root layout            | Safe fallback without recursion, exposed details or a second failure.                                                                        |
| Response and log review                                          | Inspect HTML, Kit data, JSON, action responses and logs for private fields. Verify the public incident ID matches only its sanitized report. |
