import { and, eq, gt, inArray, isNull, sql } from 'drizzle-orm';
import type { DbClient, Tx } from '#lib/server/db/index.js';
import { sessions as s, users as u, type UserRole } from '#lib/server/db/schema/index.js';

export async function insert(tx: Tx, userId: string, tokenHash: string, hours: number) {
	const [row] = await tx
		.insert(s)
		.values({
			userId,
			tokenHash,
			expiresAt: sql`date_trunc('second',clock_timestamp()) + ${hours} * interval '1 hour'`
		})
		.returning({ sessionId: s.id, expiresAt: s.expiresAt });
	return row;
}
export async function lookup(db: DbClient, tokenHash: string, roles: UserRole[]) {
	const [actor] = await db
		.select({ sessionId: s.id, userId: u.id, name: u.name, role: u.role })
		.from(s)
		.innerJoin(u, eq(u.id, s.userId))
		.where(
			and(
				eq(s.tokenHash, tokenHash),
				eq(u.isActive, true),
				inArray(u.role, roles),
				gt(s.expiresAt, sql`clock_timestamp()`),
				isNull(s.revokedAt)
			)
		);
	return actor ?? null;
}
export async function revoke(db: DbClient, tokenHash: string, roles: UserRole[]) {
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
