import type { Migration } from 'kysely/migration';

import * as initial from './001_initial';
import * as betterAuth from './002_better_auth';
import * as invite from './003_invite';
import * as adminAccount from './004_admin_account';
import * as userUuid from './005_user_uuid';
import * as gameSession from './006_game_session';
import * as usernames from './007_usernames';
import * as gameSessionRestarts from './008_game_session_restarts';
import * as gameActionHistory from './009_game_action_history';
import * as dropTemplateTables from './010_drop_template_tables';

/** Listed here, rather than read from the disk, because Vercel only deploys the files we import. */
export const MIGRATIONS: Record<string, Migration> = {
  '001_initial': initial,
  '002_better_auth': betterAuth,
  '003_invite': invite,
  '004_admin_account': adminAccount,
  '005_user_uuid': userUuid,
  '006_game_session': gameSession,
  '007_usernames': usernames,
  '008_game_session_restarts': gameSessionRestarts,
  '009_game_action_history': gameActionHistory,
  '010_drop_template_tables': dropTemplateTables,
};
