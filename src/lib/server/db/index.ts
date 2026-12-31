import { relations } from './schema/relations.js';
import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { dev } from '$app/env';
import { DATABASE_POOL_MAX, DATABASE_URL, DATABASE_URL_POOLED } from '$app/env/private';

export class MissingDatabaseConfig extends Error {}

function createDb() {
	const connectionString = DATABASE_URL_POOLED || DATABASE_URL;
	if (!connectionString) throw new MissingDatabaseConfig();

	const pool = new Pool({ connectionString, max: DATABASE_POOL_MAX });
	attachDatabasePool(pool);
	return drizzle({ client: pool, relations });
}

export type Db = ReturnType<typeof createDb>;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type DbClient = Db | Tx;

// Keep a single pool across Vite module reloads in development.
const runtime = globalThis as typeof globalThis & { voidDb?: Db };
let productionDb: Db | undefined;
export function getDb(): Db {
	return dev ? (runtime.voidDb ??= createDb()) : (productionDb ??= createDb());
}
