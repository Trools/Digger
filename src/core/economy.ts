// T08: selling cargo.
import type { Cargo } from './types';
import { cargoValue, emptyCargo } from './cargo';

/** Sell everything: coins go up by cargoValue(cargo), and the cargo becomes empty. */
export function sellCargo(cargo: Cargo, coins: number): { cargo: Cargo; coins: number; earned: number } {
  const earned = cargoValue(cargo);
  return { cargo: emptyCargo(), coins: coins + earned, earned };
}