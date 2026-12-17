---
name: imports
trigger: glob
globs:
  - 'src/**/*.ts'
  - 'src/**/*.svelte'
  - 'tsconfig.json'
  - 'package.json'
---

# Imports and type safety

- Follow `package.json` imports. Use `#lib/site.js` for the TypeScript helper and `#lib/components/Seo.svelte` for the component. Use relative imports for route siblings.
- Use `import type` with generated `./$types` for route props, loads and request handlers. Prefer inferred data types over duplicating response shapes. Use `svelte/elements` for HTML attributes.
- Keep runtime imports of server modules, private environment values and their transitive dependencies out of universal code and components. Avoid mixed client/server re-export files. Move reusable runtime definitions to a client-safe module.
- A type-only import is erased. Prefer route data types when the UI only needs the public result. See [server-only modules](https://svelte.dev/docs/kit/server-only-modules).

**Verify** with `pnpm check` and `pnpm build` after changing import boundaries.
