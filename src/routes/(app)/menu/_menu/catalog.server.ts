import type { Product } from './types.js';

export const products: Product[] = [
	{
		id: 'latte',
		category: 'coffee',
		order: 10,
		name: { en: 'Caffè latte', ar: 'لاتيه' },
		description: {
			en: 'Espresso with steamed milk and a thin layer of foam.',
			ar: 'إسبريسو مع حليب سخن وطبقة رغوة خفيفة.'
		},
		image: 'latte',
		available: true,
		price: 45,
		starting: true,
		options: {
			sizes: [
				{ id: 'regular', name: { en: 'Regular', ar: 'وسط' }, price: 45 },
				{ id: 'large', name: { en: 'Large', ar: 'كبير' }, price: 60 }
			],
			extras: [
				{ id: 'shot', name: { en: 'Extra espresso shot', ar: 'شوت إسبريسو إضافي' }, price: 15 },
				{ id: 'vanilla', name: { en: 'Vanilla syrup', ar: 'سيروب فانيليا' }, price: 10 }
			]
		}
	},
	{
		id: 'espresso',
		category: 'coffee',
		order: 20,
		name: { en: 'Espresso', ar: 'إسبريسو' },
		description: {
			en: 'A short, rich shot with a cocoa finish.',
			ar: 'فنجان قهوة مركّزة بنكهة كاكاو خفيفة.'
		},
		available: true,
		price: 25
	},
	{
		id: 'mocha',
		category: 'coffee',
		order: 30,
		name: { en: 'Mocha', ar: 'موكا' },
		description: {
			en: 'Dark chocolate, espresso and hot milk.',
			ar: 'شوكولا غامقة مع إسبريسو وحليب سخن.'
		},
		available: false,
		price: 55
	},
	{
		id: 'lemonade',
		category: 'cold',
		order: 10,
		name: { en: 'Frozen lemonade', ar: 'ليمون مثلّج' },
		description: {
			en: 'Fresh lemon blended with crushed ice.',
			ar: 'ليمون طازج مخفوق مع تلج مجروش.'
		},
		available: true,
		price: 40,
		starting: true,
		options: {
			mixes: [
				{ id: 'mint', name: { en: 'Lemon and mint', ar: 'ليمون ونعنع' }, price: 40 },
				{ id: 'berry', name: { en: 'Raspberry and lime', ar: 'توت وليمون أخضر' }, price: 50 }
			]
		}
	},
	{
		id: 'tea',
		category: 'cold',
		order: 20,
		name: { en: 'Peach iced tea', ar: 'آيس تي بالدراق' },
		description: {
			en: 'Black tea with peach and lemon over ice.',
			ar: 'شاي أسود مع دراق وليمون وتلج.'
		},
		available: true,
		price: 35
	},
	{
		id: 'toast',
		category: 'food',
		order: 10,
		name: { en: 'Grilled cheese', ar: 'توست جبنة' },
		description: {
			en: 'Toasted sourdough with melted cheddar.',
			ar: 'توست محمّص مع جبنة شيدر دايبة.'
		},
		available: true,
		price: 65
	},
	{
		id: 'popcorn',
		category: 'snacks',
		order: 10,
		name: { en: 'Popcorn', ar: 'بوشار' },
		description: { en: 'A bowl of warm, freshly popped corn.', ar: 'صحن بوشار سخن وطازة.' },
		available: true,
		price: 25,
		options: {
			flavors: [
				{ id: 'salt', name: { en: 'Sea salt', ar: 'ملح بحري' }, price: 25 },
				{ id: 'butter', name: { en: 'Butter', ar: 'زبدة' }, price: 25 }
			]
		}
	},
	{
		id: 'classic',
		category: 'shisha',
		order: 10,
		name: { en: 'Classic shisha', ar: 'أركيلة كلاسيك' },
		description: { en: 'A single flavor or a house blend.', ar: 'نكهة وحدة أو خلطة من خلطاتنا.' },
		available: true,
		price: 150,
		starting: true,
		options: {
			flavors: [
				{ id: 'apple', name: { en: 'Double apple', ar: 'تفاحتين' }, price: 150 },
				{ id: 'grape', name: { en: 'Grape', ar: 'عنب' }, price: 150 }
			],
			mixes: [{ id: 'grape-mint', name: { en: 'Grape and mint', ar: 'عنب ونعنع' }, price: 175 }]
		}
	}
];
