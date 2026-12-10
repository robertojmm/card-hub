import type { Card, Suit } from '../playing-cards/types';

export type DrawCount = 1 | 3;

/** In every pile, the last card is the one on top. */
export interface Game {
  id: string;
  status: 'in-progress' | 'won' | 'abandoned';
  /** In progress, but impossible to win whatever the player does. */
  isDeadEnd: boolean;
  /** Whether the same cards can be dealt again: only at a dead end. */
  canRestart: boolean;
  /** Whether the cards left can be sent up at once: none face down, nor left to draw. */
  canFinish: boolean;
  /** Whether the last move can be taken back: any made since the deal. */
  canUndo: boolean;
  /** How many times the game has been started over. */
  restarts: number;
  /** How many moves have been taken back. */
  undos: number;
  score: number;
  drawCount: DrawCount;
  startedAt: string;
  finishedAt?: string;
  stockCount: number;
  waste: Card[];
  columns: { faceDownCount: number; faceUp: Card[] }[];
  foundations: { suit: Suit; cards: Card[] }[];
  /** Every move of cards the rules allow now, as the API takes them. */
  legalMoves: Move[];
  /** A move worth making, for a player who asks. */
  hint?: Hint;
}

export type Hint = { type: 'move'; move: Move } | { type: 'draw' } | { type: 'recycle' };

export type MoveSource =
  | { type: 'waste' }
  | { type: 'column'; index: number }
  | { type: 'foundation'; suit: Suit };

export type MoveTarget = { type: 'column'; index: number } | { type: 'foundation' };

export interface Move {
  from: MoveSource;
  to: MoveTarget;
  amount: number;
}
