import { error, type RequestEvent } from '@sveltejs/kit';
import { m } from '#lib/paraglide/messages.js';
import type { UserRole } from '#lib/server/db/schema/index.js';
import type { AuthContext } from '../session/session.bl.js';
export function requireAuth(event: Pick<RequestEvent, 'locals'>): AuthContext {
	const actor = event.locals.auth;
	if (!actor) error(401, m.auth_required());
	return actor;
}
export function requireRole(
	event: Pick<RequestEvent, 'locals'>,
	allowedRoles: readonly UserRole[]
): AuthContext {
	const actor = requireAuth(event);
	if (!allowedRoles.includes(actor.role)) error(403, m.auth_forbidden());
	return actor;
}
