// T16: keyboard and touch input -> game input. Pure: no Phaser, no DOM.
import type { Direction, ShopAction } from '../core/types';
import { notImplemented } from '../core/notImplemented';

/**
 * Keyboard key (KeyboardEvent.key) -> direction.
 * ArrowLeft / a / A -> 'left', ArrowRight / d / D -> 'right',
 * ArrowUp / w / W -> 'up', ArrowDown / s / S -> 'down'. Anything else -> null.
 */
export function keyToDirection(key: string): Direction | null {
  void key;
  return notImplemented('T16');
}

/**
 * Keyboard key -> shop action. e / E -> 'sell', 1 -> 'buy-drill', 2 -> 'buy-bag', r / R -> 'refill'.
 * Anything else -> null.
 */
export function keyToAction(key: string): ShopAction | null {
  void key;
  return notImplemented('T16');
}

/**
 * Touch position -> direction, for a view of viewW x viewH pixels:
 * - top quarter (py < viewH * 0.25) -> 'up'
 * - bottom quarter (py >= viewH * 0.75) -> 'down'
 * - otherwise left half (px < viewW / 2) -> 'left', right half -> 'right'.
 * Positions outside the view -> null.
 */
export function touchToDirection(px: number, py: number, viewW: number, viewH: number): Direction | null {
  void px; void py; void viewW; void viewH;
  return notImplemented('T16');
}
