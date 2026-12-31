# VOID HTML and Markdown cleanup plan

**Cleanup started on 2026-12-31.** Testing remains open. Keep the private archive and remaining prototypes through review.

## What stays available

Keep active documentation in place. For historical files, make **one private archive** named `void-review-<date>-<short-commit>.zip` outside the checkout before cleanup. Preserve original paths, linked assets and a copy of this plan. Keep it available through testing. Do not publish the archive in `static/` or commit browser answers.

The inventory covered **19 HTML and 56 Markdown files** tracked or untracked before this plan was added. Generated output, ignored caches and dependencies are outside scope. Recheck the inventory before acting. Treat new or unclassified files as retained.

## 1. Keep in the repository

| Files                                                                                                         | Reason                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [src/app.html](../src/app.html) and [src/error.html](../src/error.html)                                       | SvelteKit document and emergency fallback. Keep both even if a search finds no direct imports.                                                                 |
| [README.md](../README.md), [AGENTS.md](../AGENTS.md), [PROJECT_STRUCTURE.md](../PROJECT_STRUCTURE.md)         | Setup, instructions and current architecture.                                                                                                                  |
| [.agents/rules/](../.agents/rules/) and [.agents/skills/](../.agents/skills/)                                 | Preserve all rules, skill entry points and their references.                                                                                                   |
| [VOID_DISCOVERY.md](../VOID_DISCOVERY.md), [docs/PLAN.md](PLAN.md), [docs/DESIGN.md](DESIGN.md)               | Product decisions, roadmap and design. Review historical role descriptions against the current handoff.                                                        |
| [docs/SCHEMA.md](SCHEMA.md), [docs/auth/backend/](auth/backend/), [docs/error-handling.md](error-handling.md) | Keep the schema, migration order, rollback instructions, all seven briefs, backend README, handoff and error acceptance criteria while integration is pending. |
| [MENU_ROUTE_PLAN.md](../MENU_ROUTE_PLAN.md) and [PERFORMANCE_AUDIT.md](../PERFORMANCE_AUDIT.md)               | Menu work remains open. The audit supplies measured baselines for comparison.                                                                                  |

## 2. Preserve the remaining HTML before removing it from the checkout

The following groups account for the other 17 HTML files. Copying them into the archive does not establish that their tests passed.

| Original files                                                                      | Retention decision                                                                                                                                                      |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `static/auth-review.html`, `static/auth-comparison.html`, `static/lint-review.html` | Preserve together with their original dates and cross-links. The comparison and lint reports were untracked during inventory. Keep through auth, error and lint review. |
| `static/auth-plan.html`, `static/auth-db.html`                                      | Keep the linked pair as historical references only. The current role model and migration instructions take precedence.                                                  |
| `void-questions.html`, `void-round-2.html` through `void-round-6.html`              | Keep in place until answers have been reconciled with the product requirements. These six pages use browser storage. The HTML files alone do not contain saved drafts.  |
| `void-menu.html`                                                                    | Keep available for unfinished ordering and bilingual interaction review. The menu plan links to it.                                                                     |
| `void-neon.html`, `void-gaming-spaces.html`, `void-vip-rooms.html`                  | Preserve visual references until the corresponding homepage sections are accepted on mobile and desktop.                                                                |
| `void-audit.html`, `VOID-Animation-Guide.html`                                      | Preserve the audit evidence and motion reference until performance and device checks are complete.                                                                      |

**First cleanup priority:** the five files under `static/` are served as public assets. Once a verified private copy exists and reviewers have access, remove those five from public delivery in a dedicated change. They can remain available offline throughout testing. Removing files from the checkout does not remove prior deployments or Git history.

## 3. Review the remaining Markdown

