---
name: localization
trigger: glob
globs:
  - 'messages/*.json'
  - 'project.inlang/settings.json'
  - 'src/**/*.svelte'
  - 'src/**/*.ts'
  - 'src/app.html'
  - 'vite.config.ts'
---

# Paraglide and Arabic layout

- Keep `messages/en.json` and `messages/ar.json` in sync, including placeholder names. Use descriptive snake_case keys grouped by purpose, such as `nav_change_language`, `nav_toggle_theme` and `home_description`. Translate complete phrases, including accessible names, error messages and metadata.
- Use `m` from `#lib/paraglide/messages.js` in a component or request context. Avoid evaluating localized messages once at module initialization. Preserve brand spellings, URLs and phone numbers where appropriate.
- Keep English unprefixed and Arabic under `/ar`. Preserve the URL-first locale strategy and the HTML language and direction placeholders. Edit source catalogs and Inlang configuration directly. Leave generated Paraglide modules alone.
- Prefer `ms-*`, `pe-*` and `text-start`. Mirror directional arrows when their meaning reverses. Isolate phone numbers with `<bdi dir="ltr">`.

**Verify** key and placeholder parity, both rendered languages, RTL alignment and locale-preserving links. Build after message changes to regenerate declarations before checking types.
