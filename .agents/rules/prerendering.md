---
name: prerendering
trigger: glob
globs:
  - 'src/routes/**/*'
  - 'src/hooks*.ts'
  - 'src/app.html'
  - 'vite.config.ts'
---

# Request-time SSR

- Preserve request-time SSR and the no-trailing-slash policy. Use consistent Paraglide URL normalization. Keep meaningful content and crawlable links in the initial HTML.
- Link public pages from reachable HTML in each locale. Link concrete parameterized URLs and include them in the sitemap.
- Keep browser globals and DOM work inside browser lifecycle code. Keep request-specific data out of shared state.
- Pages with server form actions require a runtime. Review rendering and adapter support before adding one. Keep any exceptions local to the affected route. See [page options](https://svelte.dev/docs/kit/page-options).
- Serve crawler endpoints and manifests at request time. Keep deploy-specific assumptions out of shared components.

**Verify** with `pnpm build`. Check both locales and crawler responses over HTTP. Use `pnpm preview` to check direct loads with JavaScript disabled, then test hydrated navigation.
