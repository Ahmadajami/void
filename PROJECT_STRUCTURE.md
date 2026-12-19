# Void project map

Read [AGENTS.md](AGENTS.md) before editing.

- [Vite](vite.config.ts) configures SvelteKit, enhanced images, Tailwind, Paraglide and the Vercel adapter. [Root options](src/routes/+layout.ts) enable prerendering without trailing slashes.
- [Rerouting](src/hooks.ts) and [server middleware](src/hooks.server.ts) map English and Arabic URLs to the same routes and fill the language and direction in [app.html](src/app.html).
- [Root layout](src/routes/+layout.svelte) owns ModeWatcher, global CSS, icons, the skip link, main landmark and [header](src/lib/components/efferd/header/header-two/header-two.svelte). Header Two prerenders the [Signature wordmark](src/lib/components/spell/signature/signature.svelte) from precomputed Lastoria outlines and combines [site controls](src/lib/components/app/SiteControls.svelte) with [shared navigation links](src/lib/components/efferd/header/header-two/nav-links.ts) and a mobile sheet.
- [UI primitives](src/lib/components/ui/) follow [shadcn settings](components.json). Preserve the localized dropdown label and RTL alignment, and the Button wrapper's forwarding of pre-resolved links, solid focus ring and [theme tokens](src/routes/layout.css) for primary states and link text. The [theme toggler](src/lib/components/magic/animated-theme-toggler/animated-theme-toggler.svelte) uses ModeWatcher and respects reduced motion.
- The hero headline uses a CSS reveal. [WebGL detection](src/routes/_home/webgl.ts) skips decorative shaders on software renderers. [Smooth scrolling](src/lib/lenis.ts) loads for fine pointers when motion is enabled.
- [LightStreaks](src/lib/components/svelte-bits/LightStreaks.svelte) is a reusable WebGL 2 background that defaults to the primary theme color for streaks and glow.
- [Homepage](src/routes/+page.svelte) composes [Hero](src/routes/_home/Hero.svelte), [Gaming Spaces](src/routes/_home/GamingSpaces.svelte), [Rooms](src/routes/_home/Rooms.svelte), [Menu](src/routes/_home/Menu.svelte), [Visit](src/routes/_home/Visit.svelte) and [Footer](src/routes/_home/Footer.svelte). Keep local business metadata in the page and shared Tailwind classes in [styles.ts](src/routes/_home/styles.ts). Define the page background on `html` in [layout.css](src/routes/layout.css) and keep section backgrounds transparent. Populate each room’s `photos` list with real images and localized alt text to replace its poster.
- [AccordionGallery](src/lib/components/svelte-bits/AccordionGallery.svelte) uses temporary local illustrations for the three spaces. The section loads [Lightning](src/lib/components/svelte-bits/Lightning.svelte) near the viewport unless reduced motion is enabled. The WhatsApp request is a preview only. Keep the room and visit links usable before hydration.
- The hero prerenders its first [image](src/routes/_home/art/) and uses [Lazy](src/lib/components/app/Lazy.svelte) to load LightStreaks behind the hero content on WebGL 2 browsers when reduced motion is disabled. The [plasma sphere](src/lib/components/svelte-bits/CrystalizedBall.svelte) sits behind the carousel images. Keep both canvases outside the shadcn carousel so they persist across slides. Embla Autoplay advances every five seconds unless reduced motion is enabled or playback is paused. The hero ribbon loads [TextLoop](src/lib/components/svelte-bits/TextLoop.svelte) with localized labels and keeps a static ribbon before hydration and under reduced motion.
- [Site settings](src/lib/site.ts) provide the public origin, site name, theme color and localized URLs for [SEO](src/lib/components/Seo.svelte) and the endpoints below.

| Source                                              | URLs                                     |
| --------------------------------------------------- | ---------------------------------------- |
| [Homepage](src/routes/+page.svelte)                 | `/` and `/ar`                            |
| [App manifest](src/routes/manifest.json/+server.ts) | `/manifest.json` and `/ar/manifest.json` |
| [Sitemap](src/routes/sitemap.xml/+server.ts)        | `/sitemap.xml`                           |
| [Robots](src/routes/robots.txt/+server.ts)          | `/robots.txt`                            |

Edit [English](messages/en.json) and [Arabic](messages/ar.json) together. Vite generates `src/lib/paraglide/` from [Inlang settings](project.inlang/settings.json). The adapter writes `.vercel/output/`. See [README.md](README.md) for setup.
