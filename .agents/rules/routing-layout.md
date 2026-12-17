---
name: routing-layout
trigger: glob
globs:
  - 'src/routes/**/*'
  - 'src/hooks*.ts'
  - 'src/lib/site.ts'
---

# Routes and layout boundaries

- Keep document setup, global CSS and ModeWatcher in the root layout. The root layout supplies the header and main landmark for all pages. Use route groups for distinct reusable shells when needed.
- Use `page.route.id` from `$app/state` for current-route checks. Route groups can change IDs without changing URLs. Review header and layout conditions after moving routes.
- For internal navigation follow `resolve(localizedPath('/', getLocale()))`. Keep external, phone and fragment links intact. Use `absoluteUrl` for production metadata.
- Preserve `reroute` in `src/hooks.ts` and middleware in `src/hooks.server.ts`. Pass the localized request on a copy of the event. Keep the language switcher on the equivalent page with `data-sveltekit-reload`.

**Verify** direct loads, client navigation, back navigation and language switching on each public page. Check the header and main landmark.
