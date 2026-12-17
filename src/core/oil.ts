// T07: lamp oil.
import type { TileKind } from './types';
import { OIL } from './balance';
import { tileHardness } from './digging';

/**
 * Oil cost of an action:
 * - 'move': OIL.move
 * - 'dig':  OIL.digPerHardness * tileHardness(kind)  (kind is required for 'dig';
 *           throw RangeError if it is missing, 'air' or 'bedrock')
 */
export function oilCost(action: 'move' | 'dig', kind?: TileKind): number {
  if (action === 'move') return OIL.move;
  if (kind === undefined || kind === 'air' || kind === 'bedrock') {
    throw new RangeError(`oilCost('dig') requires a diggable tile kind, got ${String(kind)}`);
  }
  return OIL.digPerHardness * tileHardness(kind);
}

/** Spend oil. The result never goes below 0; empty is true when the result is exactly 0. */
export function spendOil(oil: number, amount: number): { oil: number; empty: boolean } {
  const remaining = Math.max(0, oil - amount);
  return { oil: remaining, empty: remaining === 0 };
}

/** Coins to fill the tank completely: Math.ceil((OIL.capacity - oil) * OIL.pricePerUnit). Never negative. */
export function refillCost(oil: number): number {
  return Math.max(0, Math.ceil((OIL.capacity - oil) * OIL.pricePerUnit));
}