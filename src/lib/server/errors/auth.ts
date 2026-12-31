import { m } from '#lib/paraglide/messages.js';
import { AuthError, Throttled } from '../modules/auth/errors.js';

export function describeAuthFailure(cause: unknown) {
	if (cause instanceof Throttled) {
		const seconds = String(cause.retrySeconds);
		return { status: 429, message: m.auth_retry({ seconds }), seconds } as const;
	}
	if (!(cause instanceof AuthError)) return;
	const code = cause.code;
	switch (code) {
		case 'invalid_credentials':
			return { status: 401, message: m.auth_credentials() } as const;
		case 'registration_rejected':
			return { status: 400, message: m.auth_registration() } as const;
		case 'invalid_reset':
			return { status: 400, message: m.auth_reset() } as const;
		case 'forbidden':
			return { status: 403, message: m.auth_forbidden() } as const;
		case 'unavailable':
			return { status: 503, message: m.auth_unavailable() } as const;
		default:
			code satisfies never;
	}
}
