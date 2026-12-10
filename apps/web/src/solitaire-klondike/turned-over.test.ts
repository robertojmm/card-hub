import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Card, Rank, Suit } from '../playing-cards/types';
import { applyMove } from './apply-move';
import { turnedOver } from './turned-over';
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
  waste: [card('9', 'clubs')],
  columns: [
    { faceDownCount: 2, faceUp: [card('J', 'hearts')] },
    { faceDownCount: 0, faceUp: [card('Q', 'spades')] },
  ],
  foundations: [{ suit: 'hearts', cards: [card('A', 'hearts')] }],
  legalMoves: [],
};

const ids = (cards: Set<string>) => [...cards].sort();

describe('turnedOver', () => {
  test('is the card uncovered in a column', () => {
    const moved = applyMove(game, {
      from: { type: 'column', index: 0 },
      to: { type: 'column', index: 1 },
      amount: 1,
    });
    const answered = structuredClone(moved);
    answered.columns[0] = { faceDownCount: 1, faceUp: [card('5', 'clubs')] };

    // While the API decides, nothing has been turned over yet.
    assert.deepEqual(ids(turnedOver(game, moved)), []);
    assert.deepEqual(ids(turnedOver(moved, answered)), ['5-clubs']);
  });

  test('are the cards drawn from the stock', () => {
    const drawn = {
      ...game,
      stockCount: 7,
      waste: [...game.waste, card('2', 'clubs'), card('3', 'clubs'), card('4', 'clubs')],
    };

    assert.deepEqual(ids(turnedOver(game, drawn)), ['2-clubs', '3-clubs', '4-clubs']);
  });

  test('are none when cards only move around', () => {
    const moved = applyMove(game, {
      from: { type: 'waste' },
      to: { type: 'column', index: 0 },
      amount: 1,
    });

    assert.deepEqual(ids(turnedOver(game, moved)), []);
  });

  test('are none when the cards are dealt', () => {
    const dealt = {
      ...game,
      waste: [],
      columns: [{ faceDownCount: 0, faceUp: [card('K', 'clubs')] }],
    };

    assert.deepEqual(ids(turnedOver(undefined, game)), []);
    assert.deepEqual(ids(turnedOver(game, { ...dealt, id: 'game-2' })), []);
    assert.deepEqual(ids(turnedOver(game, { ...dealt, restarts: 1 })), []);
  });

  test('are none when a move is undone, even if cards come back from the stock', () => {
    const undone = { ...game, stockCount: 9, waste: [card('9', 'clubs'), card('2', 'spades')] };

    assert.deepEqual(ids(turnedOver(game, { ...undone, undos: 1 })), []);
  });
});
