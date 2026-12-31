export type FailureCode =
	'invalid_credentials' | 'registration_rejected' | 'invalid_reset' | 'forbidden' | 'unavailable';
export class AuthError extends Error {
	constructor(readonly code: FailureCode) {
		super(code);
	}
}
export class Throttled extends Error {
	readonly code = 'throttled';
	constructor(readonly retrySeconds: number) {
		super('throttled');
	}
}
