// T18: raid lane maths. Pure: no Phaser.
import { notImplemented } from '../core/notImplemented';

/**
 * Lane position -> screen x: margin + (laneX / RAID.laneLength) * (viewW - 2 * margin).
 * laneX is clamped to [0, RAID.laneLength] first.
 */
export function laneToScreenX(laneX: number, viewW: number, margin = 32): number {
  void laneX; void viewW; void margin;
  return notImplemented('T18');
}

/** gateHp / RAID.gateHp, clamped to [0, 1]. */
export function gateBarFraction(gateHp: number): number {
  void gateHp;
  return notImplemented('T18');
}

/**
 * Touch position on the raid screen -> hero movement: left half -> -1, right half -> 1.
 * Outside the view -> 0.
 */
export function touchToHeroMove(px: number, viewW: number): -1 | 0 | 1 {
  void px; void viewW;
  return notImplemented('T18');
}
