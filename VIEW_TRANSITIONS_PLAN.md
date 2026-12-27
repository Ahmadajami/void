# View transitions for Void’s public layout

Animate the content between Home and the café menu in English and Arabic. Keep the shared header steady and let SvelteKit handle focus, history and scrolling. The first release uses the native browser API with no new dependencies.

## 1. Select public navigations

Register `onNavigate` during initialization in [the public layout](<src/routes/(app)/+layout.svelte>). This layout persists between both pages and already imports `prefersReducedMotion`. Keep the existing `afterNavigate` logic for Lenis. The root layout also wraps admin, so keep the hook in the public group.

| Navigation                                                   | Expected behavior                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Home ↔ menu, including Back and Forward                      | Animate in either locale, including a return to Home via `#top`.          |
| Same route, query changes, skip link or in-page anchors      | Use normal navigation and scrolling.                                      |
| Menu → Home at `#rooms` or `#visit`                          | Go directly to the section to avoid combining a slide with a long scroll. |
| Initial load, language reload, admin or external destination | Use the existing document or route navigation.                            |

Check the pair of `from.route.id` and `to.route.id` against `/(app)` and `/(app)/menu` in either order. Check the destination hash separately. Preserve the existing localized links and language switcher's full reload.

## 2. Coordinate the two promises

Void uses SvelteKit 3.5.3 and Svelte 5.61.1. The article's [onNavigate lifecycle](https://svelte.dev/docs/kit/$app-navigation#onNavigate) still fits the installed types.

1. Inside the callback, return immediately for an ineligible route, missing `document.startViewTransition`, reduced motion or an active transition. Keep browser access inside client callbacks.
2. Return a short promise to SvelteKit. Set a temporary attribute on `document.documentElement` to scope the page styles, then call [startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition).
3. Inside the browser's update callback, resolve the outer promise first so SvelteKit can render. Then await `navigation.complete` so the browser captures the destination. Waiting for completion before releasing SvelteKit would stall navigation.
4. On synchronous startup failure, clear the attribute and release navigation immediately. Handle skipped or rejected transitions and clear the attribute on settlement of `finished`. Guard cleanup against stale callbacks. Keep the navigation promise independent of animation playback.

## 3. Animate the main landmark

In [global CSS](src/routes/layout.css), scope the rules to the temporary attribute and `prefers-reduced-motion: no-preference`. Give the public `#top > main#main` the unique `view-transition-name: page-content`. Target `::view-transition-old(page-content)` and `::view-transition-new(page-content)`. Leave the header in the root snapshot. The existing root animation reset supports the [theme toggle](src/lib/components/magic/animated-theme-toggler/animated-theme-toggler.svelte), which animates the new root directly.

- Start with the article's 300 ms slide, 90 ms outgoing fade and 210 ms incoming fade delayed by 90 ms. In English, move the old content 30 px left and bring the new content from 30 px right. Reverse both offsets under `html[dir='rtl']`.
- Disable page snapshot animations under `prefers-reduced-motion: reduce` as a CSS fallback. Keep the JavaScript guard so users who request reduced motion avoid capture entirely.
- Check the long homepage on mobile for clipping or delayed frames. Verify the mobile sheet closes cleanly and the header responds normally when returning from a scrolled page.

## 4. Verify before merging

- Run `svelte-autofixer` for Svelte 5 on the edited layout, then `pnpm check`, `pnpm lint` and `pnpm build`. Update [the project map](PROJECT_STRUCTURE.md) with the public layout's new responsibility.
- In preview, load `/`, `/menu`, `/ar` and `/ar/menu` with JavaScript disabled. Verify readable HTML, working links, the skip link and one main landmark.
- With hydration enabled, exercise the table in both themes at 320 px and desktop widths. Check keyboard focus, history scroll restoration, section targets, mobile navigation at 200% zoom and mirrored Arabic motion.
- Repeat with reduced motion and with the API unavailable. Rapidly reverse navigation and toggle the theme during a slide. Verify the correct destination renders, the temporary attribute clears, the circular theme reveal still works and the console shows no unhandled rejections.
