// T09: upgrades and oil refills.
import type { Loadout, PurchaseFailure, UpgradeId } from './types';
import { notImplemented } from './notImplemented';

/**
 * Price of the next level of an upgrade, or null if it is already at the max level.
 * 'drill' uses DRILL_LEVELS, 'bag' uses BAG_LEVELS: the price to go from level L
 * to level L + 1 is LEVELS[L + 1].cost.
 */
export function upgradeCost(id: UpgradeId, currentLevel: number): number | null {
  void id; void currentLevel;
  return notImplemented('T09');
}

/**
 * Buy the next level of an upgrade.
 * - Already at max: ok false, reason 'max', loadout unchanged.
 * - Not enough coins: ok false, reason 'funds', loadout unchanged.
 * - Otherwise: ok true, coins reduced by the price, that level increased by 1.
 */
export function buyUpgrade(
  loadout: Loadout,
  id: UpgradeId,
): { ok: boolean; reason?: PurchaseFailure; loadout: Loadout } {
  void loadout; void id;
  return notImplemented('T09');
}

/**
 * Refill lamp oil.
 * - Tank already full (oil >= OIL.capacity): ok false, reason 'full', nothing changes.
 * - Enough coins for a full tank (refillCost): fill to OIL.capacity and pay refillCost.
 * - Otherwise buy as many whole units as you can afford: units = Math.floor(coins / OIL.pricePerUnit),
 *   pay Math.ceil(units * OIL.pricePerUnit). If units is 0: ok false, reason 'funds', nothing changes.
 * `amount` is how much oil was added.
 */
export function buyRefill(
  coins: number,
  oil: number,
): { ok: boolean; reason?: PurchaseFailure; coins: number; oil: number; amount: number } {
  void coins; void oil;
  return notImplemented('T09');
}
