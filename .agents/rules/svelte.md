---
name: svelte
trigger: glob
globs:
  - 'src/**/*.svelte'
  - 'src/**/*.ts'
  - 'vite.config.ts'
---

# Svelte 5 and SvelteKit 3

- Use TypeScript and runes. Type `$props()`, keep mutable UI state in `$state` and compute values with `$derived`. Reserve `$effect` for side effects and clean them up. Use snippets for reusable markup.
- Keep SvelteKit configuration in the `sveltekit(...)` Vite plugin. Check installed versions before adopting examples from another project.
- For Svelte work, use Svelte MCP `list-sections`, then `get-documentation` for the relevant sections. If unavailable, use the [SvelteKit docs](https://svelte.dev/docs/kit/introduction) and local types.
- Run `svelte-autofixer` with version 5 on changed components, review its suggestions and rerun after fixes. Only create playground links on request. Keep repository code local unless sharing is authorized.

**Verify** with `pnpm check`. If MCP was unavailable, mention that and report the local checks.
