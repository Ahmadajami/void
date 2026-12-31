# Void

This is a bilingual, server-rendered SvelteKit 3 site. Preserve English and Arabic navigation, accessible markup and usable HTML before hydration.

## Start here

1. Check `git status --short` and preserve existing edits. Use `rtk` for compact output when available, or the underlying command for full diagnostics.
2. Read [the project map](PROJECT_STRUCTURE.md) and the relevant rules below before editing. Follow cross-cutting rules by task even when a client ignores file globs. For example, adding a public page involves routing, localization, SEO, SSR and accessibility.
3. For architecture questions, start with `graphify query "your question"` when a local graph exists. Use `graphify path "A" "B"` or `graphify explain "A"` for a focused follow-up. Verify in source, especially Svelte markup. Use targeted searches if the graph is absent or stale.
4. Check version-sensitive advice against installed packages and matching official docs. Prefer the project's SvelteKit 3 APIs over older examples. Flag stale instructions and update them with the relevant change.

**Never modify installed shadcn-svelte components in `src/lib/components/ui/`.** Apply customizations at the call site or in a wrapper under `src/lib/components/app/`. See the [component rules](.agents/rules/components.md).

## Rules by task

| When changing                           | Read                                                   |
| --------------------------------------- | ------------------------------------------------------ |
| Svelte, SvelteKit or tooling            | [Svelte and MCP](.agents/rules/svelte.md)              |
| Imports, aliases or shared types        | [Imports](.agents/rules/imports.md)                    |
| Module boundaries, data or endpoints    | [Architecture](.agents/rules/architecture.md)          |
| Errors, failure responses or logging    | [Error handling](.agents/rules/error-handling.md)      |
| Routes, links or shared layouts         | [Routing and layouts](.agents/rules/routing-layout.md) |
| Components, shadcn or icons             | [Components](.agents/rules/components.md)              |
| Forms, validation or field bindings     | [Superforms](.agents/rules/superforms.md)              |
| Themes, typography or responsive styles | [Design](.agents/rules/design.md)                      |
| Copy, locale switching or RTL           | [Localization](.agents/rules/localization.md)          |
| Markup, navigation or interactions      | [Accessibility](.agents/rules/accessibility.md)        |
| Metadata, indexing or crawler endpoints | [SEO](.agents/rules/seo.md)                            |
| Page generation, SSR or deployment      | [SSR](.agents/rules/prerendering.md)                   |
| GSAP, transitions or motion             | [Animation](.agents/rules/animation.md)                |
| Assets, dependency or loading changes   | [Performance](.agents/rules/performance.md)            |

## Tests and setup

- Ask before creating tests, test dependencies, seeds, mock datasets, bootstrap commands or database initialization scripts. A recommendation alone does not authorize implementation. Existing quality checks and schema migration generation remain available.

## Finish the change

- Run focused checks from the applicable rules. Use `pnpm check` for TypeScript and Svelte, `pnpm lint` for formatting and ESLint, and `pnpm build` for production behavior. For documentation alone, check links and run `pnpm exec prettier --check` on changed Markdown.
- If repository-wide checks fail, isolate changed files and report both results. Avoid unrelated formatting, lockfile changes or generated edits.
- Update the project map when routes, shared modules or build behavior change. Run `graphify update .` after structural code changes. Use the Graphify skill for initial indexing or explicit documentation reindexing.
- Review the diff, including untracked files. Report what was verified and any remaining gaps.
