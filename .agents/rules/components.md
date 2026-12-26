---
name: components
trigger: glob
globs:
  - 'src/**/*.svelte'
  - 'src/lib/components/**/*'
  - 'components.json'
---

# Components and shadcn-svelte

- Check existing components and `components.json` before adding a primitive. Use the configured shadcn-svelte registry, Rhea style and Svelte-compatible examples. Verify registry output before installing it.
- Never modify installed shadcn-svelte components in `src/lib/components/ui/`. Treat their source and exports as read-only, including during formatting, lint fixes and registry installs. Do not overwrite existing files.
- Use supported props, variants and classes at the call site. Put reusable Void behavior, RTL adjustments and type adaptations in wrappers under `src/lib/components/app/`. This keeps local changes separate from upstream updates.
- Type wrapper props with the underlying component or element types. Support `ClassValue` where appropriate, merge classes with `cn` from `#lib/utils.js` and forward relevant attributes, events and accessibility props.
- Key changing lists by stable identity such as `language.code`. Prefer direct Lucide imports such as `@lucide/svelte/icons/arrow-up`. Keep navigation and controls wired to real destinations and actions.

**Verify** keyboard behavior, forwarded attributes, disabled states and class overrides for changed controls. Run the [Svelte checks](svelte.md).
