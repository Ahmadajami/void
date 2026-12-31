import { authStorage } from '../auth/storage.js';
import { dev } from '$app/env';
import type { Tx } from '#lib/server/db/index.js';
import type { UserRole, users } from '#lib/server/db/schema/index.js';
import { newToken, tokenDigest, validToken } from '../auth/security.js';
import { AuthError } from '../auth/errors.js';
import * as crud from './session.crud.js';

// __Host- cookies require Secure even when expiring them on a local production preview.
export const sessionCookieOptions = { path: '/', secure: !dev } as const;
export const sessionCookies = {
	club: dev ? 'void-club' : '__Host-void-club',
	admin: dev ? 'void-admin' : '__Host-void-admin'
} as const;
export type AuthArea = keyof typeof sessionCookies;
export type AuthContext = { userId: string; sessionId: string; role: UserRole; name: string };
export type IssuedSession = { token: string; expiresAt: Date; auth: AuthContext };

const policy: Record<AuthArea, crud.SessionPolicy> = {
	club: { roles: ['user'], idleMinutes: 7 * 24 * 60, absoluteHours: 30 * 24 },
	admin: { roles: ['manager', 'admin'], idleMinutes: 15, absoluteHours: 12 }
};
export const areaRoles = { club: policy.club.roles, admin: policy.admin.roles };

export async function recordActivity(actor: AuthContext, area: AuthArea): Promise<boolean> {
	return authStorage((db) =>
		db.transaction(async (tx) => {
			if (!(await crud.lockActor(tx, actor))) return false;
			return crud.touch(tx, actor, policy[area]);
		})
	);
}

export async function requireCurrentSession(
	tx: Tx,
	actor: AuthContext,
	area: AuthArea
): Promise<void> {
	if (
		!(await crud.lockActor(tx, actor)) ||
		!(await crud.stillAuthorized(tx, actor, policy[area]))
	) {
		throw new AuthError('forbidden');
	}
}

export async function createSession(
	tx: Tx,
	user: Pick<typeof users.$inferSelect, 'id' | 'role' | 'name'>,
	previous: AuthContext | null
): Promise<IssuedSession> {
	const { roles, absoluteHours } = user.role === 'user' ? policy.club : policy.admin;
	// Only one concurrent sign-in can replace the presented session.
	if (previous && (!roles.includes(previous.role) || !(await crud.revokePrevious(tx, previous)))) {
		throw new AuthError('invalid_credentials');
	}

	const token = newToken();
	const { sessionId, expiresAt } = await crud.insert(
		tx,
		user.id,
		tokenDigest(token),
		absoluteHours
	);
	return {
		token,
		expiresAt,
		auth: { sessionId, userId: user.id, role: user.role, name: user.name }
	};
}

export async function resolveSession(token: string, area: AuthArea): Promise<AuthContext | null> {
	if (!validToken(token)) return null;
	return authStorage((db) => crud.lookup(db, tokenDigest(token), policy[area]));
}

export async function revokeSession(token: string, area: AuthArea): Promise<void> {
	if (validToken(token))
		await authStorage((db) => crud.revoke(db, tokenDigest(token), areaRoles[area]));
}

export async function revokeUserSessions(tx: Tx, userId: string): Promise<void> {
	await crud.revokeAll(tx, userId);
}
