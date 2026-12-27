# Void load function audit plan

Audit every SvelteKit route load in the working tree, including untracked routes. Record findings before making fixes. The current inventory contains two page server loads. No universal loads were found.

## 1. Confirm coverage

- [x] Read [AGENTS.md](AGENTS.md) and the [project map](PROJECT_STRUCTURE.md). Record the revision and working tree changes with `git status --short`.
- [x] List route modules with the command below. Inspect exports, including aliases and re-exports. Follow each load to its implementation and consumers. Update the inventory for added, moved or removed routes.
- [x] Record exclusions. The [root layout module](src/routes/+layout.ts) exports only `trailingSlash`. Endpoint handlers and actions are reviewed only where they affect a load.

```sh
rg --files src/routes -g '+page*.ts' -g '+layout*.ts' -g '+page*.js' -g '+layout*.js' | sort
```

## 2. Review each load

Apply this checklist separately to every inventory row. Record evidence or explain why a check does not apply.

- [x] **Scope and types.** Follow [architecture](.agents/rules/architecture.md) and [imports](.agents/rules/imports.md). Confirm page versus shared layout ownership, server versus universal execution and the generated load type from `./$types`. Trace returned fields into typed `PageProps` or `LayoutProps`.
- [x] **Request isolation.** Trace helpers and imports. Keep writes in actions or endpoints. Check for mutable request state shared across visitors, unvalidated inputs, swallowed redirects and private data in logs, HTML or serialized responses.
- [x] **Inheritance.** Follow [routing and layouts](.agents/rules/routing-layout.md). Trace the actual layout chain including any `@` resets. Check missing or shadowed fields. If a universal load follows a server load, verify it forwards required fields.
- [x] **Dependencies.** Check tracked route inputs, event `fetch`, necessary `parent()` calls and independent work that could run concurrently. Verify reused components reflect updated data. Confirm access checks work even when a layout load is reused.
- [ ] **Rendering and forms.** Apply [SSR](.agents/rules/prerendering.md), [localization](.agents/rules/localization.md) and [Superforms](.agents/rules/superforms.md). Distinguish initial load data from action results. Verify a rerun preserves intended feedback without exposing submitted secrets.

## 3. Test the inventory

Run each scenario in English and Arabic.

| Load                                            | URLs                | Expected behavior and review targets                                                                                                                                                                      | Status  |
| ----------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| [Menu](<src/routes/(app)/menu/+page.server.ts>) | `/menu`, `/ar/menu` | Verify stable category IDs, translated text and matching homepage links in both locales.                                                                                                                  | Finding |
| [Homepage](<src/routes/(app)/+page.server.ts>)  | `/`, `/ar`          | Review the missing explicit `PageServerLoad` annotation. Confirm lounge, two players, one hour and no initial errors. Test invalid input, room changes and valid draft creation around Damascus midnight. | Finding |

- [ ] Test direct requests with JavaScript disabled, then hydrated navigation, back navigation and language switching. Check localized destinations, RTL, the expected shell and one main landmark.
- [ ] Compare native and enhanced submissions.

## 4. Report and verify

- [x] For each load, record pass, finding or blocked, with the rule, file and line, scenario, expected and observed behavior, and redacted evidence. List missing test prerequisites explicitly.
- [x] Prioritize unauthorized access and data exposure, then broken SSR, redirects or form behavior, then typing and efficiency. Give each finding a proposed fix and a regression check.
- [x] Run `pnpm check`, `pnpm lint` and `pnpm build`. Use `pnpm preview` for production checks. Isolate unrelated failures and record focused results.
- [ ] Repeat discovery and reconcile every export with the report. Keep blocked cases open. After fixes, rerun affected scenarios and review the diff, including untracked files.

## Local fixes after the checkpoint

All six findings below have been addressed in the working tree. Both page loads use generated types and explicit returns. Only the homepage awaits data and uses `async`. The header marks the current page, booking retains Formsnap with Superforms, the three endpoints run per request and the root no longer mounts Sonner.

