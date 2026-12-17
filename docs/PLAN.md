# VOID implementation plan

This is a design for review. The [project map](../PROJECT_STRUCTURE.md) describes the current site. [Product requirements](../VOID_DISCOVERY.md) record owner decisions. The [database design](SCHEMA.md) describes proposed data and constraints. Routes, permission keys and operational targets below are proposals.

## Architecture

Keep one SvelteKit application. Use server loads for reads, form actions for mutations and server-only modules for database access, validation, pricing, sessions and permission checks. Keep database credentials out of public environment variables and client code. Use separate credentials and synthetic records for preview. Ship the initial optimized photos with the site. Evaluate free storage for dashboard uploads.

The installed versions at review were SvelteKit 3.5.3, adapter-vercel 7.0.5 and Paraglide 3.5.1. Keep the root prerender default. Use [route-level rendering options](https://svelte.dev/docs/kit/page-options) for the live menu, private pages and actions. Render the menu on each request with current published prices and availability and avoid stale shared caches. Keep descriptions, prices and navigation available in initial HTML. When homepage content becomes editable, render it on request too. Avoid a rebuild workflow for staff edits.

### Routes and navigation

| English          | Arabic              | Responsibility                                                       |
| ---------------- | ------------------- | -------------------------------------------------------------------- |
| /                | /ar                 | Gallery, primary menu link, rooms, hours, map, WhatsApp and Club     |
| /menu            | /ar/menu            | All categories, optional spot code, item options and cart            |
| /checkout        | /ar/checkout        | Confirm location, resolve price changes and prepare WhatsApp message |
| /club            | /ar/club            | Join, sign in and request recovery                                   |
| /club/profile    | /ar/club/profile    | Balance, reward requests, subscription and deletion request          |
| /club/reset      | /ar/club/reset      | Complete a single-use reset                                          |
| /admin           | /ar/admin           | Staff sign-in and permitted starting view                            |
| /admin/{section} | /ar/admin/{section} | orders, visits, menu, spaces, members, rewards, settings, staff      |

Only home exists among these pages today. Use the same routes with localized URLs. Preserve the location code when switching languages. Keep the cart while changing locale. Provide a full-page form alternative to the bottom sheet. Keep keyboard focus visible above the cart and restore focus on close.

Index home and menu only at launch. Canonicalize menu QR links to the clean menu URL. Use reciprocal alternates and x-default. Explicitly filter the sitemap and mark other pages noindex. Protect private data with server authorization and private, no-store responses.

### Language recommendation

Keep / and /ar stable when shared. Preserve the existing URL-first routing. For neutral QR and campaign links such as /go/menu?spot=c03, use a request-time redirect that checks a saved explicit language first, then browser preference, then English. Use [Paraglide language strategies](https://paraglidejs.com/strategy) to resolve supported locales. Only allow known destinations and validated spot codes. Avoid caching this redirect across visitors. On a direct first visit to / in an Arabic browser, offer a switch to Arabic. Never silently override an explicit language link. Test with JavaScript disabled and Arabic RTL before hydration.

## Staff access

Owner has full access and alone grants or revokes individual Staff permissions. Staff start with none. Check the current grant on every protected read and write. Never infer authorization from a hidden button. Record sensitive changes with actor, time and reason.

| Proposed grant   | Allowed operation                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------------- |
| orders.process   | Look up one reference, edit unpaid items, receive, confirm payment, enter a late sale after duplicate check |
| visits.record    | Quick-add a paid gaming visit or confirm a separate return                                                  |
| menu.edit        | Edit categories, products, options, photos, prices and sold-out flags                                       |
| pricing.publish  | Preview and publish exchange rate changes across the catalog                                                |
| spaces.edit      | Manage room details, couches, labels and QR codes                                                           |
| venue.edit       | Edit opening hours, gallery, links and public contact information                                           |
| history.read     | Open a member’s purchase history                                                                            |
| orders.correct   | Correct a paid order with a recorded reason                                                                 |
| points.adjust    | Adjust points manually for refunds                                                                          |
| points.transfer  | Approve a transfer after identity checks                                                                    |
| rewards.redeem   | Verify and redeem a reward                                                                                  |
| accounts.recover | Handle verified recovery requests                                                                           |
| accounts.delete  | Handle account deletion requests                                                                            |
| gifts.manage     | Manage birthday gifts and record redemption                                                                 |

Start authorized order staff at reference lookup. Others see only granted actions or a message that access is pending. Keep staff grants, points rate and reward definitions with the owner by default. A payment lookup must not reveal unrelated member history.

## Order and loyalty workflow

1. Store item IDs, option IDs and quantities locally for retry. Avoid storing personal details or session credentials in the cart. Revalidate location and item availability on the server. Show unavailable lines for correction.
2. Recalculate against one published price version. Return the old and new totals for approval when changed. Check again on submit. Persist a pending request and immutable quoted lines only after approval. Reuse the same request key on retries so a lost response cannot create duplicate sales.
3. Open WhatsApp with the reference and quoted details. Measure clicks separately from receipt. Staff mark received when the message arrives. Delete unconfirmed request details after 24 hours. Received requests remain available for later payment entry.
4. For late WhatsApp sales, reuse the original reference. Check for prior entry and warn on possible matches by time, location and total. Never auto-merge similar orders. Record the actual service time in Damascus.
5. In one transaction, record payment and credit an eligible verified member once per visit. A gaming-only visit works without an order. A second order during the same visit earns no additional points. Staff explicitly open a separate visit for a return. Use the rate applicable at service time. Adjust refunds manually with a reason.
6. Keep signup optional. Match the sender before linking an existing membership. Verify redemption manually through the registered WhatsApp number. Keep reset tokens short-lived and single-use, invalidate old sessions and never log tokens. See [OWASP recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html).

## Launch operations · $0 per month

- **Hosting.** Keep the current adapter while developing locally. [Vercel Hobby terms, section 4](https://vercel.com/legal/terms) restrict use to personal or non-commercial projects. Evaluate [Cloudflare Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) for the lounge. Test the [SvelteKit adapter](https://developers.cloudflare.com/workers/framework-guides/web-apps/sveltekit/), sign-in CPU usage, access from Damascus and preview privacy before switching. No provider change has been made.
- **Database.** Use [Neon Free](https://neon.com/pricing) for orders, points and the catalog. Use included restore history only, currently up to six hours or 1 GB of changes, whichever comes first. Older changes may be unrecoverable. No scheduled exports, paid backup service or recovery commitments.
- **Analytics.** Use [PostHog’s free product analytics allowance](https://posthog.com/pricing) directly. Send only explicit menu views and WhatsApp clicks. Disable autocapture and replay. Omit phone numbers, message text, full URLs and private pages. No duplicate metrics table or analytics dashboard. Orders work even when analytics is blocked.
- **Purchase history.** Proposed default of 12 months before unlinking purchases from members while preserving balances. Handle verified deletion requests sooner. Keep this separate from database restore history.

Review actual usage before adding infrastructure. Stay on free tiers and defer paid features.

## Delivery roadmap

Follow the [design system](DESIGN.md) when building the bilingual ordering flow.

| Phase            | Output                                                                       | Exit check                                                                                        |
| ---------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1. Foundation    | Private preview, migrations, owner login, permission checks                  | Anonymous preview blocked, zero-grant Staff denied                                                |
| 2. Catalog       | Import supplied bilingual menu, images, option limits, rates and stock flags | Owner verifies real prices, rounding and availability on reload                                   |
| 3. Public site   | Gallery, room sections, QR menu, cart, navigation and reservations           | Arabic and English work at 320px, keyboard and no-script paths checked                            |
| 4. Ordering      | Repricing, WhatsApp handoff, payment lookup, visit recording                 | Retry, changed price, 24-hour expiry and duplicate payment tests pass                             |
| 5. Club          | Optional signup, points, gifts, recovery, deletion and history               | Check separate visits, repeat redemption, revoked access and retention                            |
| 6. Launch review | Protected walkthrough using test data and owner-provided assets              | Verify production build, sitemap, access from Damascus and owner acceptance before public release |

Run pnpm check, pnpm lint and pnpm build on implementation changes. Events, offers and additional branches remain outside this launch.
