import { page } from '$app/state';
import { resolve } from '$app/paths';
import { getLocale } from '#lib/paraglide/runtime.js';
import { localizedPath, unlocalizedPath } from '#lib/site.js';
import { m } from '#lib/paraglide/messages.js';
export function homeLink(hash: string) {
	return resolve(localizedPath('/', getLocale())) + hash;
}

export function navLinks() {
	const path = unlocalizedPath(page.url);
	return [
		{ href: homeLink('#top'), label: m.home_nav, current: path === '/' },
		{ href: homeLink('#rooms'), label: m.home_rooms, current: false },
		{
			href: resolve(localizedPath('/menu', getLocale())),
			label: m.home_menu,
			current: path === '/menu'
		},
		{ href: resolve(localizedPath('/club', getLocale())), label: m.auth_club, current: false },
		{ href: homeLink('#visit'), label: m.home_faq, current: false }
	] as const;
}
