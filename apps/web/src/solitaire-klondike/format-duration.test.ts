import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { formatDuration } from './format-duration';

describe('formatDuration', () => {
  test('shows minutes and seconds', () => {
    assert.equal(formatDuration(7), '0:07');
    assert.equal(formatDuration(754.9), '12:34');
  });

  test('shows hours past an hour', () => {
    assert.equal(formatDuration(3723), '1:02:03');
  });

  test('never goes below zero, for clocks a little ahead of the server', () => {
    assert.equal(formatDuration(-3), '0:00');
  });
});
