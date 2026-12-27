# Agent prompt for the VOID café menu

Implement the browsing experience on the existing bilingual café menu. Work through the implementation and non-browser checks in this session. I will run all browser checks myself. Leave every change unstaged and uncommitted until I explicitly authorize a commit. Do not push or deploy.

## Read first

1. Run `rtk git status --short` and preserve existing work. Follow [AGENTS.md](AGENTS.md), [the project map](PROJECT_STRUCTURE.md) and all applicable rules under `.agents/rules/`. Use Graphify for architecture questions and verify its findings in source.
2. Read the [menu plan](MENU_ROUTE_PLAN.md), [layout plan](ROUTE_LAYOUT_PLAN.md) and [discovery notes](VOID_DISCOVERY.md). Focus on the browsing portion of phase 2. Inspect [the prototype](void-menu.html) as source text only. Keep it intact.
3. Follow the repository's Svelte MCP workflow and use the shadcn-svelte and svelte-animations skills. Check installed versions, existing primitives and local motion utilities before adding dependencies. Never edit installed components in `src/lib/components/ui/`.

## Extend the existing route

The shared public layout, localized URLs, homepage links, SEO and category anchors already exist. Preserve them. Keep the page entry point focused on composition and put menu-only components in **`src/routes/(app)/menu/_menu/`**, following the landing page's [`_home/`](<src/routes/(app)/_home/>) convention. Keep homepage components in their current folder.

Suggested structure

```text
src/routes/(app)/menu/
├── +page.server.ts
├── +page.svelte
└── _menu/
    ├── Hero.svelte
    ├── CategoryNav.svelte
    ├── MenuSearch.svelte
    ├── ProductGrid.svelte
    ├── ProductCard.svelte
    ├── ProductDetails.svelte
    ├── catalog.server.ts
    └── types.ts
```

Keep the existing `/menu` and `/ar/menu` routes, inherited header, single main landmark, theme controls, locale switching and smooth scrolling. Preserve incoming links to `#coffee`, `#snacks` and `#shisha` in both locales.

## Build the experience

- **Hero.** Recreate the prototype's oversized MENU title with the latte centered over the solid letters and a fine decorative outline above the artwork. Reuse Anton, optimized local artwork and the site's theme tokens. Provide one accessible localized heading. Hide duplicate lettering from assistive technology. Keep Arabic joined. Use a subtle staggered English entrance inspired by Svelte Bits Split Text. Keep the complete heading visible before hydration and respect reduced motion.
- **Catalog.** Load typed bilingual fixtures through the existing server load for local development only. Gate fixture loading on the server using SvelteKit's development flag. Keep production category-only until approved data is available. Never expose samples through a public query switch. Include stable IDs, sort order, localized names and descriptions, optional images, integer prices in new SYP, availability, sizes, flavors, preset mixes and extras. Cover fixed and starting prices, missing images and sold-out items.
- **Navigation and search.** Offer All, Coffee, Cold drinks, Food, Snacks and Shisha in the preview. Provide sticky, horizontally scrollable category links with a visible active state. Account for the header when jumping to sections. Search both languages regardless of locale. Include a clear control and localized empty state. Keep all available content and category links usable in server-rendered HTML.
- **Product browsing.** Use compact mobile rows and a full-width responsive desktop grid. Show names, short descriptions, optional thumbnails, prices and availability. Give products without photos a deliberate text layout. Offer read-only details in a mobile sheet and desktop dialog with accessible names, keyboard dismissal and focus restoration. List applicable sizes, flavors, extras and prices. Preserve access to essential details without JavaScript.
- **Localization.** Update English and Arabic messages together. Use Paraglide, logical spacing, RTL alignment and the existing SEO helpers. Keep canonical and alternate URLs clean. Avoid unrelated homepage or layout changes.

## Scope boundary

Do not implement a cart, quantities, configurable selections, ordering buttons, order summary, checkout, location or QR handling, WhatsApp, authentication, database, inventory, admin or loyalty features. Omit placeholders and reserved space for them. Keep the public category-only view useful when fixtures are absent.

## Finish and hand off

1. Run the Svelte MCP autofixer on changed components and recheck after fixes. Update the project map and mark only completed browsing tasks in the menu plan. Split mixed checklist items so deferred ordering work stays open. Refresh Graphify after structural changes.
2. **Run Prettier in write mode** on every new or edited supported source and documentation file in this task. Use `pnpm exec prettier --write` with explicit quoted paths, including new untracked files. Quote paths containing `(app)`. Run `pnpm exec prettier --check` on the same files. Avoid formatting unrelated files.
3. Run `pnpm check`, `pnpm lint` and `pnpm build`. If a repository-wide check fails, isolate the affected files, run focused checks and report both outcomes. Review the diff and untracked files.
4. **Leave browser testing to me.** Do not launch a browser, use browser automation, run Playwright, capture screenshots or claim visual verification. Provide the local development command, both menu URLs and a short manual checklist covering the hero, themes, mobile and desktop layouts, RTL, category anchors, bilingual search, details, keyboard focus, reduced motion and disabled JavaScript. Explain how to compare the development fixtures with the production category-only view.
5. Summarize changes, files, checks and remaining gaps. Stop before staging or committing anything.
