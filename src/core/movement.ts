// T06: what happens when the player presses a direction.
import type { Direction, MoveResult, World } from './types';
import { notImplemented } from './notImplemented';

/**
 * Decide what pressing `dir` does for a player standing at (x, y).
 *
 * Rules (target = the neighbouring tile in that direction; y grows downward):
 * - Target out of bounds, or target is 'bedrock'  -> 'blocked'.
 * - Target is 'air'                              -> 'move' (any direction, including up).
 * - Target is solid and dir is 'left', 'right' or 'down' -> 'dig'.
 * - Target is solid and dir is 'up'              -> 'blocked' (you can't dig upward).
 * For 'move' and 'dig', x and y are the target tile. For 'blocked', they are the current position.
 */
export function resolveMove(world: World, x: number, y: number, dir: Direction): MoveResult {
  void world; void x; void y; void dir;
  return notImplemented('T06');
}
