// T18: raid lane maths. Pure: no Phaser.
import { RAID } from '../core/balance';

/**
 * Lane position -> screen x: margin + (laneX / RAID.laneLength) * (viewW - 2 * margin).
 * laneX is clamped to [0, RAID.laneLength] first.
 */
export function laneToScreenX(laneX: number, viewW: number, margin = 32): number {
  const clamped = Math.min(RAID.laneLength, Math.max(0, laneX));
  return margin + (clamped / RAID.laneLength) * (viewW - 2 * margin);
}

/** gateHp / RAID.gateHp, clamped to [0, 1]. */
export function gateBarFraction(gateHp: number): number {
  return Math.min(1, Math.max(0, gateHp / RAID.gateHp));
}

/**
 * Touch position on the raid screen -> hero movement: left half -> -1, right half -> 1.
 * Outside the view -> 0.
 */
export function touchToHeroMove(px: number, viewW: number): -1 | 0 | 1 {
  if (px < 0 || px >= viewW) {
    return 0;
  }
  return px < viewW / 2 ? -1 : 1;
}