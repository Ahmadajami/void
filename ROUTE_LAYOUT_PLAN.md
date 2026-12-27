# Void layout and routing plan

The public homepage at `/` and `/ar` inherits the root and the public layout. The `(app)` group adds no URL segment.

## Route structure

```text
src/routes/
├── +layout.svelte
├── +layout.ts
├── layout.css
├── (app)/
│   ├── +layout.svelte
│   ├── +page.svelte
│   ├── +page.server.ts
│   ├── _home/
│   └── menu/
│       ├── +page.svelte
│       └── +page.server.ts
├── (admin)/admin/
│   ├── +layout.svelte
│   └── +page.svelte
├── manifest.json/
├── robots.txt/
└── sitemap.xml/
```

## Layout ownership

| Routes                | Layout chain  | Main landmark      |
| --------------------- | ------------- | ------------------ |
| `/`, `/ar`            | Root → public | Public layout      |
| `/menu`, `/ar/menu`   | Root → public | Same public layout |
| `/admin`, `/ar/admin` | Root → admin  | Admin layout       |

- **Root** imports [global CSS](src/routes/layout.css) once, including fonts, theme tokens and shared styles. Mount ModeWatcher and all site-wide widgets once here. If Void adopts navigation progress or a toast host like new-abq, register them here too. Keep the localized manifest, icons, document metadata and skip link here. Render children directly so each layout can place its navigation outside the main content.
- **Public** uses [the existing layout](<src/routes/(app)/+layout.svelte>) for both home and menu. Keep the same header, site controls, Lenis behavior and focusable `<main id="main" tabindex="-1">`. Pages supply content inside this landmark. The current footer belongs to the homepage.
- **Admin** uses a sibling group with its own navigation and one focusable `<main id="main" tabindex="-1">` around `{@render children()}`. It inherits root styles and widgets without the public header or Lenis. The literal `admin` directory supplies the URL segment.

No `@` reset is needed. The menu intentionally inherits the public layout, and admin sits outside `(app)`. A reset on either group directly below root would skip nothing.

## 1. Extract the public layout

- [x] Keep global CSS, document metadata, localized manifest, ModeWatcher, the shared skip link and child rendering in the [root layout](src/routes/+layout.svelte). Preserve root SSR and trailing-slash options.
- [x] Move the public header, full-height wrapper with `id="top"`, main landmark, Lenis setup and navigation scroll handling into `(app)/+layout.svelte`. Check that Lenis releases its listeners on exit. Keep the existing footer in the homepage until another public page needs it.
- [x] Move [the homepage](<src/routes/(app)/+page.svelte>), [booking action](<src/routes/(app)/+page.server.ts>) and the complete `_home/` directory together, preserving in-progress edits. Update the Anton font URL in [layout.css](src/routes/layout.css) to `./(app)/_home/art/anton.woff2`. Verify the page preload and CSS load the same asset.
- [x] Update [routing guidance](.agents/rules/routing-layout.md) and [the project map](PROJECT_STRUCTURE.md) with layout ownership and moved paths. Verify both home URLs, section anchors, font loading and booking submissions before adding new routes.

## 2. Add menu and admin independently

- [x] Follow the [menu plan](MENU_ROUTE_PLAN.md). Use ordinary page files under `(app)/menu/`. Check that homepage section links in the shared header reach the localized homepage from the menu.
- [x] Create the admin layout under `(admin)/admin/` with an informational placeholder only. Keep it out of the public sitemap. Layout separation provides no access control. Keep sensitive content and operations unavailable until server authorization is in place.

## 3. Verify before release

- [x] On every implemented route in both languages, inspect server-rendered HTML for exactly one main landmark. Activate the root skip link with the keyboard and verify focus reaches that landmark.
- [x] Check that home and menu share the header, theme and scrolling behavior. Verify public scrolling listeners are released on entry and restored on return. Confirm the theme persists and global widgets appear only once.

- [ ] Test direct loads, client navigation, back navigation and language switching in both locales. Check mobile widths, keyboard navigation, reduced motion and JavaScript-disabled HTML.
- [x] Confirm the sitemap includes both homepage URLs and the manifest and robots endpoints resolve.
