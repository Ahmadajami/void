# VOID production audit

## Mobile measurements

Lighthouse 13.9.1 ran against a cold local production preview in Chromium 158 with mobile emulation and simulated throttling. Each row is one run. Compare the first two rows for the effect of the changes under the same browser flags. The forced profile used in-process GPU rendering with SwiftShader. The standard profile used Chromium's default graphics selection.

| Route and profile         | Performance |   FCP |   LCP | Speed Index |     TBT |   CLS | Transfer |
| ------------------------- | ----------: | ----: | ----: | ----------: | ------: | ----: | -------: |
| English baseline, forced  |          70 | 0.9 s | 1.6 s |       3.5 s | 2650 ms | 0.004 |  683 KiB |
| English updated, forced   |          73 | 0.9 s | 1.4 s |       3.0 s | 1660 ms |     0 |  345 KiB |
| Arabic updated, forced    |          77 | 1.1 s | 1.5 s |       2.6 s | 1110 ms | 0.001 |  345 KiB |
| English updated, standard |         100 | 0.9 s | 1.7 s |       1.2 s |   50 ms |     0 |  345 KiB |
| Arabic updated, standard  |         100 | 1.1 s | 1.9 s |       1.2 s |   60 ms | 0.001 |  345 KiB |

Accessibility, SEO and best practices scored 100 on both updated routes under both profiles. English requests fell from 33 to 27 and script transfers from 340 KB to 185 KB. The largest remaining forced-profile task was unattributed. Lighthouse still estimates about 30 KiB of unused initial JavaScript and 270–280 ms of potential render-blocking savings. Keep the shared styles available for first paint.

## Findings and changes

- The controller, neon sign and latte use enhanced images with AVIF, WebP and original-format fallbacks. Widths reflect the masked carousel and menu slots. The controller is the only high-priority image. The mobile audit selected a 600px controller instead of 768px. No separate image preload is needed.
- The public sign PNG is also the social and business image. The three gaming-space illustrations are small inline SVGs with decorative alternatives. VIP photo arrays are empty and their posters use HTML. CSS backgrounds use gradients. The original Lastoria font is retained in `design/` for reference. Precomputed glyphs replace the font download and browser parser.
- The CSS headline reveal, native intersection observers and optional smooth scrolling reduce hydration work. Decorative shaders share one worker probe on supported browsers. Software rendering and reduced motion use static artwork. Accelerated devices can transfer more code than the lab profiles.
- Anton remains the sole preloaded font because the VOID headline uses it in both languages. Inter uses Unicode ranges, Fira Mono uses the Latin subset for counters and Arabic uses system fallback. Check Arabic wrapping on target phones.
- Both localized homepages and all four endpoint URLs are prerendered. No application data fetches, private pages, analytics scripts or third-party APIs were needed. No service worker was added. The WhatsApp dialog remains a preview.
- Canonicals, reciprocal alternates, sitemap entries and LocalBusiness URLs agree in the built HTML. The two localized manifests share one application ID. Existing factual questions and answers remain in HTML without fabricated reviews, prices or opening hours.
- The adapter supplies one-year immutable caching for hashed assets. Vercel configuration adds short-lived caching only to public images and limits framing, object embeds, form destinations and base URLs. The CSP leaves inline scripts and styles compatible with hydration. A strict script policy would need separate validation with theme initialization.
- The full dependency audit is clean with a scoped tar override for node-pre-gyp. Revisit the override when the upstream dependency supports patched tar versions. The transitive runed package still declares a SvelteKit 2 peer range.

## Release checks

Set `VITE_SITE_ORIGIN` to the public HTTPS origin for custom domains. Verify deployed response headers, redirects and social previews. Check hardware-accelerated animation on representative phones and measure field INP at the 75th percentile after release. Lab TBT cannot establish field INP. Keyboard and automated accessibility checks do not establish WCAG conformance.
