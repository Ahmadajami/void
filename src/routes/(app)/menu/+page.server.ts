import { m } from '#lib/paraglide/messages.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const categories = [
		{ id: 'coffee', name: m.home_coffee(), description: m.home_mix() },
		{ id: 'snacks', name: m.home_snacks(), description: m.home_order() },
		{ id: 'shisha', name: m.home_shisha(), description: m.home_flavor() }
	];
	return { categories };
};
