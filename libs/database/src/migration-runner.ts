import * as fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspect } from 'node:util';
import { UnknownAny } from '@card-games/custom-types';
import { type Kysely } from 'kysely';
import { FileMigrationProvider, Migrator } from 'kysely/migration';

export async function runMigrations(
  db: Kysely<UnknownAny>,
  logger: {
    log(...args: unknown[]): void;
  },
) {
  const migrationFolder = path.join(__dirname, './migrations');
  const folderExists = await fs
    .access(migrationFolder)
    .then(() => true)
    .catch(() => false);

  if (!folderExists) {
    throw new Error(`Cannot find migration folder '${migrationFolder}'`);
  }

  const migrator = new Migrator({
    db,
    migrationTableName: '_migrations',
    migrationLockTableName: '_migration_lock',

    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder,
      import: modulePath => import(pathToFileURL(modulePath).href),
    }),
  });

  const migrationResult = await migrator.migrateToLatest();
  const failedMigration = migrationResult.results?.find(migration => migration.status === 'Error');

  if (migrationResult.error) {
    throw new Error(
      `[${failedMigration?.migrationName}] Migrations has failed: ${migrationResult.error instanceof Error ? migrationResult.error.message : 'check cause'}`,
      { cause: migrationResult.error },
    );
  }

  const migrationsRunned = migrationResult.results?.reduce(
    (counts, migration) => {
      counts[migration.status]++;

      return counts;
    },
    {
      Success: 0,
      Error: 0,
      NotExecuted: 0,
    },
  ) ?? {
    Success: 0,
    Error: 0,
    NotExecuted: 0,
  };

  logger.log(
    `Migration run ${failedMigration ? 'with errors' : 'successfully'}: ${inspect(migrationsRunned, { colors: false })}`,
  );

  if (failedMigration) {
    throw new Error(`Migration "${failedMigration.migrationName}" failed`, {
      cause: migrationResult.error,
    });
  }
}
