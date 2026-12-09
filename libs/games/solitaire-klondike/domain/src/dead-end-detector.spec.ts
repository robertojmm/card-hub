import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Suit } from '@card-hub/playing-cards';

import { DeadEndDetector } from './dead-end-detector';
import type { SolitaireKlondikePrimitives } from './solitaire-klondike.game';
import { createGame, gamePrimitives, NOW } from './test-support/game';

const isDeadEnd = (game: SolitaireKlondikePrimitives) => new DeadEndDetector(game).isDeadEnd();

// Only black cards are left out of the foundations, so none can go on another, and their aces are
// face down: nothing can move.
const RED_DONE = { [Suit.Hearts]: 13, [Suit.Diamonds]: 13 };
const BLOCKED_COLUMNS = {
  0: { faceDown: 'AC', faceUp: '5S' },
  1: { faceDown: 'AS', faceUp: '5C' },
  2: { faceUp: '6S' },
  3: { faceUp: '6C' },
  4: { faceUp: '7S' },
  5: { faceUp: '7C' },
  6: { faceUp: '8S' },
};

describe('DeadEndDetector', () => {
  test('is false while a card from the stock can still be played', () => {
    assert.equal(isDeadEnd(gamePrimitives({ columns: { 0: { faceUp: 'AS' } } })), false);
  });

  test('is true when nothing can turn a card over or take one from the stock', () => {
    assert.equal(
      isDeadEnd(gamePrimitives({ foundations: RED_DONE, columns: BLOCKED_COLUMNS })),
      true,
    );
  });

  test('counts every card that drawing brings to the waste', () => {
    const game = gamePrimitives({
      foundations: RED_DONE,
      // A free column, for any of the kings in the stock.
      columns: { ...BLOCKED_COLUMNS, 6: { faceUp: '' } },
      restTo: 'waste',
    });

    assert.equal(isDeadEnd(game), false);
  });

  test('looks past the moves that turn nothing over', () => {
    // The 7 of hearts can go to its foundation, and then the 8 of hearts out of the stock.
    const game = gamePrimitives({
      foundations: { [Suit.Hearts]: 6, [Suit.Diamonds]: 13 },
      columns: { ...BLOCKED_COLUMNS, 6: { faceUp: '8S 7H' } },
    });

    assert.equal(isDeadEnd(game), false);
  });

  test('is false once every card is face up and the stock is empty: it can be finished', () => {
    const game = gamePrimitives({
      foundations: { [Suit.Hearts]: 13, [Suit.Diamonds]: 13, [Suit.Clubs]: 13, [Suit.Spades]: 11 },
      columns: { 0: { faceUp: 'KS' }, 1: { faceUp: 'QS' } },
    });

    assert.equal(isDeadEnd(game), false);
  });
});

describe('SolitaireKlondike.isDeadEnd', () => {
  test('only applies to games in progress', () => {
    const blocked = { foundations: RED_DONE, columns: BLOCKED_COLUMNS };

    assert.equal(createGame(blocked).isDeadEnd(), true);
    assert.equal(createGame({ ...blocked, finishedAt: NOW }).isDeadEnd(), false);
  });
});
