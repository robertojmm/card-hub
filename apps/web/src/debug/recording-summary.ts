/** Numbers that sum up the frames of a recording. */
export interface RecordingSummary {
  seconds: number;
  frames: number;
  averageFps: number;
  /** The fewest frames counted in any whole second of the recording. */
  worstSecondFps: number;
  frameMs: { p50: number; p95: number; p99: number; worst: number };
  /** Frames that took longer than two frames at 60 FPS: the eye notices them. */
  framesOver33Ms: number;
  framesOver50Ms: number;
}

/** Sums up frame durations, in milliseconds, in the order they happened. */
export function summarize(frameDurations: number[]): RecordingSummary {
  const total = frameDurations.reduce((sum, duration) => sum + duration, 0);
  const sorted = [...frameDurations].sort((a, b) => a - b);
  const percentile = (fraction: number) =>
    round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] ?? 0);

  return {
    seconds: round(total / 1000),
    frames: frameDurations.length,
    averageFps: total === 0 ? 0 : round((frameDurations.length * 1000) / total),
    worstSecondFps: worstSecond(frameDurations),
    frameMs: {
      p50: percentile(0.5),
      p95: percentile(0.95),
      p99: percentile(0.99),
      worst: round(sorted.at(-1) ?? 0),
    },
    framesOver33Ms: frameDurations.filter(duration => duration > 33.4).length,
    framesOver50Ms: frameDurations.filter(duration => duration > 50).length,
  };
}

/** Counts the frames that end in each whole second, and keeps the fewest. */
function worstSecond(frameDurations: number[]): number {
  const perSecond: number[] = [];
  let elapsed = 0;

  for (const duration of frameDurations) {
    elapsed += duration;
    // A frame ending right at a second belongs to it, with some leeway for rounding.
    const second = Math.max(0, Math.ceil((elapsed - 0.01) / 1000) - 1);
    perSecond[second] = (perSecond[second] ?? 0) + 1;
  }

  // The last second is cut short by the end of the recording, so it does not count.
  const whole = Array.from(perSecond.slice(0, -1), count => count ?? 0);

  return whole.length === 0 ? frameDurations.length : Math.min(...whole);
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
