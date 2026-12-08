import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InvariantViolationException, Uuid } from '@card-games/domain-driven-design-domain';

import { PlayerId } from './player-id.value-object';

describe('PlayerId', () => {
  test('can be rebuilt from its string', () => {
    const id = PlayerId.generate();

    assert.ok(PlayerId.fromString(id.toPrimitives()).isEqualTo(id));
  });

  test('differs from any other uuid with the same value', () => {
    const id = PlayerId.generate();

    assert.ok(!id.isEqualTo(Uuid.fromString(id.toPrimitives())));
  });

  test('rejects malformed values', () => {
    assert.throws(() => PlayerId.fromString('not-a-uuid'), InvariantViolationException);
  });
});