- Type checks, production build, focused ESLint and formatting passed. Repository lint stopped on 90 pre-existing formatting issues.
- In English and Arabic, native and enhanced bookings passed VIP, invalid player count, correction and open-session checks. With controlled clocks, the browser and server accepted a midnight booking at 23:59 Damascus time and rejected it at 00:00.
- Mobile menu and language controls restored keyboard focus after Escape. The active link matched the menu in both locales. The sitemap and manifests returned their declared media types. Canonical and alternate URLs matched the local sitemap.
- A cold Chromium menu load at 375px transferred 142,206 JavaScript bytes versus 151,383 before the changes, with 23 requests in each run. This measures the full patch.
- With Formsnap restored, invalid player counts show a localized error and set `aria-invalid` in both modes. Only the hydrated control references the error through `aria-describedby`. The native HTML association remains open.
- Production origin verification remains open. Preview used the local fallback.

## Audit of `81cbf0a`

The checkpoint included the pending route moves, new files, rules and dependency changes. The working tree was clean after commit. Repeated discovery found only the two server loads above. Both belong to individual pages under the root and public layouts. Neither reads private data, writes state, fetches remote data, consumes parent fields or requires route parameters. Both pages use generated `PageProps`. No layout resets, duplicate data keys or universal forwarding issues were found.

### Findings and regression checks

1. **Use async only with await.** The menu returns local categories synchronously. The homepage awaits `superValidate`. Both follow the revised architecture rule without lint exceptions.
2. **The homepage omits its generated load type.** In `src/routes/(app)/+page.server.ts:6–8`, import `PageServerLoad` alongside `Actions` and annotate the export. Rerun type checks and both POST paths. The page already prefers action feedback over initial data. `BookingForm.svelte:19–27` correctly uses the schema input type and untracked initialization.
3. **Menu navigation lacks current-page state.** The accessibility rule requires `aria-current`. Both menu URLs returned zero current links in the header. Set it on the active destination in `header-two.svelte:37` and both branches of `mobile-nav.svelte:25,74` under `src/lib/components/efferd/header/header-two/`. Verify the visible menu link before and after navigation in both locales.
4. **Crawler rules disagree with deployment settings.** Under `src/routes/`, `robots.txt/+server.ts:5`, `sitemap.xml/+server.ts:7` and `manifest.json/+server.ts:6` enable prerendering. SEO and SSR rules specify request-time responses. Align the route options with the rules and retest both localized manifests and crawler content types. Preview served the sitemap as `text/xml` despite the handler specifying `application/xml`.
5. **Formsnap is the project standard.** The original rule conflicted with the booking components. Keep the existing shadcn Form wrappers in `BookingForm.svelte` and `BookingInput.svelte`. Use Field primitives for layout. The Superforms rule now documents this convention.
6. **The root loads an unused toaster.** `src/routes/+layout.svelte:8,26` mounts Sonner across both shells. No toast calls were found in application code. Defer it until a consumer exists and compare initial requests against the performance rule.

### Verification

- Production preview returned 200 for home, menu and admin in English and Arabic. Chromium showed one main landmark, correct direction and no body overflow at 320px without JavaScript and 1280px with JavaScript. All three localized category links matched section IDs. Hydrated coffee navigation and Back worked in both locales.
- Switching languages on the menu preserved the route in both modes. Only hydrated switching preserved `#coffee`. The fallback in `SiteControls.svelte:52` uses the pathname. A fragment is unavailable to SSR.
- Both homepages initialized lounge seating, two players and one hour. Native and enhanced VIP 01 submissions produced localized drafts. Direct POSTs rejected malformed player counts and yesterday at 23:59 with 400, and accepted valid lounge and open VIP 02 bookings tomorrow at 00:00 with 200 using Damascus dates.
- The sitemap listed only home and menu in both locales using the local fallback origin. Robots, sitemap and both manifests returned 200.
- `pnpm check` and `pnpm build` passed. ESLint passed on changed TypeScript and Svelte files. `pnpm lint` stopped at 90 Prettier failures. Only the two added files under `src/lib/components/ui/sonner/` overlapped the commit. Leave installed primitives untouched.
- Still open are a clock-controlled midnight rollover, enhanced invalid submission, keyboard-only mobile navigation and production-origin verification. No application fixes were applied during this audit.
