import { m } from '#lib/paraglide/messages.js';
import { getLocale, getTextDirection } from '#lib/paraglide/runtime.js';
import { localizedPath, siteName, themeColor } from '#lib/site.js';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const locale = getLocale();
	const icons = [192, 512].flatMap((size) =>
		['any', 'maskable'].map((purpose) => ({
			src: `/images/icon-${size}.png`,
			sizes: `${size}x${size}`,
			type: 'image/png',
			purpose
		}))
	);

	return Response.json(
		{
			id: '/',
			name: siteName,
			short_name: siteName,
			description: m.home_description(),
			lang: locale,
			dir: getTextDirection(locale),
			start_url: localizedPath('/', locale),
			scope: '/',
			display: 'standalone',
			theme_color: themeColor,
			background_color: '#fafafa',
			icons
		},
		{ headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } }
	);
};
