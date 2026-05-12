import * as SQLite from 'expo-sqlite';
import { sql as userMigration001 } from './migrations/user/001_initial';
import { sql as catalogMigration001 } from './migrations/catalog/001_initial';

export type Database = SQLite.SQLiteDatabase;

const USER_DB_NAME = 'fitforge_user.db';
const CATALOG_DB_NAME = 'fitforge_catalog.db';

let userDb: Database | null = null;
let catalogDb: Database | null = null;

export async function getUserDb(): Promise<Database> {
  if (!userDb) {
    userDb = await SQLite.openDatabaseAsync(USER_DB_NAME);
    await runMigrations(userDb, 'user', [
      { version: 1, name: 'initial', sql: userMigration001 },
    ]);
  }
  return userDb;
}

export async function getCatalogDb(): Promise<Database> {
  if (!catalogDb) {
    catalogDb = await SQLite.openDatabaseAsync(CATALOG_DB_NAME);
    await runMigrations(catalogDb, 'catalog', [
      { version: 1, name: 'initial', sql: catalogMigration001 },
    ]);
  }
  return catalogDb;
}

async function runMigrations(
  db: Database,
  _namespace: string,
  migrations: { version: number; name: string; sql: string }[]
): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      version INTEGER NOT NULL UNIQUE,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  for (const migration of migrations) {
    const existing = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM _migrations WHERE version = ?',
      [migration.version]
    );
    if (existing && existing.count > 0) continue;

    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.sql);
      await db.runAsync(
        'INSERT INTO _migrations (version, name, applied_at) VALUES (?, ?, ?)',
        [migration.version, migration.name, new Date().toISOString()]
      );
    });
  }
}

export async function closeDatabases(): Promise<void> {
  if (userDb) {
    await userDb.closeAsync();
    userDb = null;
  }
  if (catalogDb) {
    await catalogDb.closeAsync();
    catalogDb = null;
  }
}
