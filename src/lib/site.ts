import { deLocalizeUrl, localizeHref, type Locale } from '#lib/paraglide/runtime.js';
import type { Path } from '$app/types';

export const siteName = 'VOID';
// sRGB equivalent of --color-brand in layout.css for browser and manifest metadata.
export const themeColor = '#b862ff';
export const origin = new URL(
	import.meta.env.VITE_SITE_ORIGIN || import.meta.env.VITE_DEFAULT_SITE_ORIGIN
).origin;

export function unlocalizedPath(url: Pick<URL, 'href'>): string {
	const path = deLocalizeUrl(url).pathname;
	// Match Kit's handling of encoded path characters without decoding reserved separators.
	try {
		return decodeURI(path);
	} catch {
		return path;
	}
}

export function localizedPath(path: string, locale: Locale) {
	return localizeHref(path, { locale }) as Path;
}

export function absoluteUrl(path: string, locale: Locale) {
	return new URL(localizedPath(path, locale), origin).href;
}
