import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import type { Database } from './types.js';

let db: Kysely<Database> | undefined;

/** Lazily built and reused — every module's repository shares this one connection pool rather than opening its own. */
export function getDb(): Kysely<Database> {
  if (!db) {
    db = new Kysely<Database>({
      dialect: new PostgresDialect({
        pool: new Pool({ connectionString: requireEnv('DATABASE_URL') }),
      }),
    });
  }
  return db;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}
