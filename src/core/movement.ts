// T06: what happens when the player presses a direction.
import type { Direction, MoveResult, World } from './types';

/** Delta applied to the player position for each direction. y grows downward. */
const DELTAS: Readonly<Record<Direction, { dx: number; dy: number }>> = {
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
};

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
  const { dx, dy } = DELTAS[dir];
  const tx = x + dx;
  const ty = y + dy;

  // Out of bounds: blocked, report the current position.
  if (tx < 0 || tx >= world.width || ty < 0 || ty >= world.height) {
    return { kind: 'blocked', x, y };
  }

  const tile = world.tiles[ty * world.width + tx];

  // Bedrock can never be dug or walked into.
  if (tile === 'bedrock') {
    return { kind: 'blocked', x, y };
  }

  // Air can always be walked into, in any direction.
  if (tile === 'air') {
    return { kind: 'move', x: tx, y: ty };
  }

  // Solid tile: dig left, right or down; never upward.
  if (dir === 'up') {
    return { kind: 'blocked', x, y };
  }

  return { kind: 'dig', x: tx, y: ty };
}