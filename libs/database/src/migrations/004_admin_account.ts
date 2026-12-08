import { hashPassword } from 'better-auth/crypto';
import type { Kysely } from 'kysely';

import { Database } from '../database.type';

const ADMIN_USER_ID = 'hkLiDiMuN4OwYpNUVcM2d8b6j3xZ3Nb2';
const ADMIN_ACCOUNT_ID = 'Dz2qb4BLEsT0trfgylqWeFoMmiXryjcQ';
const DEV_PASSWORD = 'Admin1234!';

export async function up(db: Kysely<Database>): Promise<void> {
  await db
    .insertInto('user')
    .values({
      id: ADMIN_USER_ID,
      name: 'admin',
      email: 'admin@card-hub.com',
      emailVerified: true,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .execute();

  const password = getPassword();

  if (!password) {
    return;
  }

  await db
    .insertInto('account')
    .values({
      id: ADMIN_ACCOUNT_ID,
      userId: ADMIN_USER_ID,
      providerId: 'credential',
      accountId: ADMIN_USER_ID,
      password: await hashPassword(password),
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .execute();
}

export async function down(db: Kysely<Database>): Promise<void> {
  await db.deleteFrom('account').where('id', '=', ADMIN_ACCOUNT_ID).execute();
  await db.deleteFrom('user').where('id', '=', ADMIN_USER_ID).execute();
}

/** The password for dev is public, so in any other environment the admin has none by default. */
function getPassword(): string | undefined {
  const isDeployed = process.env.ENV === 'staging' || process.env.ENV === 'prod';

  return process.env.ADMIN_PASSWORD || (isDeployed ? undefined : DEV_PASSWORD);
}
