// T05: cargo bag. All functions return new objects and never mutate their inputs.
import type { Cargo, MineralId } from './types';
import { notImplemented } from './notImplemented';

/** A cargo with 0 of every mineral. */
export function emptyCargo(): Cargo {
  return notImplemented('T05');
}

/** Capacity for a bag level, from BAG_LEVELS. Throws RangeError for an invalid level. */
export function cargoCapacity(bagLevel: number): number {
  void bagLevel;
  return notImplemented('T05');
}

/** Total number of items in the cargo. */
export function cargoCount(cargo: Cargo): number {
  void cargo;
  return notImplemented('T05');
}

/**
 * Add one mineral. If the bag is already full (count >= capacity for bagLevel),
 * return the same cargo contents and added: false.
 */
export function addMineral(cargo: Cargo, mineral: MineralId, bagLevel: number): { cargo: Cargo; added: boolean } {
  void cargo; void mineral; void bagLevel;
  return notImplemented('T05');
}

/** Coins the cargo is worth: sum of count * MINERALS[m].value. */
export function cargoValue(cargo: Cargo): number {
  void cargo;
  return notImplemented('T05');
}
