import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Suit } from '@card-hub/playing-cards';

import { chooseHint } from './hint';
import { cards } from './test-support/cards';
import { createGame, gamePrimitives, NOW } from './test-support/game';

describe('Hint', () => {
  test('sends cards to their foundation first', () => {
    const game = createGame({
      waste: '9H',
      foundations: { spades: 1 },
      columns: { 0: { faceDown: 'KC', faceUp: '10C' }, 1: { faceDown: 'QD', faceUp: '2S' } },
    });

    assert.deepEqual(game.hint(), {
      type: 'move',
      move: {
        from: { type: 'column', index: 1 },
        to: { type: 'foundation', suit: Suit.Spades },
        amount: 1,
      },
    });
  });

  test('then uncovers a face down card, where the most are hidden', () => {
    const game = createGame({
      waste: '5C',
      columns: {
        0: { faceDown: 'KC', faceUp: '9H' },
        1: { faceDown: 'QD JD 3D', faceUp: '9D' },
        2: { faceUp: '10S' },
        3: { faceDown: '2D', faceUp: '6D' },
      },
    });

    assert.deepEqual(game.hint(), {
      type: 'move',
      move: { from: { type: 'column', index: 1 }, to: { type: 'column', index: 2 }, amount: 1 },
    });
  });

  test('then brings the top of the waste into play', () => {
    const game = createGame({
      waste: '9H',
      columns: { 0: { faceUp: '10C' }, 1: { faceUp: '10S 9D' } },
    });

    assert.deepEqual(game.hint(), {
      type: 'move',
      move: { from: { type: 'waste' }, to: { type: 'column', index: 0 }, amount: 1 },
    });
  });

  test('never only shifts cards between columns', () => {
    // The 9 of diamonds could go onto the 10 of spades, but would uncover nothing.
    const game = createGame({
      columns: { 0: { faceUp: '10C 9D' }, 1: { faceUp: '10S' } },
    });

    assert.deepEqual(game.hint(), { type: 'draw' });
  });

  test('turns the waste over once the stock runs out', () => {
    const game = createGame({ waste: '5C', columns: { 0: { faceUp: '10C' } }, restTo: 'waste' });

    assert.deepEqual(game.hint(), { type: 'recycle' });
  });

  test('gives nothing when no card the stock would bring could be played', () => {
    // Every column holds a low red card: only the stock is left, and what it holds fits nowhere.
    const game = gamePrimitives({
      columns: Object.fromEntries(
        ['2H', '2D', '3H', '3D', '4H', '4D', '5H'].map((code, index) => [index, { faceUp: code }]),
      ),
    });
    const withStock = (code: string) => ({
      ...game,
      stock: cards(code).map(card => card.toPrimitives()),
    });

    assert.equal(chooseHint([], withStock('9S')), undefined);
    assert.deepEqual(chooseHint([], withStock('AS')), { type: 'draw' });
  });

  test('gives nothing once the game is over', () => {
    const game = createGame({ waste: 'AH', finishedAt: NOW });

    assert.equal(game.hint(), undefined);
  });
});
