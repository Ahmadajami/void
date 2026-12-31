import { and, eq, gt, inArray, isNotNull, isNull, sql } from 'drizzle-orm';
import type { DbClient, Tx } from '#lib/server/db/index.js';
import {
	authRateLimits as limits,
	users as u,
	passwordResetTokens as resets,
	auditLogs,
	type UserRole
} from '#lib/server/db/schema/index.js';

export async function countAttempt(tx: Tx, scope: string, keyDigest: string, seconds: number) {
	const interval = sql`${seconds} * interval '1 second'`;
	const windowStart = sql`date_bin(${interval},now(),timestamptz 'epoch')`;
	const [result] = await tx
		.insert(limits)
		.values({
			scope,
			keyDigest,
			windowStart,
			attempts: 1,
			expiresAt: sql`${windowStart} + ${interval}`
		})
		.onConflictDoUpdate({
			target: [limits.scope, limits.keyDigest, limits.windowStart],
			set: { attempts: sql`${limits.attempts}+1` }
		})
		.returning({
			attempts: limits.attempts,
			retrySeconds: sql<number>`greatest(1,ceil(extract(epoch from (${limits.expiresAt}-clock_timestamp())))::int)`
		});
	return result;
}
export async function cleanExpired(tx: Tx) {
	await tx.execute(
		sql`delete from ${limits} where ctid in (select ctid from ${limits} where expires_at <= now() order by expires_at limit 32 for update skip locked)`
	);
}

const identity = { id: u.id, name: u.name, role: u.role };
export async function insertUser(tx: Tx, name: string, phone: string, passwordHash: string) {
	const [user] = await tx
		.insert(u)
		.values({ name, phone, passwordHash, role: 'user' })
		.onConflictDoNothing({ target: u.phone })
		.returning(identity);
	return user;
}
export async function credential(
	db: DbClient,
	field: 'username' | 'phone',
	value: string,
	roles: readonly UserRole[]
) {
	const [row] = await db
		.select({ id: u.id, passwordHash: u.passwordHash, role: u.role })
		.from(u)
		.where(and(eq(u[field], value), eq(u.isActive, true), inArray(u.role, roles)));
	return row;
}
export async function lockCredential(tx: Tx, id: string) {
	const [row] = await tx
		.select({ ...identity, passwordHash: u.passwordHash })
		.from(u)
		.where(and(eq(u.id, id), eq(u.isActive, true)))
		.for('update');
	return row;
}

export async function lockVerifiedMember(tx: Tx, id: string) {
	const [member] = await tx
		.select({ id: u.id })
		.from(u)
		.where(
			and(eq(u.id, id), eq(u.role, 'user'), eq(u.isActive, true), isNotNull(u.phoneVerifiedAt))
		)
		.for('update');
	return member;
}

export async function profile(db: DbClient, id: string) {
	const [row] = await db
		.select({ id: u.id, name: u.name })
		.from(u)
		.where(and(eq(u.id, id), eq(u.role, 'user'), eq(u.isActive, true)));
	return row;
}
export async function invalidateLinks(tx: Tx, userId: string) {
	await tx
		.update(resets)
		.set({ usedAt: sql`clock_timestamp()` })
		.where(and(eq(resets.userId, userId), isNull(resets.usedAt)));
}
export async function insertLink(tx: Tx, userId: string, issuedBy: string, tokenHash: string) {
	const [row] = await tx
		.insert(resets)
		.values({
			userId,
			issuedBy,
			tokenHash,
			expiresAt: sql`date_trunc('milliseconds', clock_timestamp()) + interval '15 minutes'`
		})
		.returning({ expiresAt: resets.expiresAt });
	return row;
}
export async function auditIssue(tx: Tx, actorId: string, resourceId: string) {
	await tx
		.insert(auditLogs)
		.values({ actorId, resourceId, resourceType: 'user', action: 'member.reset.issued' });
}
function available(tokenHash: string) {
	return and(
		eq(resets.tokenHash, tokenHash),
		isNull(resets.usedAt),
		gt(resets.expiresAt, sql`clock_timestamp()`)
	);
}
export async function linkTarget(db: DbClient, tokenHash: string) {
	const [row] = await db.select({ userId: resets.userId }).from(resets).where(available(tokenHash));
	return row;
}
export async function consume(tx: Tx, userId: string, tokenHash: string) {
	const [row] = await tx
		.update(resets)
		.set({ usedAt: sql`clock_timestamp()` })
		.where(and(eq(resets.userId, userId), available(tokenHash)))
		.returning({ id: resets.id });
	return row;
}
export async function replacePassword(tx: Tx, id: string, passwordHash: string) {
	await tx
		.update(u)
		.set({ passwordHash, updatedAt: sql`clock_timestamp()` })
		.where(eq(u.id, id));
}
