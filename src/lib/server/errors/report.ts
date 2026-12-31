import type { RequestEvent } from '@sveltejs/kit';

export function reportIncident(
	event: Pick<RequestEvent, 'request' | 'route'>,
	status: 500 | 503
): string | undefined {
	try {
		const incidentId = crypto.randomUUID();
		const method = event.request.method;
		console.error('VOID incident', {
			incidentId,
			status,
			method: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'].includes(method)
				? method
				: 'OTHER',
			route: event.route.id
		});
		return incidentId;
	} catch {
		// Reporting must never replace the original failure.
		return undefined;
	}
}
