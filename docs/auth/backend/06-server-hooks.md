# 06 · Agent prompt for the VOID server hooks refactor

Implement this refactor in `/home/xxskullxx/Documents/void`. Work through verification and report the result. The authentication backend already exists. Your assignment is to isolate localization from authentication and authorization, and restore protection for the existing dashboard.

## Inspect before editing

1. Run `git status --short`. Preserve all local edits, including untracked backend files and the PhoneInput preview. Read [AGENTS.md](../../../AGENTS.md), [PROJECT_STRUCTURE.md](../../../PROJECT_STRUCTURE.md), [the backend handoff](HANDOFF.md) and the applicable rules for Svelte, imports, architecture, routing, localization, SSR and SEO.
2. Run `graphify query "hooks.server.ts paraglideMiddleware resolveSession requireRole"` and verify the results in source. Keep the [server hook](../../../src/hooks.server.ts) as the single entry point. Preserve the original Paraglide function.
3. Before editing, use Svelte MCP `list-sections`, then `get-documentation` for `kit/@sveltejs-kit-hooks`, `kit/hooks` and `kit/auth`. Check the installed SvelteKit 3 types and [sequence documentation](https://svelte.dev/docs/kit/@sveltejs-kit-hooks#sequence). Each call to `resolve(event)` enters the next handler. Response processing and HTML transformations unwind in reverse order.

## Implement two handlers

Keep `src/hooks.server.ts` as the entry point. Import `sequence` and the `Handle` type from `@sveltejs/kit/hooks`. Export the handlers in this exact order.

```ts
export const handle = sequence(handleParaglide, handleAuth);
```

### 1. Paraglide

Restore the original `handleParaglide` function unchanged. Preserve the localized request on a copy of the event and the existing HTML language and direction replacements. Keep authentication, authorization and response-header logic outside this function. Leave `src/hooks.ts`, `src/hooks.client.ts` and generated Paraglide files untouched.

### 2. Authentication and authorization

Define `handleAuth: Handle` directly in `src/hooks.server.ts`.

- Initialize `event.locals.auth = null`. Read `unlocalizedPath(event.url)` once and match the first complete segment for Club and Admin. Keep the path local to this handler.
- Skip session imports for unrelated public pages. For Club and Admin, use native `event.cookies` and the matching name from [the session module](../../../src/lib/server/modules/session/session.bl.ts). Resolve a presented token once. Clear invalid cookies even on a hook-level denial. Missing or malformed cookies require zero queries.
- Catch only session resolution failures. Return a localized 503 on storage failure. Keep downstream `resolve(event)` outside that catch so route errors and redirects retain their meaning.
- Set `Cache-Control: private, no-store` and `X-Robots-Tag: noindex, nofollow` on Club and Admin responses, including denials and unavailable responses. Handle immutable headers without losing status, body, cookies or redirect locations. Leave public response headers alone.

In the same handler, authorize using the normalized path and trusted `event.locals.auth`. Do not read cookies or query the database again.

- Require `manager` or `admin` for the existing dashboard and default future administrative routes to protected access. Reuse the existing area role policy. Reserve the exact administrative login route for public access once it exists.
- Preserve `requireRole(event, ['manager', 'admin'])` in [the dashboard server load](<../../../src/routes/(admin)/admin/+page.server.ts>). Keep [guards](../../../src/lib/server/modules/auth/guards.ts) for operation-specific roles. Session lookup already filters roles by area.
- Until login pages exist, return a localized 401 for anonymous protected page requests. Never redirect to a missing route. Anonymous protected mutations and endpoints receive 401, while an authenticated actor with an insufficient role receives 403. Deny before invoking the protected handler. Preserve private headers on these responses.
- Document the future route policy in [HANDOFF.md](HANDOFF.md). Once login pages exist, redirect anonymous protected page visits to the localized login and signed-in login visitors to their own area's landing page. Club login, signup and recovery instructions stay public. Reset requires a valid token. Club profile requires `user`. Logout remains POST-only. Do not build future pages, speculative role tables or redirect loops in this task.

## Boundaries

Preserve the existing PhoneInput preview markup. Restoring the guard makes that preview inaccessible to anonymous visitors. Do not add a development bypass. Keep rate limiting in the existing authentication use cases. Leave password handling, session lifetimes, cookies, database schema and dependencies unchanged. Do not create tests, fixtures, seeds, bootstrap commands or migration files. Do not modify installed UI components, provision accounts, apply migrations or deploy.

## Verify and hand off

- Inspect `/`, `/ar`, `/menu` and `/ar/menu` for unchanged SSR, language and direction. Check anonymous `/admin` and `/ar/admin` for localized denial, private headers, no dashboard markup and no redirect to missing pages.
- With existing authorized sessions only, verify Admin and Manager access, Club cookie isolation, expired or revoked session handling and insufficient-role denial. Report unavailable scenarios as pending. Never print cookie values or credentials.
- Update the project map and relevant architecture rule with the hook order and route-guard responsibilities. Update the handoff to reflect actual behavior. Run `pnpm check`, `pnpm lint`, `pnpm build` and `graphify update .`. Isolate unrelated failures with focused formatting and lint checks. Check Markdown links and review all changed and untracked paths.
- Return a concise summary of files changed, observed route behavior, check results and remaining limitations. Explicitly report whether authenticated access was verified.
