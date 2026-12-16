// T04: tile hardness and dig duration.
import type { TileKind } from './types';
import { notImplemented } from './notImplemented';

/**
 * Hardness of a tile: 'air' is 0, 'bedrock' is Infinity, everything else
 * comes from TILE_HARDNESS in balance.ts.
 */
export function tileHardness(kind: TileKind): number {
  void kind;
  return notImplemented('T04');
}

/**
 * Milliseconds to dig a tile with the given drill level:
 *   Math.round(DIG.baseMs * tileHardness(kind) / DRILL_LEVELS[drillLevel].speed)
 * - 'air' takes 0 ms. 'bedrock' takes Infinity.
 * - Throws RangeError if drillLevel is not an integer index of DRILL_LEVELS.
 */
export function digDurationMs(kind: TileKind, drillLevel: number): number {
  void kind; void drillLevel;
  return notImplemented('T04');
}
