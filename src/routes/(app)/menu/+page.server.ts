import { dev } from '$app/env';
import { m } from '#lib/paraglide/messages.js';
import type { PageServerLoad } from './$types';
import type { Category, Product } from './_menu/types.js';

export const load: PageServerLoad = async () => {
	const categories: Category[] = dev
		? [
				{ id: 'coffee', name: m.menu_coffee() },
				{ id: 'cold', name: m.menu_cold() },
				{ id: 'food', name: m.menu_food() },
				{ id: 'snacks', name: m.menu_snacks() },
				{ id: 'shisha', name: m.home_shisha() }
			]
		: [
				{ id: 'coffee', name: m.home_coffee(), description: m.home_mix() },
				{ id: 'snacks', name: m.home_snacks(), description: m.home_order() },
				{ id: 'shisha', name: m.home_shisha(), description: m.home_flavor() }
			];
	const products: Product[] = dev
		? (await import('./_menu/catalog.server.js')).products.toSorted((a, b) => a.order - b.order)
		: [];
	return { categories, products };
};
