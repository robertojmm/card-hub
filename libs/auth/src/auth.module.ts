import { DATABASE_CONNECTION, Database } from '@card-games/database';
import { DynamicModule } from '@nestjs/common';
import type { Kysely } from 'kysely';

import { createAuth } from './auth';
import { AUTH } from './auth.constants';
import { AuthGuard, PermissionGuard } from './guards';

export class AuthModule {
  static forRoot(
    config: {
      secret: string;
      url: string;
    },
    module?: Partial<{ global: boolean }>,
  ): DynamicModule {
    const Guards = [AuthGuard, PermissionGuard];

    return {
      module: AuthModule,
      global: module?.global,
      providers: [
        ...Guards,

        {
          provide: AUTH,
          useFactory(db: Kysely<Database>) {
            return createAuth({
              db,
              secret: config.secret,
              url: config.url,
            });
          },
          inject: [DATABASE_CONNECTION],
        },
      ],
      exports: [AUTH],
    };
  }
}
