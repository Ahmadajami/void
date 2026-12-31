import { defineRelations } from 'drizzle-orm';
import * as schema from './index.js';
export const relations = defineRelations(schema, (r) => ({
	users: {
		sessions: r.many.sessions(),
		resets: r.many.passwordResetTokens({ alias: 'target' }),
		issued: r.many.passwordResetTokens({ alias: 'issuer' }),
		auditLogs: r.many.auditLogs()
	},
	sessions: { user: r.one.users({ from: r.sessions.userId, to: r.users.id, optional: false }) },
	passwordResetTokens: {
		user: r.one.users({
			from: r.passwordResetTokens.userId,
			to: r.users.id,
			alias: 'target',
			optional: false
		}),
		issuer: r.one.users({
			from: r.passwordResetTokens.issuedBy,
			to: r.users.id,
			alias: 'issuer',
			optional: false
		})
	},
	auditLogs: { actor: r.one.users({ from: r.auditLogs.actorId, to: r.users.id, optional: false }) }
}));
