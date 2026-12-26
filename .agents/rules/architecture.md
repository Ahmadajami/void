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

**Verify** endpoint status, content type and output. Exercise invalid input when applicable and inspect rendered data for private fields.
