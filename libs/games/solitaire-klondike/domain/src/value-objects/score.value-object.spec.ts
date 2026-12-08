import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InvariantViolationException } from '@card-games/domain-driven-design-domain';

import { Score } from './score.value-object';

describe('Score', () => {
  test('adds and subtracts points', () => {
    assert.equal(new Score(10).add(5).toPrimitives(), 15);
    assert.equal(new Score(10).add(-5).toPrimitives(), 5);
  });

  test('never drops below zero', () => {
    assert.equal(new Score(10).add(-15).toPrimitives(), 0);
  });

  test('rejects invalid points', () => {
    for (const points of [-1, 1.5, Number.NaN]) {
      assert.throws(() => new Score(points), InvariantViolationException);
    }
  });
});
