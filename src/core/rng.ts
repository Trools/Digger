// T01: seeded random numbers.
import type { Rng } from './types';

/**
 * Create a deterministic random number generator.
 *
 * Rules:
 * - The same seed always gives the same sequence (for next, int and chance).
 * - Different seeds give different sequences.
 * - next() returns a float in [0, 1).
 * - int(min, max) returns an integer in [min, max], both inclusive.
 *   Throws RangeError if min > max or if min or max is not an integer.
 * - chance(p) returns true with probability p; p <= 0 is always false, p >= 1 always true.
 * - Never use Math.random. Any seed (including 0 and negative numbers) must work.
 */
export function createRng(seed: number): Rng {
  // Normalise the seed to a 32-bit unsigned integer. `>>> 0` works for 0 and
  // negative numbers too; Math.floor accepts non-integer seeds.
  let state = Math.floor(seed) >>> 0;
  // Avoid a degenerate all-zero state so different seeds stay well separated.
  if (state === 0) state = 0x9e3779b9;

  function next(): number {
    // mulberry32: fast, well-distributed 32-bit generator.
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(min: number, max: number): number {
    if (!Number.isInteger(min) || !Number.isInteger(max)) {
      throw new RangeError('int(min, max): min and max must be integers');
    }
    if (min > max) {
      throw new RangeError('int(min, max): min must be <= max');
    }
    // next() is in [0, 1), so floor(next() * span) is in [0, span - 1].
    return min + Math.floor(next() * (max - min + 1));
  }

  function chance(p: number): boolean {
    // next() < p: false for p <= 0, true for p >= 1 (next() is always < 1).
    return next() < p;
  }

  return { next, int, chance };
}