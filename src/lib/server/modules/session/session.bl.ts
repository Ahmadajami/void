import { dev } from '$app/env';
import { getDb, type Tx } from '#lib/server/db/index.js';
import type { UserRole, users } from '#lib/server/db/schema/index.js';
import { newToken, tokenDigest, validToken } from '../auth/security.js';
import { protectedOperation } from '../auth/errors.js';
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
export const areaRoles: Record<AuthArea, UserRole[]> = {
	club: ['user'],
	admin: ['manager', 'admin']
};
export async function createSession(
	tx: Tx,
	user: Pick<typeof users.$inferSelect, 'id' | 'role' | 'name'>
): Promise<IssuedSession> {
	const token = newToken();
	const { sessionId, expiresAt } = await crud.insert(
		tx,
		user.id,
		tokenDigest(token),
		user.role === 'user' ? 720 : 12
	);
	return {
		token,
		expiresAt,
		auth: { sessionId, userId: user.id, role: user.role, name: user.name }
	};
}
export async function resolveSession(token: string, area: AuthArea): Promise<AuthContext | null> {
	if (!validToken(token)) return null;
	return protectedOperation(() => crud.lookup(getDb(), tokenDigest(token), areaRoles[area]));
}
export async function revokeSession(token: string, area: AuthArea): Promise<void> {
	if (validToken(token))
		await protectedOperation(() => crud.revoke(getDb(), tokenDigest(token), areaRoles[area]));
}
export async function revokeUserSessions(tx: Tx, userId: string): Promise<void> {
	await crud.revokeAll(tx, userId);
}
