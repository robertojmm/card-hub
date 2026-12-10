import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Card, Rank, Suit } from '../playing-cards/types';
import { isLegal, pickMove } from './legal-moves';
import type { Game, Move } from './types';

const card = (rank: Rank, suit: Suit): Card => ({ id: `${rank}-${suit}`, rank, suit });
const empty = { faceDownCount: 0, faceUp: [] };
const column = (index: number) => ({ type: 'column' as const, index });
const foundation = { type: 'foundation' as const };

function gameWith(columns: Game['columns'], legalMoves: Move[]): Game {
  return {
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
    waste: [],
    columns: [...columns, ...Array(7 - columns.length).fill(empty)],
    foundations: [],
    legalMoves,
  };
}

describe('isLegal', () => {
  const game = gameWith([], [{ from: { type: 'waste' }, to: column(3), amount: 1 }]);

  test('accepts the moves the API listed', () => {
    assert.equal(isLegal(game, { from: { type: 'waste' }, to: column(3), amount: 1 }), true);
  });

  test('refuses any other', () => {
    assert.equal(isLegal(game, { from: { type: 'waste' }, to: column(4), amount: 1 }), false);
    assert.equal(isLegal(game, { from: { type: 'waste' }, to: foundation, amount: 1 }), false);
  });
});

describe('pickMove', () => {
  test('prefers the foundation', () => {
    const game = gameWith(
      [],
      [
        { from: { type: 'waste' }, to: column(0), amount: 1 },
        { from: { type: 'waste' }, to: foundation, amount: 1 },
      ],
    );

    assert.deepEqual(pickMove(game, { type: 'waste' }, 1)?.to, foundation);
  });

  test('looks for columns from the next one, and leaves empty ones for last', () => {
    const columns = [
      { faceDownCount: 0, faceUp: [card('Q', 'diamonds')] },
      { faceDownCount: 0, faceUp: [card('Q', 'hearts')] },
      empty,
      { faceDownCount: 1, faceUp: [card('J', 'spades')] },
    ];
    const from = column(3);
    const game = gameWith(columns, [
      { from, to: column(0), amount: 1 },
      { from, to: column(1), amount: 1 },
      { from, to: column(2), amount: 1 },
    ]);

    assert.deepEqual(pickMove(game, from, 1)?.to, column(0));
    assert.deepEqual(
      pickMove({ ...game, legalMoves: game.legalMoves.slice(2) }, from, 1)?.to,
      column(2),
    );
  });

  test('only moves the cards asked for', () => {
    const from = column(0);
    const game = gameWith(
      [{ faceDownCount: 1, faceUp: [card('K', 'spades'), card('Q', 'hearts')] }],
      [{ from, to: column(1), amount: 2 }],
    );

    assert.equal(pickMove(game, from, 1), undefined);
    assert.deepEqual(pickMove(game, from, 2)?.to, column(1));
  });

  test('does not move a king that already heads a column to an empty one', () => {
    const from = column(0);
    const game = gameWith(
      [{ faceDownCount: 0, faceUp: [card('K', 'spades')] }],
      [{ from, to: column(1), amount: 1 }],
    );

    assert.equal(pickMove(game, from, 1), undefined);
  });
});
