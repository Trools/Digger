// T03: tile queries and immutable updates.
import type { MineralId, TileKind, World } from './types';
import { notImplemented } from './notImplemented';

/** True if (x, y) is inside the world. Non-integer coordinates are out of bounds. */
export function inBounds(world: World, x: number, y: number): boolean {
  void world; void x; void y;
  return notImplemented('T03');
}

/** The tile at (x, y). Anything out of bounds counts as 'bedrock'. */
export function getTile(world: World, x: number, y: number): TileKind {
  void world; void x; void y;
  return notImplemented('T03');
}

/**
 * Return a NEW world with the tile at (x, y) replaced. The original world must not change.
 * Throws RangeError if (x, y) is out of bounds.
 */
export function setTile(world: World, x: number, y: number, kind: TileKind): World {
  void world; void x; void y; void kind;
  return notImplemented('T03');
}

/** Everything except 'air' is solid. */
export function isSolid(kind: TileKind): boolean {
  void kind;
  return notImplemented('T03');
}

/** True for 'copper', 'silver' and 'gold'. */
export function isMineral(kind: TileKind): kind is MineralId {
  void kind;
  return notImplemented('T03');
}
