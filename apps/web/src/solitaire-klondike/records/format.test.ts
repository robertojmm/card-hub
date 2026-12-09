import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { formatDuration, formatPercentage } from './format';

describe('formatDuration', () => {
  test('shows minutes and seconds', () => {
    assert.equal(formatDuration(0), '0:00');
    assert.equal(formatDuration(245), '4:05');
  });

  test('shows hours past an hour', () => {
    assert.equal(formatDuration(3723), '1:02:03');
  });
});

describe('formatPercentage', () => {
  test('rounds to whole percentages', () => {
    assert.equal(formatPercentage(0.256, 'en'), '26%');
  });
});
