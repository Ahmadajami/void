# Void

A bilingual SvelteKit 3 starter with TypeScript, Tailwind CSS 4, shadcn-svelte, Paraglide, light and dark themes, and request-time SSR on Vercel.

## Run locally

Use Node.js 24. Corepack selects the pnpm version pinned in [package.json](package.json).

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Visit `/` for English or `/ar` for Arabic. Start with the [homepage](<src/routes/(app)/+page.svelte>) and the [project map](PROJECT_STRUCTURE.md).

## PostgreSQL

Copy [.env.example](.env.example) to `.env` for local development. The current public pages work without a database. Set `DATABASE_URL` to a direct PostgreSQL URL and optionally set `DATABASE_URL_POOLED` for application traffic. If Neon supplies a pooled `DATABASE_URL`, set `DATABASE_URL_UNPOOLED` to its direct URL for Drizzle Kit. Each Node instance defaults to three connections. Use separate preview credentials and synthetic data.

Export tables from the [schema](src/lib/server/db/schema/index.ts). Run `pnpm db:generate`, review the SQL in `drizzle/` and run `pnpm db:check`. Apply reviewed migrations explicitly with `pnpm db:migrate`. Use `pnpm db:studio` to inspect a development database.

## Customize or reuse

1. When starting a separate project, unpack a fresh copy in an empty directory, run `git init -b main` and change the package name in [package.json](package.json).
2. Set the site name and theme color in [site.ts](src/lib/site.ts). Choose light and dark tokens in [layout.css](src/routes/layout.css) and replace the icons in [static/images](static/images/).
3. Edit [English](messages/en.json) and [Arabic](messages/ar.json) together. Add pages in `src/routes/` for the shared layout. Link them from existing HTML in both languages.
4. Set `VITE_SITE_ORIGIN` to your public origin, including HTTPS, before building for production. Configure it in Vercel for production and previews to keep canonical URLs consistent. On Vercel the fallback uses `VERCEL_PROJECT_PRODUCTION_URL`. The local fallback is `http://localhost:5173`. Use [.env.example](.env.example) for local overrides. This value is public.

## Verify and deploy

```sh
corepack pnpm build
corepack pnpm check
corepack pnpm lint
corepack pnpm preview
```

Build first to generate the Paraglide modules. Preview both locales, the language links with JavaScript disabled, the manifests, sitemap and robots file. Import the project root into a new Vercel project. [vercel.json](vercel.json) selects SvelteKit and runs the frozen install, build and type check. Leave output settings at their defaults.
