import { primaryId } from './columns.js';
import { sql } from 'drizzle-orm';
import {
	boolean,
	check,
	integer,
	index,
	pgEnum,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', ['user', 'manager', 'admin']);
export type UserRole = (typeof userRole.enumValues)[number];
const instant = (name: string) => timestamp(name, { withTimezone: true });
const created = () => instant('created_at').defaultNow().notNull();

export const users = pgTable(
	'users',
	{
		id: primaryId(),
		name: text('name').notNull(),
		username: text('username').unique(),
		phone: text('phone').unique(),
		passwordHash: text('password_hash').notNull(),
		role: userRole('role').default('user').notNull(),
		isActive: boolean('is_active').default(true).notNull(),
		phoneVerifiedAt: instant('phone_verified_at'),
		createdAt: created(),
		updatedAt: instant('updated_at').defaultNow().notNull()
	},
	(t) => [
		check('name_required', sql`${t.name} ~ '[^[:space:]]'`),
		check('username_format', sql`${t.username} COLLATE "C" ~ '^[a-z][a-z0-9._-]{2,63}$'`),
		check('phone_format', sql`${t.phone} ~ '^[+]963[1-9][0-9]{7,8}$'`),
		check(
			'role_identity',
			sql`case when ${t.role}='user' then ${t.phone} is not null else ${t.username} is not null end`
		),
		check('verified_phone_present', sql`${t.phoneVerifiedAt} is null or ${t.phone} is not null`)
	]
);

export const passwordResetTokens = pgTable(
	'password_reset_tokens',
	{
		id: primaryId(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id),
		issuedBy: uuid('issued_by')
			.notNull()
			.references(() => users.id),
		tokenHash: text('token_hash').unique().notNull(),
		createdAt: created(),
		expiresAt: instant('expires_at').notNull(),
		usedAt: instant('used_at')
	},
	(t) => [
		index('reset_user_idx').on(t.userId),
		index('reset_issuer_idx').on(t.issuedBy),
		index('reset_expiry_idx').on(t.expiresAt),
		check('reset_positive_lifetime', sql`${t.expiresAt} > ${t.createdAt}`)
	]
);

export const authRateLimits = pgTable(
	'auth_rate_limits',
	{
		scope: text('scope').notNull(),
		keyDigest: text('key_digest').notNull(),
		windowStart: instant('window_start').notNull(),
		attempts: integer('attempts').notNull(),
		expiresAt: instant('expires_at').notNull()
	},
	(t) => [
		primaryKey({ columns: [t.scope, t.keyDigest, t.windowStart] }),
		index('rate_expiry_idx').on(t.expiresAt)
	]
);
export const sessions = pgTable(
	'sessions',
	{
		id: primaryId(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		tokenHash: text('token_hash').notNull().unique(),
		createdAt: instant('created_at').defaultNow().notNull(),
		expiresAt: instant('expires_at').notNull(),
		lastActivityAt: instant('last_activity_at'),
		revokedAt: instant('revoked_at')
	},
	(t) => [
		index('sessions_user_idx').on(t.userId),
		index('sessions_expiry_idx').on(t.expiresAt),
		check('session_positive_lifetime', sql`${t.expiresAt} > ${t.createdAt}`)
	]
);

export const auditLogs = pgTable(
	'audit_logs',
	{
		id: primaryId(),
		actorId: uuid('actor_id')
			.notNull()
			.references(() => users.id),
		action: text('action').notNull(),
		resourceType: text('resource_type').notNull(),
		resourceId: text('resource_id').notNull(),
		createdAt: instant('created_at').defaultNow().notNull(),
		reason: text('reason')
	},
	(t) => [
		index('audit_actor_time_idx').on(t.actorId, t.createdAt),
		index('audit_resource_idx').on(t.resourceType, t.resourceId)
	]
);
