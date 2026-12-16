// T08: selling cargo.
import type { Cargo } from './types';
import { notImplemented } from './notImplemented';

/** Sell everything: coins go up by cargoValue(cargo), and the cargo becomes empty. */
export function sellCargo(cargo: Cargo, coins: number): { cargo: Cargo; coins: number; earned: number } {
  void cargo; void coins;
  return notImplemented('T08');
}
