import { error } from '@sveltejs/kit';
import { m } from '#lib/paraglide/messages.js';
import { getOwnProfile } from '#lib/server/modules/auth/auth.bl.js';
import { AuthError } from '#lib/server/modules/auth/errors.js';
import { requireRole } from '#lib/server/modules/auth/guards.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const actor = requireRole(event, ['user']);
	try {
		const profile = await getOwnProfile(actor);
		return { profile };
	} catch (cause) {
		if (cause instanceof AuthError) {
			if (cause.code === 'forbidden') error(403, m.auth_forbidden());
			error(503, m.auth_unavailable());
		}
		throw cause;
	}
};
