import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { fail, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { getLocale } from '#lib/paraglide/runtime.js';
import { localizedPath } from '#lib/site.js';
import { adminLoginSchema } from '#lib/schemas/auth/auth.schema.js';
import { loginAdmin } from '#lib/server/modules/auth/auth.bl.js';
import { authFailure } from '../../form.server.js';
import { sessionCookies, sessionCookieOptions } from '#lib/server/modules/session/session.bl.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, request }) => {
	// A failed native reauthentication POST reruns this load with the original session.
	if (locals.auth && request.method === 'GET') {
		redirect(303, resolve(localizedPath('/admin', getLocale())));
	}
	const form = await superValidate(zod4(adminLoginSchema()));
	return { form };
};

export const actions = {
	default: async (event) => {
		const { request, locals, cookies } = event;
		const dashboard = resolve(localizedPath('/admin', getLocale()));

		const form = await superValidate(request, zod4(adminLoginSchema()));
		const credentials = form.data;
		form.data = { username: credentials.username, password: '' };
		if (!form.valid) return fail(400, { form });

		let session;
		try {
			session = await loginAdmin(credentials, locals.auth);
		} catch (error) {
			return authFailure(error, form, event, 'invalid_credentials');
		}

		cookies.set(sessionCookies.admin, session.token, {
			...sessionCookieOptions,
			expires: session.expiresAt
		});
		locals.auth = session.auth;
		redirect(303, dashboard);
	}
} satisfies Actions;
