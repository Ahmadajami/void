import { page } from '$app/state';
import { resolve } from '$app/paths';
import { getLocale } from '#lib/paraglide/runtime.js';
import { localizedPath } from '#lib/site.js';
import { m } from '#lib/paraglide/messages.js';
export function homeLink(hash: string) {
	return resolve(localizedPath('/', getLocale())) + hash;
}

export function navLinks() {
	return [
		{ href: homeLink('#top'), label: m.home_nav, current: page.route.id === '/(app)' },
		{ href: homeLink('#rooms'), label: m.home_rooms, current: false },
		{
			href: resolve(localizedPath('/menu', getLocale())),
			label: m.home_menu,
			current: page.route.id === '/(app)/menu'
		},
		{ href: homeLink('#visit'), label: m.home_faq, current: false }
	] as const;
}
