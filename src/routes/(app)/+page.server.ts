import { fail, message, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { m } from '#lib/paraglide/messages.js';
import { bookingSchema } from '#lib/schemas/booking.schema.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const form = await superValidate(
		{ seat: 'lounge', players: 2, hours: 1 },
		zod4(bookingSchema()),
		{ errors: false }
	);
	return { form };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await superValidate(request, zod4(bookingSchema()), {
			// Let Zod parse the entire value, including malformed counts like "2abc".
			preprocessed: ['players', 'hours']
		});
		if (!form.valid) return fail(400, { form });

		const { seat, players, hours, open, date, time } = form.data;
		const seating =
			seat === 'lounge'
				? m.booking_couch({ players: String(players) })
				: m.home_room({ number: seat });
		const duration = open ? m.booking_open() : m.booking_length({ hours: String(hours) });
		return message(form, m.booking_message({ seat: seating, duration, date, time }));
	}
};
