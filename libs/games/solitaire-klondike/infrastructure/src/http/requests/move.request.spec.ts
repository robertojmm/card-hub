import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { MoveRequestSchema } from './move.request';

const waste = { type: 'waste' };
const column = { type: 'column', index: 0 };
const foundation = { type: 'foundation' };

describe('MoveRequestSchema', () => {
  test('accepts moves', () => {
    for (const body of [
      { from: waste, to: column },
      { from: waste, to: foundation },
      { from: column, to: { type: 'column', index: 6 } },
      { from: column, to: column, amount: 13 },
      { from: column, to: foundation },
      { from: { type: 'foundation', suit: 'hearts' }, to: column },
    ]) {
      assert.doesNotThrow(() => MoveRequestSchema.validate(body), JSON.stringify(body));
    }
  });

  test('rejects anything else', () => {
    for (const body of [
      {},
      { from: waste },
      { from: waste, to: waste },
      { from: { type: 'stock' }, to: column },
      { from: foundation, to: column },
      { from: { type: 'foundation', suit: 'cups' }, to: column },
      { from: column, to: { type: 'column', index: 7 } },
      { from: column, to: { type: 'column', index: -1 } },
      { from: column, to: { type: 'column', index: 0.5 } },
      { from: column, to: column, amount: 0 },
      { from: column, to: column, amount: 14 },
      { from: column, to: column, playerId: 'x' },
    ]) {
      assert.throws(() => MoveRequestSchema.validate(body), JSON.stringify(body));
    }
  });
});
