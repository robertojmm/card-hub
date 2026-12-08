import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Suit } from '@card-games/playing-cards';

import { movePoints, recyclePoints, timeBonus } from './scoring';
import type { Place } from './solitaire-klondike.domain-events';

const waste: Place = { type: 'waste' };
const column: Place = { type: 'column', index: 0 };
const foundation: Place = { type: 'foundation', suit: Suit.Hearts };

describe('Scoring', () => {
  test('moves', () => {
    assert.equal(movePoints(waste, foundation), 10);
    assert.equal(movePoints(column, foundation), 10);
    assert.equal(movePoints(waste, column), 5);
    assert.equal(movePoints(column, column), 0);
    assert.equal(movePoints(foundation, column), -15);
  });

  test('recycling is only penalized when drawing one card', () => {
    assert.equal(recyclePoints(1), -100);
    assert.equal(recyclePoints(3), 0);
  });

  test('time bonus decreases with time, up to a maximum', () => {
    const bonusAfter = (seconds: number) => timeBonus(new Date(0), new Date(seconds * 1000));

    assert.equal(bonusAfter(0), 1000);
    assert.equal(bonusAfter(0.5), 1000);
    assert.equal(bonusAfter(70), 1000);
    assert.equal(bonusAfter(71), 985);
    assert.equal(bonusAfter(300), 233);
    assert.equal(bonusAfter(24 * 60 * 60), 0);
  });
});
