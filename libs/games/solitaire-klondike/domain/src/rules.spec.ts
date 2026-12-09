import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  canFollowInColumn,
  canPlaceOnColumn,
  canPlaceOnFoundation,
  isColumnSequence,
} from './rules';
import { card, cards } from './test-support/cards';

describe('Column rules', () => {
  test('a card can be followed by the next lower rank of the other color', () => {
    assert.ok(canFollowInColumn(card('KS'), card('QH')));
    assert.ok(canFollowInColumn(card('2D'), card('AC')));
  });

  test('a card cannot be followed by any other', () => {
    assert.ok(!canFollowInColumn(card('KS'), card('QC')), 'same color');
    assert.ok(!canFollowInColumn(card('KS'), card('JH')), 'skips a rank');
    assert.ok(!canFollowInColumn(card('QH'), card('KS')), 'ascending');
    assert.ok(!canFollowInColumn(card('AS'), card('KH')), 'aces are low');
  });

  test('a sequence must hold for all of its cards', () => {
    assert.ok(isColumnSequence([]));
    assert.ok(isColumnSequence(cards('7C')));
    assert.ok(isColumnSequence(cards('10S 9H 8C')));
    assert.ok(!isColumnSequence(cards('10S 9H 8D')));
  });
});

describe('Placing cards', () => {
  test('columns take what follows their top card, and kings when empty', () => {
    assert.ok(canPlaceOnColumn(card('10S'), card('9D')));
    assert.ok(!canPlaceOnColumn(card('10S'), card('9C')));
    assert.ok(canPlaceOnColumn(undefined, card('KH')));
    assert.ok(!canPlaceOnColumn(undefined, card('QH')));
  });

  test('foundations take the next rank, from the ace up', () => {
    assert.ok(canPlaceOnFoundation(0, card('AS')));
    assert.ok(canPlaceOnFoundation(2, card('3S')));
    assert.ok(!canPlaceOnFoundation(0, card('2S')));
    assert.ok(!canPlaceOnFoundation(2, card('2S')));
  });
});
