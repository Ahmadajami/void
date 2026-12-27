import { defineRelations } from 'drizzle-orm';
import * as schema from './index.js';

export const relations = defineRelations(schema, (r) => ({
	accounts: {
		operator: r.one.operators({ from: r.accounts.id, to: r.operators.accountId }),
		sessions: r.many.sessions()
	},
	sessions: {
		account: r.one.accounts({ from: r.sessions.accountId, to: r.accounts.id, optional: false })
	},
	operators: {
		account: r.one.accounts({ from: r.operators.accountId, to: r.accounts.id, optional: false }),
		grants: r.many.grants({ alias: 'recipient' }),
		issuedGrants: r.many.grants({ alias: 'issuer' }),
		auditEntries: r.many.auditEntries()
	},
	grants: {
		operator: r.one.operators({
			from: r.grants.operatorId,
			to: r.operators.accountId,
			alias: 'recipient',
			optional: false
		}),
		issuer: r.one.operators({
			from: r.grants.grantedBy,
			to: r.operators.accountId,
			alias: 'issuer',
			optional: false
		})
	},
	auditEntries: {
		operator: r.one.operators({
			from: r.auditEntries.operatorId,
			to: r.operators.accountId,
			optional: false
		})
	}
}));
