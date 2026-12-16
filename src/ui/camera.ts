// T16: camera maths for the mine view. Pure: no Phaser.
import { notImplemented } from '../core/notImplemented';

/**
 * Vertical camera scroll (in pixels) that keeps the player's tile centred:
 *   target = playerY * tileSize + tileSize / 2 - viewH / 2
 * clamped to [0, max(0, worldHeightTiles * tileSize - viewH)].
 */
export function cameraScrollY(playerY: number, tileSize: number, viewH: number, worldHeightTiles: number): number {
  void playerY; void tileSize; void viewH; void worldHeightTiles;
  return notImplemented('T16');
}
