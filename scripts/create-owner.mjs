import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { Client } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq, sql } from 'drizzle-orm';
import { accounts, operators, auditEntries } from '../src/lib/server/db/schema/auth.ts';
import { operatorLogin, hashPassword } from '../src/lib/server/auth/credentials.ts';

async function setup() {
	const connectionString = process.env.DATABASE_URL;
	if (!connectionString || !process.stdin.isTTY || !process.stdout.isTTY) throw Error();
	const target = new URL(connectionString);
	const name = target.host + target.pathname;
	let hidden = false;
	const output = new Writable({
		write(chunk, encoding, done) {
			if (!hidden) process.stdout.write(chunk);
			done();
		}
	});
	const prompt = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
	async function secret(label) {
		process.stdout.write(label);
		hidden = true;
		try {
			return await prompt.question('');
		} finally {
			hidden = false;
			process.stdout.write('\n');
		}
	}
	let login, passwordHash;
	try {
		if ((await prompt.question('Type ' + name + ' to confirm the database: ')) !== name) return;
		login = operatorLogin(
			await prompt.question('Username (3–64 ASCII characters, start with a letter): ')
		);
		if (!login) throw Error();
		const password = await secret('Password (15–128 characters): ');
		if (password !== (await secret('Repeat password: '))) throw Error();
		passwordHash = await hashPassword(password);
	} finally {
		prompt.close();
	}
	const client = new Client({ connectionString });
	try {
		await client.connect();
		const created = await drizzle({ client }).transaction(async (tx) => {
			await tx.execute(sql`select pg_advisory_xact_lock(904201, 1)`);
			const existing = await tx
				.select({ id: operators.accountId })
				.from(operators)
				.where(eq(operators.role, 'owner'))
				.limit(1);
			if (existing.length) return false;
			const [{ id }] = await tx
				.insert(accounts)
				.values({ login, passwordHash, kind: 'operator' })
				.returning({ id: accounts.id });
			await tx.insert(operators).values({ accountId: id, role: 'owner' });
			await tx.insert(auditEntries).values({
				operatorId: id,
				action: 'owner.bootstrap',
				resourceType: 'account',
				resourceId: id
			});
			return true;
		});
		console.log(created ? 'Owner created.' : 'Owner already exists. No changes.');
	} finally {
		await client.end();
	}
}
setup().catch(() => {
	console.error('Owner setup failed. Check the terminal, credentials and database configuration.');
	process.exitCode = 1;
});
