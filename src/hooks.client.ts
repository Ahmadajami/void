import type { HandleClientError } from '@sveltejs/kit/hooks';
import { m } from '#lib/paraglide/messages.js';
import { nativeObserver } from '#lib/viewport.js';

// SvelteKit link preloading and Embla both construct observers during startup.
export async function init() {
	if (!nativeObserver) await import('intersection-observer');
}

export const handleError: HandleClientError = (input) => {
	try {
		if (input.kind === 'unknown')
			return { status: 500, code: 'internal', message: m.error_unexpected() };
		if (input.kind === 'framework' && input.error.status === 404)
			return { message: m.error_not_found() };
	} catch {
		return { status: 500, message: 'Internal Error' };
	}
};
