export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export type DrawCount = 1 | 3;

export interface Card {
  id: string;
  rank: Rank;
  suit: Suit;
}

/** In every pile, the last card is the one on top. */
export interface Game {
  id: string;
  status: 'in-progress' | 'won' | 'abandoned';
  score: number;
  drawCount: DrawCount;
  startedAt: string;
  finishedAt?: string;
  stockCount: number;
  waste: Card[];
  columns: { faceDownCount: number; faceUp: Card[] }[];
  foundations: { suit: Suit; cards: Card[] }[];
}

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
