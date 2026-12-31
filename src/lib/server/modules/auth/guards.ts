import { error, type RequestEvent, type ServerLoadEvent } from '@sveltejs/kit';
import { m } from '#lib/paraglide/messages.js';
import type { UserRole } from '#lib/server/db/schema/index.js';
import {
	type AuthContext,
	type AuthArea,
	recordActivity,
	sessionCookies,
	sessionCookieOptions
} from '../session/session.bl.js';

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

export async function recordDocumentVisit(
	event: ServerLoadEvent,
	area: AuthArea,
	actor: AuthContext
): Promise<void> {
	const { request, isDataRequest, isSubRequest, isRemoteRequest } = event;
	// Kit data loads include hover preloads. Only count a browser document navigation.
	if (request.method !== 'GET' || isDataRequest || isSubRequest || isRemoteRequest) return;

	const { headers } = request;
	const site = headers.get('sec-fetch-site');
	if (
		headers.get('sec-fetch-mode') !== 'navigate' ||
		headers.get('sec-fetch-dest') !== 'document' ||
		(site !== 'none' && site !== 'same-origin') ||
		['purpose', 'sec-purpose', 'x-purpose', 'x-moz'].some((name) =>
			/prefetch|prerender|preview/i.test(headers.get(name) ?? '')
		)
	) {
		return;
	}

	const accepted = await recordActivity(actor, area);
	if (!accepted) {
		event.locals.auth = null;
		event.cookies.delete(sessionCookies[area], sessionCookieOptions);
		error(401, m.auth_required());
	}
}
