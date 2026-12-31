# VOID café menu route

Use the [interactive prototype](void-menu.html) for visual direction and the [discovery notes](VOID_DISCOVERY.md) for ordering rules. Deliver a private, bilingual preview first. A guest should be able to scan a couch QR code, customize a drink, review the total and prepare a WhatsApp request without signing in.

## 1. Connect the public route

The live route displays the existing café categories only. Keep sample prices, recipes and ordering tools in a private preview.

- [x] Add `+page.svelte` and `+page.server.ts` under `src/routes/(app)/menu/`. Maintain one route for `/menu` and `/ar/menu`. Inherit the [public layout](ROUTE_LAYOUT_PLAN.md) exactly as the homepage does. Reuse its header, theme controls, scrolling and main landmark, plus the root skip link. Do not add a layout reset or a second `<main>`.
- [x] Keep the [homepage teaser](<src/routes/(app)/_home/Menu.svelte>) between Rooms and Visit. Replace its Visit action with “Explore the menu” and link category labels to stable section IDs. Point desktop and mobile Café menu links directly to the localized page. Resolve other homepage fragments against the localized home URL from the menu. Preserve existing inbound home links to `#menu`.
- [x] Use [site helpers](src/lib/site.ts) and the shared SEO component. Publish clean canonical URLs and reciprocal alternates including x-default. Keep spot and search parameters out of metadata and the sitemap. Verify both menu URLs appear once when indexable. Keep the sample preview private.

## 2. Build the browsing experience

- [x] Return a bilingual fixture catalog from the server load only in development. Include stable IDs, category, names, descriptions, optional photos, availability, published integer prices in new SYP, variants and allowed extras. Keep UI components and types beside the page. Translate interface copy and errors in both message catalogs.
- [x] Render one accessible heading and the catalog in the initial HTML. Layer the latte over oversized MENU lettering with a decorative outline above it. Reuse Anton and optimized local art. Stagger English letters after hydration, keep Arabic joined and skip motion when requested. Keep the heading visible without JavaScript.
- [x] Use inline category links, compact mobile rows and a full-width desktop card grid. Include bilingual search, an empty state, sold-out labels and a text-first layout for missing photos. Expose read-only details through native disclosures before hydration and a centered dialog afterwards.
- [ ] Verify controls at 320px and 200% zoom, keyboard focus restoration and the mobile and desktop layouts in a browser.

## 3. Build the cart and review flow

- [ ] Add a sticky order summary and a mobile review button showing count and total.
- [ ] Resolve a code such as `?spot=c03` against active locations. Show the selected seat with a Change action. Allow manual selection for missing or invalid codes. Require a valid location at review. QR codes cannot prove physical presence.
- [ ] Add simple items immediately. For configurable items use a mobile sheet or desktop dialog with required choices, preset mixes, extra limits, quantities, notes and a running subtotal. Restore focus on close. Provide a standard form path before hydration.
- [ ] Merge only identical configurations and notes. Support editing, removing and returning to browsing. Keep cart state per guest across locale changes, navigation and retries. Use a short-lived server cart keyed by an opaque guest cookie for form submissions. Keep personal details out of URLs.
- [ ] Review location, lines, notes and total on the menu route. In the preview, generate a clearly labeled sample message with a copy action. Stop here for design review.

## 4. Enable real requests

- [ ] Obtain the owner's bilingual catalog, approved recipes, prices, locations and WhatsApp destination. Replace fixtures with published data. Fetch availability on load and validate item IDs, combinations, quantities, notes and location again in the server action. Calculate all totals from published SYP prices.
- [ ] On a price change show the revised lines and total and require fresh approval. Block sold-out selections until corrected. Preserve the rest of the cart on failure. Test a simultaneous catalog change during submission.
- [ ] Save a pending request and price snapshot with a unique short reference. Reuse the reference on duplicate submissions of the same attempt. Open the localized WhatsApp draft with the reference, location, items, notes and total. Offer reopen and copy actions. Only staff can confirm receipt and record payment.
- [ ] Expire unconfirmed requests after 24 hours. Preserve confirmed unpaid orders. Require staff permissions for lookup and adjustments. Verify the sender before linking purchase history. Keep loyalty optional and limit analytics to menu views and WhatsApp clicks.

## 5. Acceptance checks

- [ ] Compare `pnpm dev` with `pnpm build` followed by `pnpm preview` at both menu URLs. Verify stable sorting, fixed and starting prices, sizes, flavors, mixes and extras in development. Confirm query parameters cannot expose samples in production.
- [ ] Check #coffee, #snacks and #shisha below the header. Review sticky horizontal navigation, active category and All, Coffee, Cold drinks, Food, Snacks and Shisha. Search across languages, clear results and verify localized empty states. Check keyboard dismissal and accessible names. Review the current inline links and mobile dialog against the original sticky navigation and mobile sheet proposal.

- [ ] Test both locales by direct load, homepage navigation, Back and language switch. Check keyboard focus, RTL, reduced motion, light and dark themes, JavaScript-disabled forms and mobile scrolling.
- [ ] Exercise a valid QR, invalid QR, manual location, two differently configured drinks, removing the final item, stale pricing, sold-out items, offline retry and reopening the same draft. Verify opening WhatsApp never marks an order confirmed.
- [ ] Run Svelte MCP checks on changed components, `pnpm check`, `pnpm lint` and `pnpm build`. Inspect rendered HTML and sitemap in preview. Update the [project map](PROJECT_STRUCTURE.md) and run `graphify update .` after the structural changes.
