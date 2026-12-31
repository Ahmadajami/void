import { authStorage } from './storage.js';
import {
	profileSchema,
	type Profile,
	type SignupData,
	type LoginData,
	type AdminLoginData,
	type ResetPasswordData
} from '#lib/schemas/auth/auth.schema.js';
import { enforceRateLimit } from '#lib/server/services/rate-limit.js';
import {
	areaRoles,
	createSession,
	revokeUserSessions,
	requireCurrentSession,
	type AuthContext,
	type IssuedSession,
	type AuthArea
} from '../session/session.bl.js';
import { AuthError } from './errors.js';
import { hashPassword, verifyPassword, newToken, validToken, tokenDigest } from './security.js';
import * as crud from './auth.crud.js';

export async function registerUser({ name, phone, password }: SignupData): Promise<IssuedSession> {
	await enforceRateLimit('signup', phone);
	const hash = await hashPassword(password);
	return authStorage((db) => {
		return db.transaction(async (tx) => {
			const user = await crud.insertUser(tx, name, phone, hash);
			if (!user) throw new AuthError('registration_rejected');
			return createSession(tx, user, null);
		});
	});
}
async function login(
	area: AuthArea,
	value: string,
	password: string,
	previous: AuthContext | null
): Promise<IssuedSession> {
	const club = area === 'club';
	await enforceRateLimit(club ? 'clubLogin' : 'adminLogin', value);
	const candidate = await authStorage((db) =>
		crud.credential(db, club ? 'phone' : 'username', value, areaRoles[area])
	);
	if (!candidate) {
		await hashPassword(password);
		throw new AuthError('invalid_credentials');
	}
	if (!(await verifyPassword(candidate.passwordHash, password)))
		throw new AuthError('invalid_credentials');
	return authStorage((db) => {
		return db.transaction(async (tx) => {
			const user = await crud.lockCredential(tx, candidate.id);
			if (!user || user.passwordHash !== candidate.passwordHash || user.role !== candidate.role)
				throw new AuthError('invalid_credentials');
			return createSession(tx, user, previous);
		});
	});
}
export function loginUser(
	{ phone, password }: LoginData,
	previous: AuthContext | null
): Promise<IssuedSession> {
	return login('club', phone, password, previous);
}
export function loginAdmin(
	{ username, password }: AdminLoginData,
	previous: AuthContext | null
): Promise<IssuedSession> {
	return login('admin', username, password, previous);
}
export async function getOwnProfile(actor: AuthContext): Promise<Profile> {
	if (actor.role !== 'user') throw new AuthError('forbidden');
	const row = await authStorage((db) => crud.profile(db, actor.userId));
	if (!row) throw new AuthError('forbidden');
	return profileSchema.parse(row);
}
export type IssuedReset = { token: string; expiresAt: Date };
// The Admin must first verify the WhatsApp sender against the selected member.
export async function issueMemberReset(actor: AuthContext, memberId: string): Promise<IssuedReset> {
	if (actor.role !== 'admin') throw new AuthError('forbidden');
	return authStorage((db) =>
		db.transaction(async (tx) => {
			const member = await crud.lockVerifiedMember(tx, memberId);
			if (!member) throw new AuthError('forbidden');
			// Check the locked Admin and session after any wait for the member.
			await requireCurrentSession(tx, actor, 'admin');
			await crud.invalidateLinks(tx, member.id);
			const token = newToken();
			const { expiresAt } = await crud.insertLink(tx, member.id, actor.userId, tokenDigest(token));
			await crud.auditIssue(tx, actor.userId, member.id);
			return { token, expiresAt };
		})
	);
}
export async function resetMemberPassword(
	token: string,
	{ password }: ResetPasswordData
): Promise<void> {
	const digest = tokenDigest(token);
	await enforceRateLimit('reset', digest);
	if (!validToken(token)) throw new AuthError('invalid_reset');
	const target = await authStorage((db) => crud.linkTarget(db, digest));
	if (!target) throw new AuthError('invalid_reset');
	const hash = await hashPassword(password);
	await authStorage(async (db) => {
		await db.transaction(async (tx) => {
			// Issuance and consumption both lock the member before writing token rows.
			const member = await crud.lockVerifiedMember(tx, target.userId);
			if (!member || !(await crud.consume(tx, member.id, digest)))
				throw new AuthError('invalid_reset');
			await crud.replacePassword(tx, member.id, hash);
			await crud.invalidateLinks(tx, member.id);
			await revokeUserSessions(tx, member.id);
		});
	});
}
