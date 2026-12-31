import type { RequestEvent } from '@sveltejs/kit';
import { setError, type SuperValidated } from 'sveltekit-superforms';
import { describeAuthFailure } from '#lib/server/errors/auth.js';
import { reportIncident } from '#lib/server/errors/report.js';
import { AuthError } from '#lib/server/modules/auth/errors.js';

export function authFailure<T extends Record<string, unknown>>(
	cause: unknown,
	form: SuperValidated<T>,
	event: RequestEvent,
	expected: 'invalid_credentials' | 'registration_rejected' | 'invalid_reset'
) {
	if (cause instanceof AuthError && cause.code !== expected && cause.code !== 'unavailable')
		throw cause;
	const failure = describeAuthFailure(cause);
	if (!failure) throw cause;
	if (failure.status === 429) event.setHeaders({ 'retry-after': failure.seconds });
	if (failure.status === 503) reportIncident(event, 503);
	return setError(form, failure.message, { status: failure.status });
}
