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
- Prefer simple typed functions for the server-rendered site. Introduce persistence or backend layers only when a feature requires them.
- Keep server-only work in server entry points or `src/lib/server/`. Validate external input at the boundary. Enforce any required permissions on the server and return only public fields. Never log credentials or tokens.
- Use native SvelteKit error and redirect handling. Avoid broad catches that swallow framework control flow. Translate user-visible failures and keep diagnostic details private.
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
