import { randomUUID } from 'node:crypto';
import { APIError, type Auth as BetterAuth, type BetterAuthOptions, betterAuth } from 'better-auth';
import { createAuthMiddleware } from 'better-auth/api';
import { type AccessControl, admin, openAPI } from 'better-auth/plugins';
import type { Kysely } from 'kysely';

import { Database } from '@card-games/database';

import { roles } from './roles';
import { accessControl } from './statements';

const ONE_DAY = 60 * 60 * 24;

type AppAdminOptions = {
  defaultRole: 'reader';
  adminRoles: string[];
  ac: AccessControl;
  roles: typeof roles;
};

const adminPlugin: ReturnType<typeof admin<AppAdminOptions>> = admin<AppAdminOptions>({
  defaultRole: 'reader',
  adminRoles: ['admin'],
  ac: accessControl,
  roles,
});

const openApiPlugin = openAPI();

type AuthOptions = Omit<BetterAuthOptions, 'plugins'> & {
  plugins: [typeof adminPlugin, typeof openApiPlugin];
};

export function createAuth({
  db,
  secret,
  url,
}: {
  db: Kysely<Database>;
  secret: string;
  url: string;
}): BetterAuth<AuthOptions> {
  const options: AuthOptions = {
    database: { db, type: 'postgres', casing: 'snake' },
    secret,
    baseURL: url,
    emailAndPassword: { enabled: true, disableSignUp: false },
    advanced: {
      database: {
        joins: true,
        // Not 'uuid': it expects the database to generate ids, which our text columns do not.
        generateId: () => randomUUID(),
        // It would run before our migrations, and fail for good on an empty database.
        validateSchema: false,
      },
    },
    plugins: [adminPlugin, openApiPlugin],

    session: {
      expiresIn: 7 * ONE_DAY,
      updateAge: ONE_DAY,
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },

    hooks: {
      before: createAuthMiddleware(async context => {
        if (context.path !== '/sign-up/email') {
          return;
        }

        await assertUserHasInvitation(context.body.email, db);
      }),
    },

    databaseHooks: {
      user: {
        create: {
          after: async user => await updateUserInvitation({ id: user.id, email: user.email }, db),
        },
      },
    },
  };

  return betterAuth(options);
}

async function assertUserHasInvitation(email: string, db: Kysely<Database>) {
  const invitation = await db
    .selectFrom('invite')
    .selectAll()
    .where('email', '=', email.toLowerCase())
    .where('consumedAt', 'is', null)
    .where('expiresAt', '>', new Date())
    .executeTakeFirst();

  if (!invitation) {
    throw new APIError('FORBIDDEN', { message: 'Invitation not found for this email' });
  }
}

async function updateUserInvitation(user: { id: string; email: string }, db: Kysely<Database>) {
  await db
    .updateTable('invite')
    .where('email', '=', user.email.toLowerCase())
    .set({
      consumedAt: new Date(),
      usedBy: user.id,
      updatedAt: new Date(),
    })
    .execute();
}

export type Auth = ReturnType<typeof createAuth>;
export type UserHasPermission = Auth['api']['userHasPermission'];

type _Session = Auth['$Infer']['Session'];
type _SessionUser = _Session['user'];

export type SessionUser = _SessionUser & {
  // Custom user data we want to store here
};
export type Session = Omit<_Session, 'user'> & {
  user: SessionUser;
};
