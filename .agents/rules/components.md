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
- Keep `src/lib/components/ui/` close to upstream. Use existing variants first. Put reusable Void behavior in a wrapper under `src/lib/components/app/` when needed. Document intentional primitive changes so updates preserve them.
- Type wrapper props with the underlying component or element types. Support `ClassValue` where appropriate, merge classes with `cn` from `#lib/utils.js` and forward relevant attributes, events and accessibility props.
- Key changing lists by stable identity such as `language.code`. Prefer direct Lucide imports such as `@lucide/svelte/icons/arrow-up`. Keep navigation and controls wired to real destinations and actions.

**Verify** keyboard behavior, forwarded attributes, disabled states and class overrides for changed controls. Run the [Svelte checks](svelte.md).
