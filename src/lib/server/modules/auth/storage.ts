import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import { getDb, MissingDatabaseConfig, type Db } from '#lib/server/db/index.js';
import { AuthError } from './errors.js';

const networkFailures = new Set([
	'ECONNREFUSED',
	'ECONNRESET',
	'ETIMEDOUT',
	'EHOSTUNREACH',
	'ENETUNREACH',
	'ENOTFOUND',
	'EAI_AGAIN',
	'EPIPE'
]);

function unavailable(cause: unknown): boolean {
	if (cause instanceof MissingDatabaseConfig) return true;
	// Drizzle wraps statement errors. Pool acquisition can fail directly.
	const failure = cause instanceof DrizzleQueryError ? cause.cause : cause;
	if (failure instanceof DatabaseError) {
		const code = failure.code ?? '';
		return (
			code.startsWith('08') || ['53300', '57P01', '57P02', '57P03', '57014', '55P03'].includes(code)
		);
	}
	if (!(failure instanceof Error)) return false;
	if ('code' in failure && typeof failure.code === 'string' && networkFailures.has(failure.code))
		return true;
	// node-postgres also emits plain Errors on connection loss.
	return [
		'Connection terminated unexpectedly',
		'Connection terminated',
		'timeout exceeded when trying to connect',
		'Connection terminated due to connection timeout',
		'Query read timeout'
	].includes(failure.message);
}

// Wrap the whole transaction so classification happens after rollback.
export async function authStorage<T>(operation: (db: Db) => Promise<T>): Promise<T> {
	try {
		return await operation(getDb());
	} catch (cause) {
		if (unavailable(cause)) throw new AuthError('unavailable');
		throw cause;
	}
}
