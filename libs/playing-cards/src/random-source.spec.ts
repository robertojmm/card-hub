import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CardFactory } from './card-factory';
import { generateSeed, isSeed, seededRandom } from './random-source';

const take = (random: () => number, amount: number) =>
  Array.from({ length: amount }, () => random());

describe('seededRandom', () => {
  test('returns the same numbers for the same seed', () => {
    assert.deepEqual(take(seededRandom(42), 10), take(seededRandom(42), 10));
    assert.notDeepEqual(take(seededRandom(42), 10), take(seededRandom(43), 10));
  });

  test('returns numbers in [0, 1)', () => {
    for (const value of take(seededRandom(7), 1000)) {
      assert.ok(value >= 0 && value < 1);
    }
  });

  test('shuffles a standard deck always the same way', () => {
    // Saved games are dealt again from their seed: if this changes, they would get other cards.
    const deck = CardFactory.createStandardDeck();

    deck.shuffle(seededRandom(123456789));

    assert.deepEqual(
      deck
        .getCards()
        .slice(0, 8)
        .map(card => card.id),
      PINNED_TOP,
    );
  });
});

describe('generateSeed', () => {
  test('gives valid seeds, different each time', () => {
    const seeds = Array.from({ length: 20 }, generateSeed);

    assert.ok(seeds.every(isSeed));
    assert.ok(new Set(seeds).size > 1);
  });
});

describe('isSeed', () => {
  test('accepts only whole numbers from 0 to 2³² − 1', () => {
    assert.ok(isSeed(0));
    assert.ok(isSeed(2 ** 32 - 1));
    assert.ok(!isSeed(2 ** 32));
    assert.ok(!isSeed(-1));
    assert.ok(!isSeed(1.5));
    assert.ok(!isSeed('1'));
    assert.ok(!isSeed(undefined));
  });
});

const PINNED_TOP = [
  'K-hearts',
  '9-spades',
  'K-diamonds',
  '3-diamonds',
  '4-hearts',
  '3-clubs',
  'J-hearts',
  '7-diamonds',
];
