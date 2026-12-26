import { z } from 'zod';
import { m } from '#lib/paraglide/messages.js';

const damascus = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Asia/Damascus',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23'
});

// Only active counts are required. Invalid values are handled by the localized checks below.
const count = z.coerce.number().optional().catch(undefined);

export function bookingSchema() {
	return z
		.object({
			seat: z.enum(['lounge', '01', '02'], { error: m.booking_choose() }),
			players: count,
			date: z.iso.date(m.booking_date_required()),
			time: z.iso.time({ precision: -1, error: m.booking_time_required() }),
			open: z.boolean(),
			hours: count
		})
		.superRefine(({ seat, players, date, time, open, hours }, ctx) => {
			if (seat === 'lounge' && (!players || players < 1 || !Number.isSafeInteger(players)))
				ctx.addIssue({ code: 'custom', path: ['players'], message: m.booking_player_count() });
			if (!open && (!hours || hours < 1 || !Number.isSafeInteger(hours)))
				ctx.addIssue({ code: 'custom', path: ['hours'], message: m.booking_hour_count() });
			if (!date || !time) return;
			const now = Object.fromEntries(
				damascus.formatToParts(new Date()).map(({ type, value }) => [type, value])
			);
			if (date + 'T' + time <= `${now.year}-${now.month}-${now.day}T${now.hour}:${now.minute}`)
				ctx.addIssue({ code: 'custom', path: ['time'], message: m.booking_future() });
		});
}
export type BookingSchema = ReturnType<typeof bookingSchema>;
