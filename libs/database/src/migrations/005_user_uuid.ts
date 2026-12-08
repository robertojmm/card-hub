import { type Kysely, sql } from 'kysely';

const FOREIGN_KEYS = [
  { table: 'session', column: 'user_id', onDelete: 'cascade' },
  { table: 'account', column: 'user_id', onDelete: 'cascade' },
  { table: 'invite', column: 'used_by', onDelete: 'set null' },
  { table: 'invite', column: 'created_by', onDelete: 'no action' },
] as const;

const UUID_PATTERN = '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

export async function up(db: Kysely<unknown>): Promise<void> {
  await recreateForeignKeys(db, 'cascade');

  // Sessions hold the old ids, so these users will have to sign in again.
  await sql`
    delete from "session"
    where "user_id" !~* ${sql.lit(UUID_PATTERN)} or "impersonated_by" !~* ${sql.lit(UUID_PATTERN)};
  `.execute(db);

  await sql`
    update "user" set "id" = gen_random_uuid()::text where "id" !~* ${sql.lit(UUID_PATTERN)};
  `.execute(db);

  await sql`
    update "account" set "account_id" = "user_id" where "provider_id" = 'credential';
  `.execute(db);
}

/** The original ids cannot be recovered, but uuids are valid ids as well. */
export async function down(db: Kysely<unknown>): Promise<void> {
  await recreateForeignKeys(db, 'no action');
}

async function recreateForeignKeys(
  db: Kysely<unknown>,
  onUpdate: 'cascade' | 'no action',
): Promise<void> {
  for (const { table, column, onDelete } of FOREIGN_KEYS) {
    const name = `${table}_${column}_fkey`;

    await db.schema.alterTable(table).dropConstraint(name).execute();
    await db.schema
      .alterTable(table)
      .addForeignKeyConstraint(name, [column], 'user', ['id'])
      .onDelete(onDelete)
      .onUpdate(onUpdate)
      .execute();
  }
}
