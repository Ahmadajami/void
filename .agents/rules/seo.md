---
name: seo
trigger: glob
globs:
  - 'src/routes/**/*'
  - 'src/lib/components/Seo.svelte'
  - 'src/lib/site.ts'
  - 'messages/*.json'
---

# Localized SEO and crawl policy

- Give each indexable page one localized title and description through `src/lib/components/Seo.svelte`. Keep canonical, Open Graph and Twitter metadata consistent. Use the production origin from `src/lib/site.ts`.
- Emit self-referencing and reciprocal alternates for all locales plus `x-default` pointing to the base locale. Ensure they match the sitemap. Add structured data only for facts supported by visible content.
- Use `routes` from [`$app/manifest`](https://svelte.dev/docs/kit/%24app-manifest) for page discovery. Filter by `route.page`, resolve route IDs to paths, then localize. Keep endpoints without pages out of the sitemap. Supply concrete URLs for parameterized routes.
- The manifest does not declare indexability. Explicitly exclude any new non-indexable routes and add the appropriate robots metadata. Keep `robots.txt` and `sitemap.xml` as request-time endpoints with their existing content types.

**Verify** the built XML against canonical and alternate links in the generated HTML. Confirm the robots sitemap URL and ensure each indexable URL appears once.
