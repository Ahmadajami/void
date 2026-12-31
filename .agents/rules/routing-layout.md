---
name: routing-layout
trigger: glob
globs:
  - 'src/routes/**/*'
  - 'src/hooks*.ts'
  - 'src/lib/site.ts'
---

# Routes and layout boundaries

- Keep document setup, global CSS and ModeWatcher in the root layout. Keep the skip link in the root. Each route group supplies one main landmark with `id="main"` and `tabindex="-1"`. Keep the marketing header and Lenis in `(app)`.
- Compare `unlocalizedPath(page.url)` from `#lib/site.js` with public paths such as `/` or `/menu`. Use the same helper on navigation URLs and `event.url`. Layout groups can appear in route IDs and must stay out of URL checks.
- For internal navigation follow `resolve(localizedPath('/', getLocale()))`. Keep external, phone and fragment links intact. Use `absoluteUrl` for production metadata.
- Preserve `reroute` in `src/hooks.ts` and middleware in `src/hooks.server.ts`. Pass the localized request on a copy of the event. Keep the language switcher on the equivalent page with `data-sveltekit-reload`.

## Layout inheritance and escapes

- A [layout](https://svelte.dev/docs/kit/routing) wraps its page and nested routes. In `+layout.svelte`, import `LayoutProps` as a type from `./$types`, declare `let { data, children }: LayoutProps = $props();` and place `{@render children()}` where the nested content belongs. Omit unused props. Use `PageProps` for the page. See [loading route data](architecture.md).
- Use a group such as `(app)` to share a shell without adding a URL segment. Prefer sibling groups for distinct sections. Use a [layout reset](https://svelte.dev/docs/kit/advanced-routing) for exceptions. Rename only the Svelte component. Keep load filenames unchanged.

For a hypothetical route under `src/routes/(app)/rooms/[slug]/` with a layout in `rooms/`, choose one of these filenames.

| Filename             | Effect                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------- |
| `+page.svelte`       | Inherit the full layout chain.                                                           |
| `+page@(app).svelte` | Keep root and `(app)` for this page, skipping `rooms`.                                   |
| `+page@.svelte`      | Keep only the root layout for this page.                                                 |
| `+layout@.svelte`    | Wrap this branch in a new layout directly under root. Descendants inherit it by default. |

The name after `@` must identify an ancestor directory. A reset skips intermediate layout components and their load data. Check inherited fields and restore the main landmark if the skipped shell provided it. The route ID stays the same. Keep access checks in the server hook and authorize sensitive operations independently because layout loads can be reused across navigations.

**Verify** direct loads, client navigation, back navigation and language switching on each public page. Check the header and main landmark.
