import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promises as fs } from 'node:fs';
import { FileMigrationProvider, Migrator } from 'kysely';
import { getDb } from './pool.js';

const migrationsFolder = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'migrations');

async function migrateToLatest() {
  const db = getDb();
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({ fs, path, migrationFolder: migrationsFolder }),
  });

  const { error, results } = await migrator.migrateToLatest();

  for (const result of results ?? []) {
    const label = result.status === 'Success' ? 'applied' : result.status === 'Error' ? 'FAILED' : 'skipped';
    console.log(`[migrate] ${result.migrationName}: ${label}`);
  }

  if (error) {
    console.error('[migrate] failed', error);
    process.exit(1);
  }

  await db.destroy();
}

migrateToLatest();
