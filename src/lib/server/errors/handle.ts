import type { RequestEvent } from '@sveltejs/kit';
import type { HandleServerError } from '@sveltejs/kit/hooks';
import { m } from '#lib/paraglide/messages.js';
import { describeAuthFailure } from './auth.js';
import { reportIncident } from './report.js';

// Direct session responses bypass Kit's error hook.
export function serverFailure(
	event: RequestEvent,
	cause: unknown,
	boundary: 'lookup' | 'page'
): App.Error {
	const failure = describeAuthFailure(cause);
	if (boundary === 'page' && failure?.status === 403) return failure;
	const status = failure?.status === 503 ? 503 : 500;
	return {
		status,
		message: failure?.status === 503 ? failure.message : m.error_unexpected(),
		code: status === 503 ? 'unavailable' : 'internal',
		incidentId: reportIncident(event, status)
	};
}

export const handleError: HandleServerError = (input) => {
	try {
		switch (input.kind) {
			case 'app':
				return;
			case 'framework':
				if (input.error.status === 404) return { message: m.error_not_found() };
				return;
			case 'validation':
				return { status: 400, message: m.error_bad_request() };
			case 'unknown': {
				return serverFailure(input.event, input.error, 'page');
			}
		}
	} catch {
		return { status: 500, message: 'Internal Error' };
	}
};