| Files                                                                    | Action before retirement                                                                                                                                                |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN_APP_SHELL_PLAN.md`, `docs/ADMIN_AUTH_PLAN.md`                     | Archive the superseded public dashboard and legacy role assumptions. Preserve valid shell checks below. Update references in the backend integration brief and handoff. |
| `MENU_IMPLEMENTATION_PROMPT.md`                                          | Compare with the active menu plan. Transfer any unique requirements and acceptance criteria before retiring the prompt.                                                 |
| `LOAD_AUDIT_PLAN.md`, `ROUTE_LAYOUT_PLAN.md`, `VIEW_TRANSITIONS_PLAN.md` | Keep until the open checks below have results. Preserve the load inventory and any unresolved findings. Repair the menu plan’s layout link before removing its target.  |
| `VOID-Animation-Checkpoint.md`, `VOID-Animation-Optimization.md`         | Keep together until the LG device check is recorded. Preserve measurement instructions, baseline settings and any trace locations before retiring the pair.             |
| `tw-animate-css-skill.md`                                                | Review separately. Its filename alone does not prove duplication. Keep unless the installed skills cover its unique guidance and no workflow uses it.                   |

## 4. Testing record

Leave boxes open until there is evidence. Record the date, revision, environment, outcome and a non-sensitive evidence location beside each result. A blocked check stays open. Keep detailed source checklists until their unique cases are accounted for.

- [ ] **Auth and database.** Follow the [cutover checklist](SCHEMA.md#coordinated-cutover) only in an approved environment. Verify signup, sign-in, rate limits, password reset, area isolation, role changes and revocation. Database-backed verification is pending. No provisioning or migration belongs to this cleanup.
- [ ] **Sliding sessions.** Complete every case in [Step 07](auth/backend/07-sliding-sessions.md#6-acceptance-checklist), including deadline equality, concurrent tabs, lock waits, old rows, outages, cookie behavior and excluded requests. Verify browser logout separately in both areas.
- [ ] **Error handling.** Finish the [error checklist](error-handling.md#acceptance). Localized public 404 and anonymous protected 401 responses were observed in preview. Verify authenticated failures, 429 headers, outages, incident privacy, static fallback and hydrated navigation.
- [ ] **Routing, loads and forms.** Reconcile all load exports. Check English and Arabic SSR without JavaScript, hydrated links, Back, locale switching, native and enhanced forms, private responses and serialized data.
- [ ] **Admin shell.** With authorized Manager and Admin sessions, verify desktop and mobile navigation, keyboard focus, sidebar, language switch, RTL and theme controls. Anonymous access must stay protected. Check one main and skip target, title, noindex and sitemap exclusion without JavaScript. Check collapse, Escape focus return, reduced motion, 200% zoom, hydration warnings, overflow and duplicate scrollbars. Recheck public navigation and shell isolation.
- [ ] **Menu and homepage.** Check 320px, 200% zoom, keyboard focus restoration, both themes, RTL, mobile and desktop visuals. Keep QR ordering, cart, catalog, pricing and fulfillment work in the menu backlog until implemented.
- [ ] **Motion and performance.** Check Home ↔ menu transitions, reduced motion, scroll and focus behavior. Record the actual LG model, browser, pixel ratio and cold-load traces. Compare like-for-like with the performance audit.
- [ ] **Quality checks.** Keep the lint report until its findings are reconciled. The last repository lint run reported 214 formatting issues. Record the current baseline separately from cleanup regressions.

On 2026-12-31 at `ebeafe6` with local changes, `pnpm check` and `pnpm build` passed. Local production preview returned 200 for home and menu and 401 for anonymous admin in both locales. All five former report URLs returned 404. Repository lint stopped before ESLint with 214 Prettier findings. Local logs are under `/tmp/void1231-{check,build,lint}`. Browser and database checks remain open.

After auth integration on the same revision, preview returned 200 for all three forms in both locales, 400 for empty submissions, 303 for anonymous dashboard and profile visits and 401 for anonymous logout POSTs. Native signup HTML included field errors. Check and build passed. Lint stopped at 220 formatting findings, including seven installed files. See `/tmp/auth{check,build,lint}`.

## 5. Execution and recovery

1. **Inventory again.** Run `rtk git status --short` and `git ls-files --cached --others --exclude-standard`. Compare against this list. Preserve uncommitted edits and untracked work. Search Markdown, HTML, source, scripts, configuration and instructions for paths, filenames, anchors and asset references.
2. **Preserve browser data first.** For each questionnaire, use Save JSON in the original browser profile and origin where answers were entered. Check every relevant copy before moving files. If drafts cannot be recovered, leave the corresponding original in place. Keep sensitive answers in approved private storage outside the repository.
3. **Verify the archive.** Copy from the working tree so untracked and modified files are included. Use an explicit file list. Exclude credentials, environment files, database contents and unrelated work. Include a manifest of paths and checksums. Extract to a temporary directory, compare checksums, open linked reports and verify referenced assets. Record the archive location and revision below.
4. **Clean in small batches.** Start with the public reports, then superseded prompts, then accepted prototypes and completed checklists. Update incoming links in the same batch, including discovery, menu and backend references. Point active docs at maintained decisions or this index. Keep archive-only names as plain text. Review each diff before removal. Avoid wildcard deletion, `git clean` and broad resets.
5. **Validate each batch.** Check remaining links and anchors, run focused Prettier on edited Markdown and inspect tracked and untracked changes. After changing static assets, build and preview both locales. Confirm former report URLs no longer return report content, app routes still work and the fallback remains available. Run repository checks for any source changes.
6. **Recover if needed.** Restore only affected paths from the verified archive, including the original untracked versions. Restore their links and repeat the failed checks. Git history alone cannot recover untracked files or browser drafts. Retain the archive until testing is complete and its disposal is separately agreed.

| Archive record                                   | Value                                                                                                                                                                                                |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Private location and source revision             | `../void-review-2026-12-31-ebeafe6.zip` beside the checkout, working tree at `ebeafe6`                                                                                                               |
| Extraction, checksums and offline links verified | 37 entries plus SHA256SUMS. Extracted bytes and local HTML targets verified. Includes original and compatibility paths for artwork and fonts.                                                        |
| Browser answers reconciled                       | Pending                                                                                                                                                                                              |
| Cleanup batches completed                        | Five static reports, both legacy admin plans and the menu prompt archived and removed. [Menu checks](../MENU_ROUTE_PLAN.md#5-acceptance-checks) retained. All root prototypes remain pending review. |
