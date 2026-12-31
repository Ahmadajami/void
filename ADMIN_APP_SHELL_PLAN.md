# Efferd App Shell Three for Void admin

Use [App Shell Three](src/lib/components/efferd/app-shell/app-shell-three/app-shell.svelte) in the [admin layout](<src/routes/(admin)/admin/+layout.svelte>) so every future admin page shares the sidebar and header. Keep both `/admin` and `/ar/admin` publicly reachable with the existing [placeholder](<src/routes/(admin)/admin/+page.svelte>). Authentication, privileged data, new destinations and dashboard features are outside this change. Require server-side authorization before introducing private content.

## Implementation sequence

1. **Establish a baseline.** Run `pnpm check` and `pnpm lint` with the newly installed files present. Record existing failures. Review the pending sheet and dropdown changes for regressions in shared controls. Preserve those edits and leave `src/lib/components/ui/` untouched.

2. **Make the Efferd shell accept Void content.** In the [Efferd block](src/lib/components/efferd/app-shell/app-shell-three/), keep the provider, sidebar, inset, responsive trigger and content area. Replace the demo pathname lookup with typed inputs for navigation, current label and header actions. Keep Void-specific composition in `src/lib/components/app/AdminShell.svelte`. Update the preview to match any changed props. Keep the skeleton, sample identity, changelog, search, notifications and inactive actions out of the admin import tree.

3. **Wire the layout.** Replace the current header and main wrapper with AdminShell and pass through `{@render children()}` using the existing LayoutProps. [Sidebar.Inset](src/lib/components/ui/sidebar/sidebar-inset.svelte) renders a main element, so put `id="main"` and `tabindex="-1"` directly on it. Keep the layout robots tag, page title, single h1 and unavailable message. Leave the root skip link, public layout and sitemap exclusions intact.

4. **Connect real navigation.** Show Admin as the current item and group the Void home and café menu links separately. Use the localized admin title as the current breadcrumb without invented parent links. Derive active state from `unlocalizedPath(page.url)` matching `/admin` and set `aria-current="page"`. Build links with `resolve(localizedPath(path, getLocale()))`. Render [SiteControls](src/lib/components/app/SiteControls.svelte) in the header. Add missing navigation and control labels to [English](messages/en.json) and [Arabic](messages/ar.json) together, evaluated inside the component.

5. **Handle mobile and RTL.** Place the sidebar on the right in Arabic and left in English. Review the block’s physical margins, collapse arrows and inset offsets in both states. Keep compact native home and menu links visible on narrow screens until the drawer is interactive. Localize the trigger and drawer title, using a wrapper with sheet primitives if needed. Close the drawer on navigation and restore focus on Escape. Use Void theme tokens and check that long content scrolls without clipping under the sticky header.

## Acceptance checks

- Run Svelte MCP autofixer on changed components, then `pnpm check`, `pnpm lint` and `pnpm build`. Compare failures with the baseline and check changed files separately if needed.
- Load both admin URLs directly with JavaScript disabled. Verify translated content, document direction, working links, one main, skip target, localized title and `noindex,nofollow`. Confirm neither URL appears in the sitemap.
- With JavaScript enabled, test desktop collapse, mobile opening and dismissal, keyboard focus, locale switching, both themes, reduced motion and 200% zoom. Check for hydration warnings, horizontal overflow and duplicate scrollbars.
- Recheck home and menu in both languages, including the public mobile sheet and language dropdown. Confirm the admin shell appears only under admin.
- Update [the project map](PROJECT_STRUCTURE.md), run `graphify update .` after structural changes and review the diff including untracked files.
