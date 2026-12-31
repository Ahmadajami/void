import { requireRole } from '#lib/server/modules/auth/guards.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => {
	requireRole(event, ['manager', 'admin']);
	return {};
};
