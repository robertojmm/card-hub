import {
  AccountTable,
  AuthorTable,
  BookTable,
  GameActionHistoryTable,
  GameSessionTable,
  GameTable,
  InviteTable,
  UserTable,
} from './db-tables/index';

export interface Database
  extends AccountTable,
    AuthorTable,
    BookTable,
    GameTable,
    GameActionHistoryTable,
    InviteTable,
    GameSessionTable,
    UserTable {}
