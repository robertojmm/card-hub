import type { ColumnType, Generated } from 'kysely';

export interface GameActionHistoryTable {
  gameActionHistory: GameActionHistoryTuple;
}

/** One action done in a game in progress. */
export interface GameActionHistoryTuple {
  id: Generated<string>;
  gameSessionId: string;
  /** Counts the actions of each game from 1, in the order they were done. */
  sequence: number;
  /** Json: the domain events the action gave rise to. */
  events: ColumnType<unknown, string, string>;
  /** Json: the game as the action left it. Its shape is up to each game. */
  stateAfter: ColumnType<unknown, string, string>;
  createdAt: Generated<Date>;
}
