// T02: world generation.
import type { TileKind, World } from './types';
import { MINERALS, ORE_ROLL_ORDER, WORLD } from './balance';
import { createRng } from './rng';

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
  if (width < 1) {
    throw new RangeError('generateWorld: width must be >= 1');
  }
  if (height < 3) {
    throw new RangeError('generateWorld: height must be >= 3');
  }

  const rng = createRng(seed);
  const tiles: TileKind[] = new Array<TileKind>(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let tile: TileKind;
      if (y === 0) {
        tile = 'air';
      } else if (y === 1) {
        tile = 'dirt';
      } else if (y === height - 1) {
        tile = 'bedrock';
      } else {
        tile = y < WORLD.stoneDepth ? 'dirt' : 'stone';
        for (const ore of ORE_ROLL_ORDER) {
          const spec = MINERALS[ore];
          if (spec.minDepth <= y && y <= spec.maxDepth && rng.chance(spec.chance)) {
            tile = ore;
            break;
          }
        }
      }
      tiles[y * width + x] = tile;
    }
  }

  return { width, height, tiles };
}