import { sql } from 'drizzle-orm';
import {
	boolean,
	check,
	foreignKey,
	index,
	pgEnum,
	pgTable,
	primaryKey,
	text,
	timestamp,
	unique,
	uuid
} from 'drizzle-orm/pg-core';

export const accountKind = pgEnum('account_kind', ['operator', 'member']);
export const operatorRole = pgEnum('operator_role', ['owner', 'staff']);
export const permission = pgEnum('permission', [
	'orders.process',
	'visits.record',
	'menu.edit',
	'pricing.publish',
	'spaces.edit',
	'venue.edit',
	'history.read',
	'orders.correct',
	'points.adjust',
	'points.transfer',
	'rewards.redeem',
	'accounts.recover',
	'accounts.delete',
	'gifts.manage'
]);
export type Permission = (typeof permission.enumValues)[number];

const instant = (name: string) => timestamp(name, { withTimezone: true });

export const accounts = pgTable(
	'accounts',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		login: text('login').notNull().unique(),
		passwordHash: text('password_hash').notNull(),
		kind: accountKind('kind').notNull(),
		active: boolean('active').default(true).notNull(),
		createdAt: instant('created_at').defaultNow().notNull()
	},
	(t) => [unique().on(t.id, t.kind), check('login_nonempty', sql`btrim(${t.login}) <> ''`)]
);

// The composite reference prevents a member account from acquiring an operator profile.
export const operators = pgTable(
	'operators',
	{
		accountId: uuid('account_id').primaryKey(),
		kind: accountKind('kind').default('operator').notNull(),
		role: operatorRole('role').default('staff').notNull()
	},
	(t) => [
		check('operator_kind_only', sql`${t.kind} = 'operator'`),
		foreignKey({ columns: [t.accountId, t.kind], foreignColumns: [accounts.id, accounts.kind] })
	]
);

export const grants = pgTable(
	'grants',
	{
		operatorId: uuid('operator_id')
			.notNull()
			.references(() => operators.accountId),
		permission: permission('permission').notNull(),
		grantedBy: uuid('granted_by')
			.notNull()
			.references(() => operators.accountId),
		grantedAt: instant('granted_at').defaultNow().notNull()
	},
	(t) => [
		primaryKey({ columns: [t.operatorId, t.permission] }),
		index('grants_granted_by_idx').on(t.grantedBy)
	]
);

export const sessions = pgTable(
	'sessions',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		accountId: uuid('account_id')
			.notNull()
			.references(() => accounts.id, { onDelete: 'cascade' }),
		tokenDigest: text('token_digest').notNull().unique(),
		createdAt: instant('created_at').defaultNow().notNull(),
		expiresAt: instant('expires_at').notNull(),
		revokedAt: instant('revoked_at')
	},
	(t) => [
		index('sessions_account_idx').on(t.accountId),
		index('sessions_expiry_idx').on(t.expiresAt),
		check('session_positive_lifetime', sql`${t.expiresAt} > ${t.createdAt}`)
	]
);

export const auditEntries = pgTable(
	'audit_entries',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		operatorId: uuid('operator_id')
			.notNull()
			.references(() => operators.accountId),
		action: text('action').notNull(),
		resourceType: text('resource_type').notNull(),
		resourceId: text('resource_id').notNull(),
		createdAt: instant('created_at').defaultNow().notNull(),
		reason: text('reason')
	},
	(t) => [
		index('audit_operator_time_idx').on(t.operatorId, t.createdAt),
		index('audit_resource_idx').on(t.resourceType, t.resourceId)
	]
);
