// T05: cargo bag. All functions return new objects and never mutate their inputs.
import type { Cargo, MineralId } from './types';
import { BAG_LEVELS, MINERALS } from './balance';

const MINERAL_IDS: readonly MineralId[] = ['copper', 'silver', 'gold'];

/** A cargo with 0 of every mineral. */
export function emptyCargo(): Cargo {
  return { copper: 0, silver: 0, gold: 0 };
}

/** Capacity for a bag level, from BAG_LEVELS. Throws RangeError for an invalid level. */
export function cargoCapacity(bagLevel: number): number {
  if (!Number.isInteger(bagLevel) || bagLevel < 0 || bagLevel >= BAG_LEVELS.length) {
    throw new RangeError(`Invalid bag level: ${bagLevel}`);
  }
  return BAG_LEVELS[bagLevel]!.capacity;
}

/** Total number of items in the cargo. */
export function cargoCount(cargo: Cargo): number {
  let total = 0;
  for (const m of MINERAL_IDS) total += cargo[m];
  return total;
}

/**
 * Add one mineral. If the bag is already full (count >= capacity for bagLevel),
 * return the same cargo contents and added: false.
 */
export function addMineral(cargo: Cargo, mineral: MineralId, bagLevel: number): { cargo: Cargo; added: boolean } {
  const capacity = cargoCapacity(bagLevel);
  if (cargoCount(cargo) >= capacity) {
    return { cargo, added: false };
  }
  return { cargo: { ...cargo, [mineral]: cargo[mineral] + 1 }, added: true };
}

/** Coins the cargo is worth: sum of count * MINERALS[m].value. */
export function cargoValue(cargo: Cargo): number {
  let value = 0;
  for (const m of MINERAL_IDS) value += cargo[m] * MINERALS[m].value;
  return value;
}