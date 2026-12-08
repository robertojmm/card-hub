import {
  AccountTable,
  AuthorTable,
  BookTable,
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
    InviteTable,
    GameSessionTable,
    UserTable {}
