import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Card, Rank, Suit } from '../playing-cards/types';
import { finishingMoves } from './finishing';
import type { Game } from './types';

const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const card = (rank: Rank, suit: Suit): Card => ({ id: `${rank}-${suit}`, rank, suit });
const upTo = (suit: Suit, rank: Rank) =>
  RANKS.slice(0, RANKS.indexOf(rank) + 1).map(rank => card(rank, suit));

// As in the domain's tests: every card face up, in the columns or the foundations.
const game: Game = {
  id: 'game-1',
  status: 'in-progress',
  isDeadEnd: false,
  canRestart: false,
  canFinish: true,
  canUndo: false,
  restarts: 0,
  undos: 0,
  score: 200,
  drawCount: 1,
  startedAt: '2026-01-01T10:00:00.000Z',
  stockCount: 0,
  legalMoves: [],
  waste: [],
  columns: [
    { faceDownCount: 0, faceUp: [card('K', 'spades'), card('Q', 'hearts'), card('J', 'clubs')] },
    { faceDownCount: 0, faceUp: [card('K', 'hearts'), card('Q', 'clubs'), card('J', 'diamonds')] },
    { faceDownCount: 0, faceUp: [card('K', 'clubs'), card('Q', 'diamonds'), card('J', 'spades')] },
    { faceDownCount: 0, faceUp: [] },
    { faceDownCount: 0, faceUp: [card('K', 'diamonds'), card('Q', 'spades'), card('J', 'hearts')] },
  ],
  foundations: (['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]).map(suit => ({
    suit,
    cards: upTo(suit, '10'),
  })),
};

describe('finishingMoves', () => {
  const moves = finishingMoves(game);

  test('sends up every card left', () => {
    assert.equal(moves.length, 12);
    assert.ok(moves.every(({ to, amount }) => to.type === 'foundation' && amount === 1));
  });

  test('takes the lowest card first, and of those, the leftmost', () => {
    assert.deepEqual(
      moves.slice(0, 5).map(({ from }) => (from.type === 'column' ? from.index : -1)),
      [0, 1, 2, 4, 0],
    );
  });

  test('is nothing when no card fits', () => {
    assert.deepEqual(finishingMoves({ ...game, foundations: [] }), []);
  });
});
