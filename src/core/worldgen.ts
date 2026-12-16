// T02: world generation.
import type { World } from './types';
import { WORLD } from './balance';
import { notImplemented } from './notImplemented';

/**
 * Generate a new world from a seed.
 *
 * Rules, for each tile at (x, y):
 * - y = 0 (surface): 'air'.
 * - y = 1 (topsoil): 'dirt'. No ore here.
 * - y = height - 1 (last row): 'bedrock'.
 * - Every other row: base tile is 'dirt' if y < WORLD.stoneDepth, otherwise 'stone'.
 *   Then roll for ore in ORE_ROLL_ORDER (from balance.ts). An ore is eligible only if
 *   MINERALS[ore].minDepth <= y <= MINERALS[ore].maxDepth. Roll rng.chance(MINERALS[ore].chance)
 *   for each eligible ore in order; the first success replaces the base tile with that ore.
 * - Use createRng(seed) from rng.ts for all randomness.
 * - The same seed and size always give an identical world.
 * - Throws RangeError if width < 1 or height < 3.
 */
export function generateWorld(seed: number, width: number = WORLD.width, height: number = WORLD.height): World {
  void seed;
  void width;
  void height;
  return notImplemented('T02');
}
