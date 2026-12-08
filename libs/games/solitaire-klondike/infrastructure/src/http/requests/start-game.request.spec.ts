import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { StartGameRequestSchema } from './start-game.request';

describe('StartGameRequestSchema', () => {
  test('accepts drawing one or three cards, or not choosing', () => {
    for (const body of [{}, { drawCount: 1 }, { drawCount: 3 }]) {
      assert.doesNotThrow(() => StartGameRequestSchema.validate(body));
    }
  });

  test('rejects anything else', () => {
    for (const body of [{ drawCount: 2 }, { drawCount: '1' }, { playerId: 'x' }, [], null]) {
      assert.throws(() => StartGameRequestSchema.validate(body));
    }
  });
});
