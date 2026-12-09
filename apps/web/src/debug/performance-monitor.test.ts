import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { lastSecondOf } from './performance-monitor';

describe('lastSecondOf', () => {
  test('keeps the latest frames that fit in a second', () => {
    const frames = [...Array(100).fill(16), 500, 250, 250];

    assert.deepEqual(lastSecondOf(frames), [250, 250, 500]);
  });

  test('counts sixty frames at sixty frames a second', () => {
    assert.equal(lastSecondOf(Array(200).fill(1000 / 60)).length, 60);
  });
});
