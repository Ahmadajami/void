# 05 · SvelteKit integration and handoff

Read the [backend agent prompt](README.md). Requires Steps 01–04. Own server integration, the existing dashboard guard, documentation and the final backend handoff. Read the [Svelte rules](../../../.agents/rules/svelte.md), [routing rules](../../../.agents/rules/routing-layout.md), [localization rules](../../../.agents/rules/localization.md) and [SSR rules](../../../.agents/rules/prerendering.md).

## Request boundary

1. Type `App.Locals.auth` as `AuthContext | null` in [app.d.ts](../../../src/app.d.ts). Extend [the existing hook](../../../src/hooks.server.ts) inside the Paraglide request flow. Preserve the localized request copy, language, direction, origin checks and SSR. Use `unlocalizedPath(event.url)` for both locales. Avoid eager database imports on unrelated public pages.
2. Read the matching name from `sessionCookies` using `event.cookies.get`. Production uses `__Host-void-club` and `__Host-void-admin` with Secure, HttpOnly, SameSite=Lax, path `/`, no Domain and exact database expiry. Development uses unprefixed names. Skip session queries when absent, clear invalid cookies and return a localized 503 on storage failure.
3. In future login and POST logout handlers use `event.cookies.set` and `event.cookies.delete` directly. Revoke the presented session before clearing it on logout. Keep locals consistent and preserve the other area's session. Never serialize tokens, session IDs or private context in page data.
4. Export `requireAuth(event)` and `requireRole(event, allowedRoles)` from the auth module's `guards.ts`. Return the trusted actor on success. Use explicit allowlists, 401 for missing authentication and 403 for insufficient privileges. Every protected load, action and endpoint must guard itself. A layout or hidden control alone does not protect data.
5. Add a server load to the [existing admin page](<../../../src/routes/(admin)/admin/+page.svelte>) requiring `admin` or `manager`. Block unauthorized rendering before the shell is sent. Until the login route exists, return a localized 401 for anonymous page visits. Do not redirect into a missing route. Keep authentication and protected responses `private, no-store`, including failures. Preserve admin noindex and sitemap exclusion.

## Handoff to the route agent

Include an import map and exact result types for signup, both logins, profile, logout, recovery, guards and cookies. Record the following integration contract. Do not create these new pages in this backend assignment.

| Future route                    | Server behavior                                                                                                 |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `/club/signup`, `/club`         | Validate with Superforms, call the matching use case, set Club cookie and 303 to the localized profile.         |
| `/club/profile`                 | Require User and load only that user's safe profile.                                                            |
| `/admin/login`                  | Allow anonymous access outside AdminShell. Set administrative cookie and 303 to the localized dashboard.        |
| `/admin`                        | When login exists, redirect anonymous page requests there. Keep mutation and endpoint failures as 401/403.      |
| `/club/logout`, `/admin/logout` | POST only. Revoke, clear the relevant cookie and redirect to the area's localized login.                        |
| `/club/recovery`, `/club/reset` | Manual instructions and single-use password reset. Keep tokens out of page data, logs, analytics and referrers. |

Preserve equivalent `/ar` routes. Use fixed localized destinations. Scrub passwords and confirmations from every form failure. Map throttles to 429 with retry guidance, and storage failures to 503. Keep role assignment, suspension and last-Admin protection in the future management assignment. Such operations must enforce Admin-only access, protect the final active Admin and revoke affected sessions atomically.

## Completion checklist

- Run `pnpm db:check`, `pnpm check`, `pnpm lint` and `pnpm build`. Isolate unrelated failures with focused Prettier and ESLint runs. Check changed Markdown links and formatting. Review tracked and untracked files.
- Where an authorized local environment is available, inspect anonymous English and Arabic dashboard responses, cache headers and unaffected public routes. With existing authorized accounts only, check role isolation, revoked and expired sessions, replayed resets and independent cookies. Record unavailable scenarios as pending. No new test files or fixtures.
- Update [PROJECT_STRUCTURE.md](../../../PROJECT_STRUCTURE.md) and follow the [current role policy](HANDOFF.md). The [cleanup record](../../cleanup-plan.md) covers retired plans. Run `graphify update .`. List obsolete references, including the old Owner script, tests, for separate cleanup.
- Report migration application status, existing account review, private configuration, first Admin provisioning and missing route/UI work separately. Do not claim authentication is live or fully verified based on local compilation.
