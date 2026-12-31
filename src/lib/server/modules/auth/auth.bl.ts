import {
	profileSchema,
	type Profile,
	type SignupData,
	type LoginData,
	type AdminLoginData,
	type ResetPasswordData
} from '#lib/schemas/auth/auth.schema.js';
import { getDb } from '#lib/server/db/index.js';
import { enforceRateLimit } from '#lib/server/services/rate-limit.js';
import {
	areaRoles,
	createSession,
	revokeUserSessions,
	type AuthContext,
	type IssuedSession,
	type AuthArea
} from '../session/session.bl.js';
import { AuthError, protectedOperation } from './errors.js';
import { hashPassword, verifyPassword, newToken, validToken, tokenDigest } from './security.js';
import * as crud from './auth.crud.js';

export async function registerUser({ name, phone, password }: SignupData): Promise<IssuedSession> {
	await enforceRateLimit('signup', phone);
	return protectedOperation(async () => {
		const hash = await hashPassword(password);
		return getDb().transaction(async (tx) => {
			const user = await crud.insertUser(tx, name, phone, hash);
			if (!user) throw new AuthError('registration_rejected');
			return createSession(tx, user);
		});
	});
}
async function login(area: AuthArea, value: string, password: string): Promise<IssuedSession> {
	const club = area === 'club';
	await enforceRateLimit(club ? 'clubLogin' : 'adminLogin', value);
	return protectedOperation(async () => {
		const db = getDb();
		const candidate = await crud.credential(
			db,
			club ? 'phone' : 'username',
			value,
			areaRoles[area]
		);
		if (!candidate) {
			await hashPassword(password);
			throw new AuthError('invalid_credentials');
		}
		if (!(await verifyPassword(candidate.passwordHash, password)))
			throw new AuthError('invalid_credentials');
		return db.transaction(async (tx) => {
			const user = await crud.lockActive(tx, candidate.id);
			if (!user || user.passwordHash !== candidate.passwordHash || user.role !== candidate.role)
				throw new AuthError('invalid_credentials');
			return createSession(tx, user);
		});
	});
}
export function loginUser({ phone, password }: LoginData): Promise<IssuedSession> {
	return login('club', phone, password);
}
export function loginAdmin({ username, password }: AdminLoginData): Promise<IssuedSession> {
	return login('admin', username, password);
}
export async function getOwnProfile(actor: AuthContext): Promise<Profile> {
	if (actor.role !== 'user') throw new AuthError('forbidden');
	return protectedOperation(async () => {
		const row = await crud.profile(getDb(), actor.userId);
		if (!row) throw new AuthError('forbidden');
		return profileSchema.parse(row);
	});
}
export type IssuedReset = { token: string; expiresAt: Date };
// The Admin must first verify the WhatsApp sender against the selected member.
export async function issueMemberReset(actor: AuthContext, memberId: string): Promise<IssuedReset> {
	if (actor.role !== 'admin') throw new AuthError('forbidden');
	return protectedOperation(() =>
		getDb().transaction(async (tx) => {
			const admin = await crud.lockActive(tx, actor.userId);
			if (admin?.role !== 'admin') throw new AuthError('forbidden');
			const member = await crud.lockActive(tx, memberId);
			if (member?.role !== 'user' || !member.phoneVerifiedAt) throw new AuthError('forbidden');
			await crud.invalidateLinks(tx, member.id);
			const token = newToken();
			const { expiresAt } = await crud.insertLink(tx, member.id, admin.id, tokenDigest(token));
			await crud.auditIssue(tx, admin.id, member.id);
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
	await protectedOperation(async () => {
		const db = getDb();
		const target = await crud.linkTarget(db, digest);
		if (!target) throw new AuthError('invalid_reset');
		const hash = await hashPassword(password);
		await db.transaction(async (tx) => {
			// Issuance and consumption both lock the member before writing token rows.
			const member = await crud.lockActive(tx, target.userId);
			if (
				member?.role !== 'user' ||
				!member.phoneVerifiedAt ||
				!(await crud.consume(tx, member.id, digest))
			)
				throw new AuthError('invalid_reset');
			await crud.replacePassword(tx, member.id, hash);
			await crud.invalidateLinks(tx, member.id);
			await revokeUserSessions(tx, member.id);
		});
	});
}
