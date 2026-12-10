import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Card, Rank, Suit } from '../playing-cards/types';
import { applyMove } from './apply-move';
import type { Game } from './types';

const card = (rank: Rank, suit: Suit): Card => ({ id: `${rank}-${suit}`, rank, suit });
const ids = (cards: Card[]) => cards.map(({ id }) => id);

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
  stockCount: 20,
  legalMoves: [],
  waste: [card('9', 'clubs'), card('2', 'hearts')],
  columns: [
    { faceDownCount: 2, faceUp: [card('6', 'hearts'), card('5', 'spades'), card('4', 'hearts')] },
    { faceDownCount: 0, faceUp: [card('6', 'diamonds')] },
  ],
  foundations: [
    { suit: 'spades', cards: [] },
    { suit: 'hearts', cards: [card('A', 'hearts')] },
  ],
};

describe('applyMove', () => {
  test('moves several cards between columns, keeping their order', () => {
    const { columns } = applyMove(game, {
      from: { type: 'column', index: 0 },
      to: { type: 'column', index: 1 },
      amount: 2,
    });

    assert.deepEqual(ids(columns[0].faceUp), ['6-hearts']);
    assert.deepEqual(ids(columns[1].faceUp), ['6-diamonds', '5-spades', '4-hearts']);
  });

  test('moves the top of the waste to the foundation of its suit', () => {
    const { waste, foundations } = applyMove(game, {
      from: { type: 'waste' },
      to: { type: 'foundation' },
      amount: 1,
    });

    assert.deepEqual(ids(waste), ['9-clubs']);
    assert.deepEqual(ids(foundations[1].cards), ['A-hearts', '2-hearts']);
  });

  test('moves from a foundation to a column', () => {
    const { columns, foundations } = applyMove(game, {
      from: { type: 'foundation', suit: 'hearts' },
      to: { type: 'column', index: 1 },
      amount: 1,
    });

    assert.deepEqual(ids(foundations[1].cards), []);
    assert.deepEqual(ids(columns[1].faceUp), ['6-diamonds', 'A-hearts']);
  });

  test('leaves the original game as it was', () => {
    const before = structuredClone(game);

    applyMove(game, { from: { type: 'waste' }, to: { type: 'column', index: 0 }, amount: 1 });

    assert.deepEqual(game, before);
  });
});
