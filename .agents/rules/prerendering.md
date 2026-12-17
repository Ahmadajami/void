---
name: prerendering
trigger: glob
globs:
  - 'src/routes/**/*'
  - 'src/hooks*.ts'
  - 'src/app.html'
  - 'vite.config.ts'
---

# Static generation and SSR

- Preserve root `prerender = true`, SSR and the no-trailing-slash policy. Use consistent Paraglide URL normalization. Keep meaningful content and crawlable links in the initial HTML.
- Link public pages from reachable HTML in each locale. For required route parameters, provide discoverable concrete URLs or typed `entries()` and include the same pages in the sitemap. The sitemap alone does not guarantee HTML generation.
- Keep browser globals and DOM work inside browser lifecycle code. Avoid request-specific cookies, session data or personalized output in static pages.
- Pages with server form actions require a runtime. Review rendering and adapter support before adding one. Keep any exceptions local to the affected route. See [page options](https://svelte.dev/docs/kit/page-options).
- Set `prerender` explicitly on standalone crawler endpoints. Keep deploy-specific assumptions out of shared components.

**Verify** with `pnpm build`. Inspect `.svelte-kit/output/prerendered/pages/` for each locale and both crawler files. Use `pnpm preview` to check direct loads with JavaScript disabled, then test hydrated navigation.
