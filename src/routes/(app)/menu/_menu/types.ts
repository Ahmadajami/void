import type { Locale } from '#lib/paraglide/runtime.js';

type Translation = Record<Locale, string>;
type CategoryId = 'coffee' | 'cold' | 'food' | 'snacks' | 'shisha';
type Option = { id: string; name: Translation; price: number };

export type Product = {
	id: string;
	category: CategoryId;
	order: number;
	name: Translation;
	description: Translation;
	available: boolean;
	image?: 'latte';
	price: number;
	starting?: boolean;
	// Extra prices are surcharges. All other amounts are full prices in new SYP.
	options?: Partial<Record<'sizes' | 'flavors' | 'mixes' | 'extras', Option[]>>;
};
export type Category = { id: CategoryId; name: string; description?: string };
