import { requireRole, recordDocumentVisit } from '#lib/server/modules/auth/guards.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const actor = requireRole(event, ['manager', 'admin']);
	await recordDocumentVisit(event, 'admin', actor);
	return {};
};
