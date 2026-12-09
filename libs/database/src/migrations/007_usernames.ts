import { type Kysely, sql } from 'kysely';

// Columns of Better Auth's username plugin. Sessions stop keeping where and from what they started.
export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`
    alter table "user"
      add column "username" text unique,
      add column "display_username" text;
  `.execute(db);

  // Users sign in with their username, so the admin account needs one.
  await sql`
    update "user" set "username" = 'admin', "display_username" = 'admin'
    where "email" = 'admin@card-hub.com';
  `.execute(db);

  await sql`update "session" set "ip_address" = null, "user_agent" = null;`.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await sql`alter table "user" drop column "display_username", drop column "username";`.execute(db);
}
