import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Card, Rank, Suit } from '../playing-cards/types';
import { pointedOutBy } from './hint';
import type { Game } from './types';

const card = (rank: Rank, suit: Suit): Card => ({ id: `${rank}-${suit}`, rank, suit });

const game: Game = {
  id: 'game-1',
  status: 'in-progress',
  isDeadEnd: false,
  canRestart: false,
  canFinish: false,
  canUndo: false,
  restarts: 0,
  undos: 0,
  score: 0,
  drawCount: 1,
  startedAt: '2026-01-01T10:00:00.000Z',
  stockCount: 10,
  waste: [card('9', 'clubs'), card('A', 'hearts')],
  columns: [
    { faceDownCount: 2, faceUp: [card('K', 'spades'), card('Q', 'hearts'), card('J', 'clubs')] },
    { faceDownCount: 0, faceUp: [] },
  ],
  foundations: [],
  legalMoves: [],
};

describe('pointedOutBy', () => {
  test('points out the cards to move, and their column', () => {
    const hint = {
      type: 'move' as const,
      move: {
        from: { type: 'column' as const, index: 0 },
        to: { type: 'column' as const, index: 1 },
        amount: 3,
      },
    };

    assert.deepEqual(pointedOutBy(game, hint), {
      cardIds: ['K-spades', 'Q-hearts', 'J-clubs'],
      target: 'column-1',
    });
  });

  test('points out the foundation of the suit of the card', () => {
    const hint = {
      type: 'move' as const,
      move: { from: { type: 'waste' as const }, to: { type: 'foundation' as const }, amount: 1 },
    };

    assert.deepEqual(pointedOutBy(game, hint), {
      cardIds: ['A-hearts'],
      target: 'foundation-hearts',
    });
  });

  test('points out the stock, to draw or to turn the waste over', () => {
    assert.deepEqual(pointedOutBy(game, { type: 'draw' }), { stock: true });
    assert.deepEqual(pointedOutBy(game, { type: 'recycle' }), { stock: true });
  });
});
