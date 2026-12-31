import { sql } from 'drizzle-orm';
import { uuid } from 'drizzle-orm/pg-core';

export const primaryId = () =>
	uuid('id')
		.primaryKey()
		.default(sql`uuidv7()`);
