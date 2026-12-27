import { routes } from '$app/manifest';
import { resolve } from '$app/paths';
import { baseLocale, locales } from '#lib/paraglide/runtime.js';
import { absoluteUrl, origin } from '#lib/site.js';
import type { RequestHandler } from './$types';

export const prerender = true;

function entriesFor(path: string) {
	const versions = locales.map((locale) => ({
		locale,
		href: absoluteUrl(path, locale).replaceAll('&', '&amp;')
	}));
	const fallback = versions.find(({ locale }) => locale === baseLocale)!;
	const alternates = [...versions, { locale: 'x-default', href: fallback.href }]
		.map(
			({ locale, href }) => `    <xhtml:link rel="alternate" hreflang="${locale}" href="${href}" />`
		)
		.join('\n');

	return versions.map(({ href }) => `  <url>\n    <loc>${href}</loc>\n${alternates}\n  </url>`);
}

export const GET: RequestHandler = () => {
	// Parameterized routes need concrete entries from their data source.
	const entries = routes
		.filter((route) => route.page && route.id.split('/')[1] === '(app)')
		.filter(({ id }) => !id.includes('['))
		.map(({ id }) => new URL(resolve(id), origin).pathname)
		.flatMap(entriesFor)
		.join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
};
