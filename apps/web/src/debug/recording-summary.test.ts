import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { summarize } from './recording-summary';

const at60Fps = (seconds: number) => Array(seconds * 60).fill(1000 / 60);

describe('summarize', () => {
  test('sums up a smooth recording', () => {
    const summary = summarize(at60Fps(3));

    assert.equal(summary.seconds, 3);
    assert.equal(summary.frames, 180);
    assert.equal(summary.averageFps, 60);
    assert.equal(summary.worstSecondFps, 60);
    assert.deepEqual(summary.frameMs, { p50: 16.7, p95: 16.7, p99: 16.7, worst: 16.7 });
    assert.equal(summary.framesOver33Ms, 0);
  });

  test('finds the drops', () => {
    // One second at 60 FPS, then one at 10 FPS, then one more at 60.
    const frames = [...at60Fps(1), ...Array(10).fill(100), ...at60Fps(1)];

    const summary = summarize(frames);

    assert.equal(summary.worstSecondFps, 10);
    assert.equal(summary.frameMs.worst, 100);
    assert.equal(summary.framesOver33Ms, 10);
    assert.equal(summary.framesOver50Ms, 10);
  });

  test('copes with no frames at all', () => {
    assert.equal(summarize([]).averageFps, 0);
  });
});
