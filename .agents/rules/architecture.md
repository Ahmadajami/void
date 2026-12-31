---
name: architecture
trigger: glob
globs:
  - 'src/lib/**/*.ts'
  - 'src/routes/**/*.ts'
  - 'src/hooks*.ts'
---

# Data and module boundaries

- Keep page-specific code near its route. Move shared behavior to `src/lib` when consumers need the same contract. Keep site origin and locale URL construction in `src/lib/site.ts`.
- Keep VOID in one SvelteKit application. Group backend code by feature under `src/lib/server/modules/<feature>/`. Add files as responsibilities appear. Keep simple presentation-only loads local.
- Keep server-only work in server entry points or `src/lib/server/`. Validate external input at the boundary. Enforce any required permissions on the server and return only public fields. Never log credentials or tokens.
- Follow the [error handling rules](error-handling.md) for typed failures and SvelteKit control flow. Avoid broad catches that swallow framework control flow. Translate user-visible failures and keep diagnostic details private.
- Keep request data out of module-level mutable state. Build-time output is public and shared across visitors.

## Loading route data

Choose the narrowest scope for a [load function](https://svelte.dev/docs/kit/load). Use a page for one screen and a layout for data shared by its descendants. Import the corresponding type from `./$types`.

| Scope  | Universal                   | Server only                              |
| ------ | --------------------------- | ---------------------------------------- |
| Page   | `+page.ts` · `PageLoad`     | `+page.server.ts` · `PageServerLoad`     |
| Layout | `+layout.ts` · `LayoutLoad` | `+layout.server.ts` · `LayoutServerLoad` |

For every page and layout `load`, both universal and server-only, use the matching type above on `export const load`. Use an arrow function with a block body. Add `async` only when the load itself uses `await`. Assign returned data to named local `const` variables and use an explicit `return` with object shorthand. Avoid implicit object returns such as `() => ({ ... })`.

```ts
import { m } from '#lib/paraglide/messages.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const categories = [
		{ id: 'coffee', name: m.home_coffee(), description: m.home_mix() },
		{ id: 'snacks', name: m.home_snacks(), description: m.home_order() },
		{ id: 'shisha', name: m.home_shisha(), description: m.home_flavor() }
	];
	return { categories };
};
```

See the [homepage load](<../../src/routes/(app)/+page.server.ts>) for form initialization and the [typed server example](superforms.md) for the corresponding load and action.

- Use server loads for cookies, locals, private credentials and database access. Return only browser-safe, serializable data. Keep writes in [actions](superforms.md) or endpoints.
- Universal loads run during SSR, again during hydration and in the browser on later navigations. Use the event's `fetch`. When both files exist at one level, the server runs first. The universal load receives its result as `data` and must return any fields the component still needs.
- Layout data flows into descendant `data` props automatically. Deeper keys override earlier ones. Inside a load, use `await parent()` only when ancestor data is needed. Start independent requests first to avoid serial waits.
- Read route inputs such as `params.slug` or `url.searchParams.get('q')` during the load so Kit tracks changes. A rerun updates props and can reuse the component. Read `data` directly or use `$derived` for computed values.

**Verify** endpoint status, content type and output. Exercise invalid input when applicable and inspect rendered data for private fields.

## Authentication and authorization

- Keep credential checks and permission decisions in typed server services. Keep database writes separate from route input parsing. Accept narrow inputs and derive identity types from the Drizzle schema.
- Run `handleParaglide` before `handleAuth` in [hooks.server.ts](../../src/hooks.server.ts). Read `unlocalizedPath(event.url)` once and match the first complete path segment. Keep the path local to the hook. Keep route IDs and layout group names out of access rules. Use native `event.cookies` with shared session cookie names. Load session code only for Club and Admin, and keep responses private even on denial. Authorize from trusted locals and keep [role guards](../../src/lib/server/modules/auth/guards.ts) at each protected operation.
- Resolve an unrevoked, unexpired session and the active user’s current role together once per request. Require authorization in every protected load, action and endpoint. Never accept roles from form data as the caller's authority.
- Write sensitive changes and their audit entries in the same transaction. Return only display fields to the client. Keep raw tokens, password hashes and database errors out of responses and logs.

## Backend modules

Follow the dependency direction `route → feature.bl.ts → feature.crud.ts → PostgreSQL`.

- **Route** — Validate params, query strings, forms and JSON. Get the trusted actor from request locals, enforce the route guard, call business logic and translate typed failures into localized responses. Cookies, redirects and HTTP status codes belong here. Keep routes free of Drizzle queries.
- **Business logic** — Give exported use cases explicit return types. Accept narrow validated inputs and a separate trusted actor. Check resource ownership and permissions, enforce business invariants and own transaction boundaries. Pass the same transaction through all writes and audit records. Share a feature's public use cases across modules. Keep SvelteKit request objects out of business logic.
- **CRUD** — Accept the existing `DbClient` for reusable queries and `Tx` for transaction-only writes. Select explicit columns, scope queries to authorized records and avoid per-row queries. Use parameterized Drizzle expressions and narrow `.returning({ id: table.id })` projections. Keep form validation, UI messages and permission policy out of CRUD.
- **Adapters** — Keep external integrations under `src/lib/server/services/`. Keep private feature helpers beside their callers. Pass only what each operation needs. Map expected domain failures to typed results and let unexpected failures reach sanitized server error handling.

## Shared Zod 4 contracts

Define browser-safe contracts once in `src/lib/schemas/<feature>/*.schema.ts`. Follow the [Superforms rules](superforms.md) for localized form factories. Never import database tables, server modules or private environment settings here, even to derive a response shape.

- Share field validators between input and output where the semantics match. Define separate object allowlists for each operation and audience. For mutations, explicitly map writable fields and derive actor, ownership and privileges on the server. Never spread a request into an insert or update.
- Use `z.input<typeof schema>` for values before parsing and `z.output<typeof schema>` for validated values. For factories use `ReturnType<typeof factory>` as the schema type. Pass validated Superforms data to business logic without repeating transforms. Client validation is optional enhancement. Server validation is mandatory.
- For standard loads use explicit safe projections and generated `PageData` or `LayoutData`. Add a shared response schema for JSON endpoints, independently consumed payloads or real serialization changes. Parse the projected result before sending and validate untrusted JSON at consumption. Treat malformed server output as an internal error. Never return raw rows or echoed secrets, including failed form data.
- Derive persistence types from Drizzle in server modules. Keep wire types derived from Zod. Use ISO strings for JSON timestamps and explicit server mapping from database dates. Accept existing UUIDv4 and new UUIDv7 references using `z.uuid()`.

Example for an authenticated member editing their own display name. The route gets the account ID from the session. Only the response includes the ID.

```ts
import { z } from 'zod';

const name = z.string().trim().min(1);
export const renameInput = z.strictObject({ name });
export const profileOutput = z.strictObject({ id: z.uuid(), name });

export type RenameInput = z.output<typeof renameInput>;
export type ProfileOutput = z.output<typeof profileOutput>;
```

For a JSON endpoint, validate with `renameInput.safeParse(body)`, pass the successful result's `data` to the use case and send `json(profileOutput.parse({ id: profile.id, name: profile.name }))`. Add a localized factory when using the input in a form.

## PostgreSQL 18 identifiers and time

- Use [primaryId()](../../src/lib/server/db/schema/columns.ts) for every independently generated primary key. PostgreSQL supplies native `uuidv7()`. Omit IDs from inserts and use `.returning()` when a generated value is needed. No `defaultRandom()`, `$defaultFn()`, extensions or application ID generators.
- Use native UUID columns for references to UUID keys. Never generate a foreign key, including a shared primary key. Preserve natural composite keys such as `(scope, keyDigest, windowStart)`. Keep existing identifiers intact.
- Keep `createdAt` and `updatedAt` as separate timezone-aware timestamps on new mutable entities. Default both to the insertion time and set `updatedAt` on each update in the same write. Preserve dedicated event times for append-only records. Never infer business dates or authorization from a UUID.
- Generate and review migrations before applying them. Keep session and recovery secrets independent of database identifiers.
