// T17: HUD text and shop options. Pure: no Phaser.
import type { GameState, ShopAction } from '../core/types';
import { notImplemented } from '../core/notImplemented';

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
  void state;
  return notImplemented('T17');
}

export interface ShopOption {
  readonly action: ShopAction;
  readonly label: string;
  /** Coins this costs (sell: null). null when not applicable or maxed out. */
  readonly cost: number | null;
  readonly enabled: boolean;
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
  void state;
  return notImplemented('T17');
}
