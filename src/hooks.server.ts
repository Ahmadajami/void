import { sequence, type Handle } from '@sveltejs/kit/hooks';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { unlocalizedPath } from '#lib/site.js';
import { m } from '#lib/paraglide/messages.js';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		return resolve(
			{ ...event, request },
			{
				transformPageChunk: ({ html }) =>
					html
						.replace('%paraglide.lang%', locale)
						.replace('%paraglide.dir%', getTextDirection(locale))
			}
		);
	});

const privateHeaders = {
	'cache-control': 'private, no-store',
	'x-robots-tag': 'noindex, nofollow'
};

const publicAuthPages = new Set([
	'/admin/login',
	'/club',
	'/club/signup',
	'/club/recovery',
	'/club/reset'
]);

const handleAuth: Handle = async ({ event, resolve }) => {
	const { cookies, locals } = event;
	locals.auth = null;

	const path = unlocalizedPath(event.url);
	const [, area] = path.split('/', 2);
	if (area !== 'admin' && area !== 'club') return resolve(event);

	const { sessionCookies, sessionCookieOptions, resolveSession } =
		await import('#lib/server/modules/session/session.bl.js');
	const name = sessionCookies[area];
	const token = cookies.get(name);
	if (token !== undefined) {
		try {
			locals.auth = await resolveSession(token, area);
		} catch {
			return new Response(m.auth_unavailable(), { status: 503, headers: privateHeaders });
		}
	}

	if (!locals.auth && !publicAuthPages.has(path)) {
		const headers = new Headers(privateHeaders);
		// A direct response skips Kit's delivery of queued cookie deletions.
		if (token !== undefined) {
			headers.set(
				'set-cookie',
				cookies.serialize(name, '', { ...sessionCookieOptions, maxAge: 0 })
			);
		}
		return new Response(m.auth_required(), { status: 401, headers });
	}

	if (!locals.auth && token !== undefined) cookies.delete(name, sessionCookieOptions);
	event.setHeaders(privateHeaders);
	return resolve(event);
};

export const handle = sequence(handleParaglide, handleAuth);
