import { redirect, type RequestEvent } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { getLocale } from '#lib/paraglide/runtime.js';
import { localizedPath } from '#lib/site.js';
import { requireRole } from '#lib/server/modules/auth/guards.js';
import {
	revokeSession,
	sessionCookies,
	sessionCookieOptions,
	type AuthArea
} from '#lib/server/modules/session/session.bl.js';

export async function logout(event: RequestEvent, area: AuthArea): Promise<never> {
	requireRole(event, area === 'club' ? ['user'] : ['manager', 'admin']);
	const name = sessionCookies[area];
	const token = event.cookies.get(name);
	if (token) await revokeSession(token, area);
	event.cookies.delete(name, sessionCookieOptions);
	event.locals.auth = null;
	redirect(303, resolve(localizedPath(area === 'club' ? '/club' : '/admin/login', getLocale())));
}
