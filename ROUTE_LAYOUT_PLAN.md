# Void layout and routing plan

Split the public site, signed-in user area and admin console into sibling SvelteKit route groups following the new-abq pattern. Keep the current homepage and booking flow working throughout. Ship the public layout extraction independently of authentication.

## Proposed routes

| Group   | English | Arabic    | Access                                             |
| ------- | ------- | --------- | -------------------------------------------------- |
| (app)   | /       | /ar       | Public                                             |
| (auth)  | /login  | /ar/login | Public sign-in                                     |
| (user)  | /user   | /ar/user  | Any signed-in account, viewing its own information |
| (admin) | /admin  | /ar/admin | Admin permission required                          |

The user area is assumed to be a private account area. The URL names and admin access to their own account are proposed defaults. The first release needs only an account overview and an admin landing page. Booking history requires a separate data design because the current form prepares a WhatsApp draft.

## Target structure

```text
src/routes/
├── +layout.svelte
├── +layout.ts
├── layout.css
├── (app)/
│   ├── +layout.svelte
│   ├── +page.svelte
│   ├── +page.server.ts
│   └── _home/
├── (auth)/
│   ├── +layout.svelte
│   └── login/
│       ├── +page.svelte
│       └── +page.server.ts
├── (user)/user/
│   ├── +layout.svelte
│   ├── +layout.server.ts
│   └── +page.svelte
├── (admin)/admin/
│   ├── +layout.svelte
│   ├── +layout.server.ts
│   └── +page.svelte
├── manifest.json/
├── robots.txt/
└── sitemap.xml/
```

Only literal directory names appear in URLs. Each group inherits the root directly, so sign-in needs no layout reset. Add future account and admin sections beneath their respective URL directories.

## 1. Extract the public layout

- [ ] Keep global CSS, document metadata, localized manifest, ModeWatcher, the shared skip link and child rendering in the [root layout](src/routes/+layout.svelte). Preserve root SSR and trailing-slash options.
- [ ] Move the public header, full-height wrapper with `id="top"`, main landmark, Lenis setup and navigation scroll handling into `(app)/+layout.svelte`. Check that Lenis releases its listeners on exit. Keep the existing footer in the homepage until another public page needs it.
- [ ] Move [the homepage](src/routes/+page.svelte), [booking action](src/routes/+page.server.ts) and the complete `_home/` directory together, preserving in-progress edits. Update the Anton font URL in [layout.css](src/routes/layout.css) to `./(app)/_home/art/anton.woff2`. Verify the page preload and CSS load the same asset.
- [ ] Update [routing guidance](.agents/rules/routing-layout.md) and [the project map](PROJECT_STRUCTURE.md) with layout ownership and moved paths. Verify both home URLs, section anchors, font loading and booking submissions before adding new routes.

## 2. Establish authentication and access checks

- [ ] Select the identity provider, session storage and trusted source of admin permissions before implementing sign-in. Void currently has localization middleware and no session integration. Keep these choices independent of the public layout change.
- [ ] Extend [the server hook](src/hooks.server.ts) to resolve verified identity into typed request locals, preserving Paraglide's copied request, language and direction handling. Keep [rerouting](src/hooks.ts) intact.
- [ ] Gate both protected groups by matched route ID on every request. Redirect anonymous visitors to localized sign-in. Return a localized 403 for signed-in users without admin access. Keep sign-in outside these guards. If supporting a return destination, accept only validated local destinations.
- [ ] Centralize permission checks in `src/lib/server/`. Enforce access in protected data operations, actions and endpoints independently of layout execution. Scope user queries to the verified account. Return only display fields from layout loads.
- [ ] Implement server-handled sign-in and POST sign-out with session invalidation. Refresh layout data after identity changes. Keep personalized responses private and out of prerendered output.

## 3. Build the three new layouts

- [ ] Give sign-in a minimal layout, users an account header and admins a dedicated navigation bar. Reuse [SiteControls](src/lib/components/app/SiteControls.svelte). Provide exactly one focusable `<main id="main" tabindex="-1">` per rendered page so the root skip link works in every group.
- [ ] Link to sign-in or the account from the public header. Show admin navigation only to authorized users. Use `page.route.id` for active links, `aria-current` for the current page and `resolve(localizedPath(...))` for destinations.
- [ ] Add matching English and Arabic labels, page titles, errors and accessible names. Preserve equivalent language-switch destinations, RTL order, keyboard focus and usable server-rendered navigation.
- [ ] In the same change, restrict [sitemap discovery](src/routes/sitemap.xml/+server.ts) to indexable public pages. It currently includes every static page route. Add noindex metadata to auth, user and admin layouts. Preserve homepage canonical links, alternates and structured data.

## 4. Verify before release

- [ ] Test direct loads, client navigation, back navigation and language switching in both locales. Check mobile widths, keyboard navigation, reduced motion and JavaScript-disabled HTML. Confirm the public header and footer never appear in private areas.
- [ ] Test anonymous, ordinary and admin sessions against both protected URLs and direct action requests. Check expired sessions, logout followed by Back, denied cross-account access and absence of private data in redirects and errors.
- [ ] Inspect the built sitemap for both homepage URLs and no private or sign-in URLs. Verify the manifest and robots endpoints still resolve.
- [ ] Run Svelte MCP checks on changed components, then `pnpm check`, `pnpm lint` and `pnpm build`. Refresh the project map and run `graphify update .` after structural changes. Review tracked and untracked files.
