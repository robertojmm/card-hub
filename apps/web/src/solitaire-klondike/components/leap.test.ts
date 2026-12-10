import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { GRAVITY, leap } from './leap';

const position = (keyframe: Keyframe) => {
  const [, x, y] = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(String(keyframe.transform)) ?? [];
  return { x: Number(x), y: Number(y) };
};

describe('Leap', () => {
  const { keyframes, duration } = leap({ speed: { x: 300, y: -900 }, spin: 360, fall: 800 });

  test('starts where the card lies', () => {
    assert.deepEqual(position(keyframes[0]), { x: 0, y: 0 });
  });

  test('rises first, and ends out of sight below', () => {
    const heights = keyframes.map(keyframe => position(keyframe).y);

    assert.ok(Math.min(...heights) < -100);
    assert.ok(Math.abs((heights.at(-1) ?? 0) - 800) < 1);
  });

  test('takes as long as falling that far takes', () => {
    const rising = 900 / GRAVITY;
    const height = (900 * 900) / (2 * GRAVITY);
    assert.equal(duration, Math.round((rising + Math.sqrt((2 * (height + 800)) / GRAVITY)) * 1000));
  });
});
