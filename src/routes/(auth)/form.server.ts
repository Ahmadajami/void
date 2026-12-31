import type { RequestEvent } from '@sveltejs/kit';
import { setError, type SuperValidated } from 'sveltekit-superforms';
import { m } from '#lib/paraglide/messages.js';
import { AuthError, Throttled } from '#lib/server/modules/auth/errors.js';

export function authFailure<T extends Record<string, unknown>>(
	error: unknown,
	form: SuperValidated<T>,
	setHeaders: RequestEvent['setHeaders']
) {
	if (error instanceof Throttled) {
		const seconds = String(error.retrySeconds);
		setHeaders({ 'retry-after': seconds });
		return setError(form, m.auth_retry({ seconds }), { status: 429 });
	}
	if (!(error instanceof AuthError)) throw error;

	switch (error.code) {
		case 'invalid_credentials':
			return setError(form, m.auth_credentials(), { status: 401 });
		case 'registration_rejected':
			return setError(form, m.auth_registration());
		case 'unavailable':
			return setError(form, m.auth_unavailable(), { status: 503 });
		default:
			throw error;
	}
}
