// T16: camera maths for the mine view. Pure: no Phaser.

/**
 * Vertical camera scroll (in pixels) that keeps the player's tile centred:
 *   target = playerY * tileSize + tileSize / 2 - viewH / 2
 * clamped to [0, max(0, worldHeightTiles * tileSize - viewH)].
 */
export function cameraScrollY(playerY: number, tileSize: number, viewH: number, worldHeightTiles: number): number {
  const target = playerY * tileSize + tileSize / 2 - viewH / 2;
  const maxScroll = Math.max(0, worldHeightTiles * tileSize - viewH);
  return Math.min(Math.max(0, target), maxScroll);
}