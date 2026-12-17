// T17: HUD text and shop options. Pure: no Phaser.
import type { GameState, ShopAction } from '../core/types';
import { CYCLE, OIL, RAID, WORLD } from '../core/balance';
import { cargoCapacity, cargoCount, cargoValue } from '../core/cargo';

import { refillCost } from '../core/oil';
import { upgradeCost } from '../core/shop';

export interface HudText {
  /** `Depth ${y * WORLD.metresPerTile} m` */
  readonly depth: string;
  /** `Oil ${Math.ceil(oil)}/${OIL.capacity}` */
  readonly oil: string;
  /** `Cargo ${cargoCount}/${cargoCapacity(bagLevel)}` */
  readonly cargo: string;
  /** `Coins ${coins}` */
  readonly coins: string;
  /**
   * Dig phase: `Raid in m:ss` using Math.ceil(remainingMs / 1000) seconds, seconds padded to 2 digits
   * (e.g. 'Raid in 3:00', 'Raid in 0:05').
   * Raid phase: `RAID! Gate ${gateHp}/${RAID.gateHp}`.
   */
  readonly timer: string;
  /** True in the dig phase when remainingMs <= CYCLE.warningMs. False in the raid phase. */
  readonly warning: boolean;
}

export function formatHud(state: GameState): HudText {
  const depth = `Depth ${state.player.y * WORLD.metresPerTile} m`;
  const oil = `Oil ${Math.ceil(state.oil)}/${OIL.capacity}`;
  const cargo = `Cargo ${cargoCount(state.cargo)}/${cargoCapacity(state.bagLevel)}`;
  const coins = `Coins ${state.coins}`;

  let timer: string;
  let warning: boolean;
  if (state.cycle.phase === 'dig') {
    const totalSeconds = Math.ceil(state.cycle.remainingMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const padded = seconds < 10 ? `0${seconds}` : `${seconds}`;
    timer = `Raid in ${minutes}:${padded}`;
    warning = state.cycle.remainingMs <= CYCLE.warningMs;
  } else {
    const gateHp = state.raid?.gateHp ?? RAID.gateHp;
    timer = `RAID! Gate ${gateHp}/${RAID.gateHp}`;
    warning = false;
  }

  return { depth, oil, cargo, coins, timer, warning };
}

/**
 * T20: the message to show while the bag is full, or null when there is nothing to show.
 * - Always null unless status is 'playing' and the phase is 'dig'.
 * - The bag is full when cargoCount(cargo) >= cargoCapacity(bagLevel). Not full: null.
 * - Full and underground (player.y > 0): 'Bag full! Go up to sell'
 * - Full and at the surface (player.y = 0): 'Bag full! Sell your cargo'
 * - Digging makes no difference.
 */
export function bagFullMessage(state: GameState): string | null {
  if (state.status !== 'playing' || state.cycle.phase !== 'dig') return null;
  if (cargoCount(state.cargo) < cargoCapacity(state.bagLevel)) return null;
  return state.player.y > 0 ? 'Bag full! Go up to sell' : 'Bag full! Sell your cargo';
}

export interface ShopOption {
  readonly action: ShopAction;
  readonly label: string;
  /** Coins this costs (sell: null). null when not applicable or maxed out. */
  readonly cost: number | null;
  readonly enabled: boolean;
}

/** True when the shop is open: the phase is 'dig', the player is at y = 0 and not digging. */
export function isShopOpen(state: GameState): boolean {
  return state.cycle.phase === 'dig' && state.player.y === 0 && state.dig === null;
}

/**
 * The four shop options, always in this order: sell, buy-drill, buy-bag, refill.
 * Labels: 'Sell cargo (+X)' where X = cargoValue; 'Drill level N' and 'Bag level N' where N is the
 * NEXT level (or 'Drill MAX' / 'Bag MAX' at max); 'Refill oil'.
 * Costs: sell null; drill/bag upgradeCost (null at max); refill refillCost(oil).
 * Everything is disabled unless the phase is 'dig', the player is at y = 0 and not digging. Then:
 * sell enabled if cargo is not empty; drill/bag enabled if not maxed and coins >= cost;
 * refill enabled if oil < OIL.capacity and coins >= 1.
 */
export function shopView(state: GameState): ShopOption[] {
  const atSurface = isShopOpen(state);

  const sellEnabled = atSurface && cargoCount(state.cargo) > 0;
  const sell: ShopOption = {
    action: 'sell',
    label: `Sell cargo (+${cargoValue(state.cargo)})`,
    cost: null,
    enabled: sellEnabled,
  };

  const drillCost = upgradeCost('drill', state.drillLevel);
  const drill: ShopOption = {
    action: 'buy-drill',
    label: drillCost === null ? 'Drill MAX' : `Drill level ${state.drillLevel + 1}`,
    cost: drillCost,
    enabled: atSurface && drillCost !== null && state.coins >= drillCost,
  };

  const bagCost = upgradeCost('bag', state.bagLevel);
  const bag: ShopOption = {
    action: 'buy-bag',
    label: bagCost === null ? 'Bag MAX' : `Bag level ${state.bagLevel + 1}`,
    cost: bagCost,
    enabled: atSurface && bagCost !== null && state.coins >= bagCost,
  };

  const refill: ShopOption = {
    action: 'refill',
    label: 'Refill oil',
    cost: refillCost(state.oil),
    enabled: atSurface && state.oil < OIL.capacity && state.coins >= 1,
  };

  return [sell, drill, bag, refill];
}