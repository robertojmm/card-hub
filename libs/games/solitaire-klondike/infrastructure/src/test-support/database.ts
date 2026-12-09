import { PGlite } from '@electric-sql/pglite';
import { CamelCasePlugin, Kysely, PGliteDialect } from 'kysely';

import { type Database, runMigrations } from '@card-hub/database';
import { PlayerId } from '@card-hub/shared-kernel';

/** An actual Postgres, with all the migrations, that lives in memory. */
export async function createDatabase(): Promise<Kysely<Database>> {
  const db = new Kysely<Database>({
    dialect: new PGliteDialect({ pglite: await PGlite.create() }),
    plugins: [new CamelCasePlugin()],
  });

  await runMigrations(db, { log() {} });

  return db;
}

export async function createPlayer(db: Kysely<Database>, username?: string): Promise<PlayerId> {
  const playerId = PlayerId.generate();
  const id = playerId.toPrimitives();

  await db
    .insertInto('user')
    .values({
      id,
      name: username ?? 'player',
      username: username?.toLowerCase(),
      displayUsername: username,
      email: `${id}@card-hub.com`,
      emailVerified: true,
      role: 'reader',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .execute();

  return playerId;
}
