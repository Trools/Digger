// T16: keyboard and touch input -> game input. Pure: no Phaser, no DOM.
import type { Direction, ShopAction } from '../core/types';

/**
 * Keyboard key (KeyboardEvent.key) -> direction.
 * ArrowLeft / a / A -> 'left', ArrowRight / d / D -> 'right',
 * ArrowUp / w / W -> 'up', ArrowDown / s / S -> 'down'. Anything else -> null.
 */
export function keyToDirection(key: string): Direction | null {
  switch (key) {
    case 'ArrowLeft':
    case 'a':
    case 'A':
      return 'left';
    case 'ArrowRight':
    case 'd':
    case 'D':
      return 'right';
    case 'ArrowUp':
    case 'w':
    case 'W':
      return 'up';
    case 'ArrowDown':
    case 's':
    case 'S':
      return 'down';
    default:
      return null;
  }
}

/**
 * Keyboard key -> shop action. e / E -> 'sell', 1 -> 'buy-drill', 2 -> 'buy-bag', r / R -> 'refill'.
 * Anything else -> null.
 */
export function keyToAction(key: string): ShopAction | null {
  switch (key) {
    case 'e':
    case 'E':
      return 'sell';
    case '1':
      return 'buy-drill';
    case '2':
      return 'buy-bag';
    case 'r':
    case 'R':
      return 'refill';
    default:
      return null;
  }
}

/**
 * Touch position -> direction, for a view of viewW x viewH pixels:
 * - top quarter (py < viewH * 0.25) -> 'up'
 * - bottom quarter (py >= viewH * 0.75) -> 'down'
 * - otherwise left half (px < viewW / 2) -> 'left', right half -> 'right'.
 * Positions outside the view -> null.
 */
export function touchToDirection(px: number, py: number, viewW: number, viewH: number): Direction | null {
  if (px < 0 || py < 0 || px >= viewW || py >= viewH) {
    return null;
  }
  if (py < viewH * 0.25) {
    return 'up';
  }
  if (py >= viewH * 0.75) {
    return 'down';
  }
  return px < viewW / 2 ? 'left' : 'right';
}