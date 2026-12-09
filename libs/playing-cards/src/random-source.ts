/** Returns a number in [0, 1), like `Math.random`. Injectable so that games can be reproduced. */
export type RandomSource = () => number;

/** A whole number from 0 to 2³² − 1 that fixes every number a {@link seededRandom} returns. */
export type Seed = number;

const SEED_LIMIT = 2 ** 32;

export function isSeed(value: unknown): value is Seed {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < SEED_LIMIT;
}

/** A new seed that nobody can guess. */
export function generateSeed(): Seed {
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
}

/**
 * A random source that always returns the same numbers for the same seed (mulberry32). Changing
 * it changes the deal of every game saved with a seed, so it must stay as it is.
 */
export function seededRandom(seed: Seed): RandomSource {
  let state = seed | 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / SEED_LIMIT;
  };
}
