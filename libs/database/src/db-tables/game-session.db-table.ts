import { ColumnType } from 'kysely';

export interface GameSessionTable {
  gameSession: GameSessionTuple;
}

export interface GameSessionTuple {
  id: string;
  gameId: string;
  playerId: string;
  mode: string;
  status: string;
  score: number;
  /** How many times the game was started over. */
  restarts: ColumnType<number, number | undefined, number>;
  /** How many moves were undone. */
  undos: ColumnType<number, number | undefined, number>;
  startedAt: Date;
  finishedAt: Date | null;
  /** Json. Its shape is up to each game. */
  state: ColumnType<unknown, string, string>;
}
