import {
  AccountTable,
  GameActionHistoryTable,
  GameSessionTable,
  GameTable,
  InviteTable,
  UserTable,
} from './db-tables/index';

export interface Database
  extends AccountTable,
    GameTable,
    GameActionHistoryTable,
    InviteTable,
    GameSessionTable,
    UserTable {}
