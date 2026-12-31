---
name: error-handling
trigger: glob
globs:
  - 'src/hooks*.ts'
  - 'src/lib/server/**/*.ts'
  - 'src/routes/**/*.ts'
  - 'src/routes/**/+error.svelte'
  - 'src/app.d.ts'
  - 'src/error.html'
---

# Error handling

- Keep ordinary loads linear. Guard first, await the protected read and any eligible activity, then return the public projection. Let failures reach the [server handler](../../src/lib/server/errors/handle.ts). Never catch a whole load or wrap `resolve(event)` to translate errors.
- Throw typed domain failures from business logic. Extend the [auth mapping](../../src/lib/server/errors/auth.ts) exhaustively or add a feature translator. Keep translations request-local. Treat arbitrary thrown values as private. Never use their message, status or code as a public response.
- Use [authStorage](../../src/lib/server/modules/auth/storage.ts) around database calls or complete transactions. Let transactions roll back before classifying known outages. Keep parsing and unrelated work outside. Unknown defects remain 500. Never delete a session cookie on storage failure.
- In Kit 3, handle `app`, `framework`, `validation` and `unknown` separately. Keep both hooks nonthrowing. Kit merges app error fields, so pass only public data to `error()`. Preserve redirects and expected HTTP errors. Keep server-only code out of client hooks.
- Catch narrowly when handling forms, response headers or direct middleware responses. Returned failures bypass the hook. Preserve [Superforms](superforms.md) validation, scrub secrets before failure, set retry headers on 429 and rethrow unrelated errors. Keep protected responses private and noindex.
- Report 500 and 503 once with the [incident reporter](../../src/lib/server/errors/report.ts). Allow only an independent incident ID, status, normalized method and route template. Never log or serialize raw errors, stacks, causes, SQL, identifiers, URL values, headers, cookies or request bodies.

**Verify** localized SSR and navigation, safe fallback rendering, form statuses, redirects, cookie isolation, and sanitized responses and diagnostics. Follow the [acceptance checklist](../../docs/error-handling.md#acceptance) and [repository approval rules](../../AGENTS.md#tests-and-setup).
