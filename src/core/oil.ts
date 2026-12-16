// T07: lamp oil.
import type { TileKind } from './types';
import { notImplemented } from './notImplemented';

/**
 * Oil cost of an action:
 * - 'move': OIL.move
 * - 'dig':  OIL.digPerHardness * tileHardness(kind)  (kind is required for 'dig';
 *           throw RangeError if it is missing, 'air' or 'bedrock')
 */
export function oilCost(action: 'move' | 'dig', kind?: TileKind): number {
  void action; void kind;
  return notImplemented('T07');
}

/** Spend oil. The result never goes below 0; empty is true when the result is exactly 0. */
export function spendOil(oil: number, amount: number): { oil: number; empty: boolean } {
  void oil; void amount;
  return notImplemented('T07');
}

/** Coins to fill the tank completely: Math.ceil((OIL.capacity - oil) * OIL.pricePerUnit). Never negative. */
export function refillCost(oil: number): number {
  void oil;
  return notImplemented('T07');
}
