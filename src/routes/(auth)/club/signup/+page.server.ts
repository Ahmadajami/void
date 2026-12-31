import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { fail, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { getLocale } from '#lib/paraglide/runtime.js';
import { localizedPath } from '#lib/site.js';
import { signupSchema } from '#lib/schemas/auth/auth.schema.js';
import { registerUser } from '#lib/server/modules/auth/auth.bl.js';
import { authFailure } from '../../form.server.js';
import { sessionCookies, sessionCookieOptions } from '#lib/server/modules/session/session.bl.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.auth) redirect(303, resolve(localizedPath('/club/profile', getLocale())));
	const form = await superValidate(zod4(signupSchema()));
	return { form };
};

export const actions = {
	default: async (event) => {
		const { request, locals, cookies } = event;
		const profile = resolve(localizedPath('/club/profile', getLocale()));
		if (locals.auth) redirect(303, profile);

		const form = await superValidate(request, zod4(signupSchema()));
		const signup = form.data;
		form.data = { name: signup.name, phone: signup.phone, password: '', confirmPassword: '' };
		if (!form.valid) return fail(400, { form });

		let session;
		try {
			session = await registerUser(signup);
		} catch (error) {
			return authFailure(error, form, event, 'registration_rejected');
		}

		cookies.set(sessionCookies.club, session.token, {
			...sessionCookieOptions,
			expires: session.expiresAt
		});
		locals.auth = session.auth;
		redirect(303, profile);
	}
} satisfies Actions;
