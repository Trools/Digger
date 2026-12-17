// T04: tile hardness and dig duration.
import type { TileKind } from './types';
import { DIG, DRILL_LEVELS, TILE_HARDNESS } from './balance';

/**
 * Hardness of a tile: 'air' is 0, 'bedrock' is Infinity, everything else
 * comes from TILE_HARDNESS in balance.ts.
 */
export function tileHardness(kind: TileKind): number {
  if (kind === 'air') return 0;
  if (kind === 'bedrock') return Infinity;
  return TILE_HARDNESS[kind];
}

/**
 * Milliseconds to dig a tile with the given drill level:
 *   Math.round(DIG.baseMs * tileHardness(kind) / DRILL_LEVELS[drillLevel].speed)
 * - 'air' takes 0 ms. 'bedrock' takes Infinity.
 * - Throws RangeError if drillLevel is not an integer index of DRILL_LEVELS.
 */
export function digDurationMs(kind: TileKind, drillLevel: number): number {
  if (!Number.isInteger(drillLevel) || drillLevel < 0 || drillLevel >= DRILL_LEVELS.length) {
    throw new RangeError(`drillLevel must be an integer index of DRILL_LEVELS, got ${drillLevel}`);
  }
  if (kind === 'air') return 0;
  if (kind === 'bedrock') return Infinity;
  return Math.round((DIG.baseMs * tileHardness(kind)) / DRILL_LEVELS[drillLevel]!.speed);
}