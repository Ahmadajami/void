import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { fail, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { getLocale } from '#lib/paraglide/runtime.js';
import { localizedPath } from '#lib/site.js';
import { loginSchema } from '#lib/schemas/auth/auth.schema.js';
import { loginUser } from '#lib/server/modules/auth/auth.bl.js';
import { authFailure } from '../form.server.js';
import { sessionCookies, sessionCookieOptions } from '#lib/server/modules/session/session.bl.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, request }) => {
	// A failed native reauthentication POST reruns this load with the original session.
	if (locals.auth && request.method === 'GET') {
		redirect(303, resolve(localizedPath('/club/profile', getLocale())));
	}
	const form = await superValidate(zod4(loginSchema()));
	return { form };
};

export const actions = {
	default: async (event) => {
		const { request, locals, cookies } = event;
		const profile = resolve(localizedPath('/club/profile', getLocale()));

		const form = await superValidate(request, zod4(loginSchema()));
		const credentials = form.data;
		form.data = { phone: credentials.phone, password: '' };
		if (!form.valid) return fail(400, { form });

		let session;
		try {
			session = await loginUser(credentials, locals.auth);
		} catch (error) {
			return authFailure(error, form, event, 'invalid_credentials');
		}

		cookies.set(sessionCookies.club, session.token, {
			...sessionCookieOptions,
			expires: session.expiresAt
		});
		locals.auth = session.auth;
		redirect(303, profile);
	}
} satisfies Actions;
