// T01: seeded random numbers.
import type { Rng } from './types';
import { notImplemented } from './notImplemented';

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
  void seed;
  return notImplemented('T01');
}
