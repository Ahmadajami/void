import { getOwnProfile } from '#lib/server/modules/auth/auth.bl.js';
import { requireRole, recordDocumentVisit } from '#lib/server/modules/auth/guards.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const actor = requireRole(event, ['user']);
	const profile = await getOwnProfile(actor);
	await recordDocumentVisit(event, 'club', actor);
	return { profile };
};
