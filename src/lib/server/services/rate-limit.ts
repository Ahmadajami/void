import { RateLimiter, type Rate, type RateLimiterStore } from 'sveltekit-rate-limiter/server';
import { getRequestEvent } from '$app/server';
import { getDb } from '#lib/server/db/index.js';
import { cleanExpired, countAttempt } from '../modules/auth/auth.crud.js';
import { AuthError, Throttled, protectedOperation } from '../modules/auth/errors.js';

const policies = {
	clubLogin: { ip: 20, identity: 4, unit: '15m' },
	adminLogin: { ip: 10, identity: 3, unit: '15m' },
	signup: { ip: 6, identity: 2, unit: 'h' },
	reset: { ip: 5, identity: 2, unit: '15m' }
} as const;

export async function enforceRateLimit(
	operation: keyof typeof policies,
	identity: string
): Promise<void> {
	if (!identity) throw new AuthError('unavailable');
	const policy = policies[operation];
	const retry = await protectedOperation(() => {
		const event = getRequestEvent();
		return getDb().transaction(async (tx) => {
			let retry = 0;
			// A plugin chain stops on denial. Check each budget so both writes commit.
			for (const dimension of ['ip', 'identity'] as const) {
				const scope = operation + '.' + dimension;
				const rate: Rate = [policy[dimension], policy.unit];
				let retrySeconds = 0;
				const store: RateLimiterStore = {
					async add(key, ttlMs) {
						const row = await countAttempt(tx, scope, key, ttlMs / 1000);
						retrySeconds = row.retrySeconds;
						return row.attempts;
					},
					clear() {
						throw new Error('Shared authentication counters expire in PostgreSQL');
					}
				};
				const limiter = new RateLimiter({
					...(dimension === 'ip' ? { IP: rate } : { plugins: [{ rate, hash: () => identity }] }),
					store
				});
				// PostgreSQL already calculated the remaining fixed window at increment time.
				if (await limiter.isLimited(event)) retry = Math.max(retry, retrySeconds);
			}
			await cleanExpired(tx);
			return retry;
		});
	});
	if (retry) throw new Throttled(retry);
}
