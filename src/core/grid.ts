// T03: tile queries and immutable updates.
import type { MineralId, TileKind, World } from './types';

/** True if (x, y) is inside the world. Non-integer coordinates are out of bounds. */
export function inBounds(world: World, x: number, y: number): boolean {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
  return x >= 0 && x < world.width && y >= 0 && y < world.height;
}

/** The tile at (x, y). Anything out of bounds counts as 'bedrock'. */
export function getTile(world: World, x: number, y: number): TileKind {
  if (!inBounds(world, x, y)) return 'bedrock';
  return world.tiles[y * world.width + x] as TileKind;
}

/**
 * Return a NEW world with the tile at (x, y) replaced. The original world must not change.
 * Throws RangeError if (x, y) is out of bounds.
 */
export function setTile(world: World, x: number, y: number, kind: TileKind): World {
  if (!inBounds(world, x, y)) {
    throw new RangeError(`setTile: (${x}, ${y}) is out of bounds for a ${world.width}x${world.height} world`);
  }
  const index = y * world.width + x;
  const tiles = world.tiles.slice();
  tiles[index] = kind;
  return { width: world.width, height: world.height, tiles };
}

/** Everything except 'air' is solid. */
export function isSolid(kind: TileKind): boolean {
  return kind !== 'air';
}

/** True for 'copper', 'silver' and 'gold'. */
export function isMineral(kind: TileKind): kind is MineralId {
  return kind === 'copper' || kind === 'silver' || kind === 'gold';
}