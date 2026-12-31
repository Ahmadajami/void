import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import type { DbClient, Tx } from '#lib/server/db/index.js';
import { sessions as s, users as u, type UserRole } from '#lib/server/db/schema/index.js';

export type SessionPolicy = {
	roles: readonly UserRole[];
	idleMinutes: number;
	absoluteHours: number;
};
type Actor = { sessionId: string; userId: string; role: UserRole };

// Each decision is one statement. PostgreSQL keeps microseconds and elapsed intervals
// even across a daylight saving transition.
const now = sql`statement_timestamp()`;
function valid(policy: SessionPolicy) {
	return and(
		eq(u.isActive, true),
		inArray(u.role, policy.roles),
		isNull(s.revokedAt),
		sql`${now} < least(
			${s.expiresAt},
			${s.createdAt} + ${policy.absoluteHours} * interval '1 hour',
			coalesce(${s.lastActivityAt}, ${s.createdAt}) + ${policy.idleMinutes} * interval '1 minute'
		)`
	);
}

export async function insert(tx: Tx, userId: string, tokenHash: string, hours: number) {
	const [row] = await tx
		.insert(s)
		.values({
			userId,
			tokenHash,
			createdAt: now,
			expiresAt: sql`${now} + ${hours} * interval '1 hour'`
		})
		.returning({ sessionId: s.id, expiresAt: s.expiresAt });
	return row;
}

export async function lookup(db: DbClient, tokenHash: string, policy: SessionPolicy) {
	const [actor] = await db
		.select({ sessionId: s.id, userId: u.id, name: u.name, role: u.role })
		.from(s)
		.innerJoin(u, eq(u.id, s.userId))
		.where(and(eq(s.tokenHash, tokenHash), valid(policy)));
	return actor ?? null;
}

// Acquire both locks before starting the statement whose timestamp decides validity.
// Reset and account changes also lock the user before touching sessions.
export async function lockActor(tx: Tx, actor: Actor) {
	const [user] = await tx.select({ id: u.id }).from(u).where(eq(u.id, actor.userId)).for('update');
	if (!user) return false;
	const [session] = await tx
		.select({ id: s.id })
		.from(s)
		.where(and(eq(s.id, actor.sessionId), eq(s.userId, user.id)))
		.for('update');
	return !!session;
}

function authorized(actor: Actor, policy: SessionPolicy) {
	return and(
		eq(s.id, actor.sessionId),
		eq(s.userId, actor.userId),
		eq(u.id, s.userId),
		eq(u.role, actor.role),
		valid(policy)
	);
}

export async function touch(tx: Tx, actor: Actor, policy: SessionPolicy) {
	const [row] = await tx
		.update(s)
		.set({
			lastActivityAt: sql`greatest(${s.createdAt}, ${s.lastActivityAt}, ${now})`
		})
		.from(u)
		.where(authorized(actor, policy))
		.returning({ id: s.id });
	return !!row;
}

export async function stillAuthorized(tx: Tx, actor: Actor, policy: SessionPolicy) {
	const [row] = await tx
		.select({ id: s.id })
		.from(s)
		.innerJoin(u, eq(u.id, s.userId))
		.where(authorized(actor, policy));
	return !!row;
}

export async function revokePrevious(tx: Tx, actor: Actor) {
	const [row] = await tx
		.update(s)
		.set({ revokedAt: sql`clock_timestamp()` })
		.where(and(eq(s.id, actor.sessionId), eq(s.userId, actor.userId), isNull(s.revokedAt)))
		.returning({ id: s.id });
	return !!row;
}

export async function revoke(db: DbClient, tokenHash: string, roles: readonly UserRole[]) {
	await db
		.update(s)
		.set({ revokedAt: sql`clock_timestamp()` })
		.where(
			and(
				eq(s.tokenHash, tokenHash),
				isNull(s.revokedAt),
				inArray(s.userId, db.select({ id: u.id }).from(u).where(inArray(u.role, roles)))
			)
		);
}

export async function revokeAll(tx: Tx, userId: string) {
	await tx
		.update(s)
		.set({ revokedAt: sql`clock_timestamp()` })
		.where(and(eq(s.userId, userId), isNull(s.revokedAt)));
}
