import { type Kysely, sql } from 'kysely';

import { Database } from '../database.type';

const ADMIN_USER_ID = 'hkLiDiMuN4OwYpNUVcM2d8b6j3xZ3Nb2';
const ADMIN_ACCOUNT_ID = 'Dz2qb4BLEsT0trfgylqWeFoMmiXryjcQ';

export async function up(db: Kysely<Database>): Promise<void> {
  await db
    .insertInto('user')
    .values({
      id: ADMIN_USER_ID,
      name: 'admin',
      email: 'admin@card-games.com',
      emailVerified: true,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .execute();

  await db
    .insertInto('account')
    .values({
      id: ADMIN_ACCOUNT_ID,
      userId: ADMIN_USER_ID,
      providerId: 'credential',
      accountId: ADMIN_USER_ID,
      password:
        '61c22a2dbeb83e619e0fbeea9bcae663:d08e54cab1e0d62260c5d1d350e56870556cfa6323d6dde5b4664343bf70f0ecf97021547e7e0da2256ba6c1ea576435a72e57da8ad7fab83c756838ba6ce400',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .execute();
}

export async function down(db: Kysely<Database>): Promise<void> {
  await db.deleteFrom('account').where('id', '=', ADMIN_ACCOUNT_ID).execute();
  await db.deleteFrom('user').where('id', '=', ADMIN_USER_ID).execute();
}
