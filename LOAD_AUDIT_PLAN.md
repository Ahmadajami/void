# Void load function audit plan

Audit every SvelteKit route load in the working tree, including untracked routes. Record findings before making fixes. The current inventory contains two page server loads. No universal loads were found.

## 1. Confirm coverage

- [ ] Read [AGENTS.md](AGENTS.md) and the [project map](PROJECT_STRUCTURE.md). Record the revision and working tree changes with `git status --short`.
- [ ] List route modules with the command below. Inspect exports, including aliases and re-exports. Follow each load to its implementation and consumers. Update the inventory for added, moved or removed routes.
- [ ] Record exclusions. The [root layout module](src/routes/+layout.ts) exports only `trailingSlash`. Endpoint handlers and actions are reviewed only where they affect a load.

```sh
rg --files src/routes -g '+page*.ts' -g '+layout*.ts' -g '+page*.js' -g '+layout*.js' | sort
```

## 2. Review each load

Apply this checklist separately to every inventory row. Record evidence or explain why a check does not apply.

- [ ] **Scope and types.** Follow [architecture](.agents/rules/architecture.md) and [imports](.agents/rules/imports.md). Confirm page versus shared layout ownership, server versus universal execution and the generated load type from `./$types`. Trace returned fields into typed `PageProps` or `LayoutProps`.
- [ ] **Request isolation.** Trace helpers and imports. Keep writes in actions or endpoints. Check for mutable request state shared across visitors, unvalidated inputs, swallowed redirects and private data in logs, HTML or serialized responses.
- [ ] **Inheritance.** Follow [routing and layouts](.agents/rules/routing-layout.md). Trace the actual layout chain including any `@` resets. Check missing or shadowed fields. If a universal load follows a server load, verify it forwards required fields.
- [ ] **Dependencies.** Check tracked route inputs, event `fetch`, necessary `parent()` calls and independent work that could run concurrently. Verify reused components reflect updated data. Confirm access checks work even when a layout load is reused.
- [ ] **Rendering and forms.** Apply [SSR](.agents/rules/prerendering.md), [localization](.agents/rules/localization.md) and [Superforms](.agents/rules/superforms.md). Distinguish initial load data from action results. Verify a rerun preserves intended feedback without exposing submitted secrets.

## 3. Test the inventory

Run each scenario in English and Arabic.

| Load                                            | URLs                | Expected behavior and review targets                                                                                                                                                                      | Status  |
| ----------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| [Menu](<src/routes/(app)/menu/+page.server.ts>) | `/menu`, `/ar/menu` | Verify stable category IDs, translated text and matching homepage links in both locales.                                                                                                                  | Pending |
| [Homepage](<src/routes/(app)/+page.server.ts>)  | `/`, `/ar`          | Review the missing explicit `PageServerLoad` annotation. Confirm lounge, two players, one hour and no initial errors. Test invalid input, room changes and valid draft creation around Damascus midnight. | Pending |

- [ ] Test direct requests with JavaScript disabled, then hydrated navigation, back navigation and language switching. Check localized destinations, RTL, the expected shell and one main landmark.
- [ ] Compare native and enhanced submissions.

## 4. Report and verify

- [ ] For each load, record pass, finding or blocked, with the rule, file and line, scenario, expected and observed behavior, and redacted evidence. List missing test prerequisites explicitly.
- [ ] Prioritize unauthorized access and data exposure, then broken SSR, redirects or form behavior, then typing and efficiency. Give each finding a proposed fix and a regression check.
- [ ] Run `pnpm check`, `pnpm lint` and `pnpm build`. Use `pnpm preview` for production checks. Isolate unrelated failures and record focused results.
- [ ] Repeat discovery and reconcile every export with the report. Keep blocked cases open. After fixes, rerun affected scenarios and review the diff, including untracked files.
