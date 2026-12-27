import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: { schema: (value) => value || undefined },
	DATABASE_URL_POOLED: { schema: (value) => value || undefined },
	DATABASE_POOL_MAX: {
		schema: (value) => {
			const max = Number(value || 3);
			if (!Number.isSafeInteger(max) || max < 1) {
				throw new Error('DATABASE_POOL_MAX must be a positive integer');
			}
			return max;
		}
	}
});
