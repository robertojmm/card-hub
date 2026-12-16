import type { Nullish } from '@card-hub/custom-types';
import type { DrawCount } from '@card-hub/solitaire-klondike-domain';

export interface DrawCountStats {
  drawCount: DrawCount;
  /** Finished games: won or abandoned. */
  played: number;
  won: number;
  abandoned: number;
  bestScore: Nullish<number>;
  fastestWinInSeconds: Nullish<number>;
}

export interface FinishedGameSummary {
  id: string;
  drawCount: DrawCount;
  status: 'won' | 'abandoned';
  score: number;
  /** How many times it was started over. */
  restarts: number;
  /** How many moves were taken back. */
  undos: number;
  startedAt: string;
  finishedAt: string;
}

export interface BestWin {
  playerName: string;
  score: number;
  /** How many times the game was started over before winning it. */
  restarts: number;
  /** How many moves were taken back before winning it. */
  undos: number;
  wonAt: string;
  /** What the player has scored in every won game with the same draw count, this one included. */
  totalScore: number;
}

/** What has been played, read straight from where games are kept, with no aggregates involved. */
export abstract class SolitaireKlondikeReadModel {
  /** Only for the draw counts the player has finished a game with. */
  abstract statsOf(playerId: string): Promise<DrawCountStats[]>;

  /** Most recent first. */
  abstract finishedGamesOf(playerId: string, limit: number): Promise<FinishedGameSummary[]>;

  /**
   * The best won game of each player, best first. Among ties, the one started over the fewest
   * times comes first, then the one with the fewest moves undone, and then the earliest.
   */
  abstract bestWins(drawCount: DrawCount, limit: number): Promise<BestWin[]>;
}
