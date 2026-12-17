// T09: upgrades and oil refills.
import type { Loadout, PurchaseFailure, UpgradeId } from './types';
import { BAG_LEVELS, DRILL_LEVELS, OIL } from './balance';
import { refillCost } from './oil';

/**
 * Price of the next level of an upgrade, or null if it is already at the max level.
 * 'drill' uses DRILL_LEVELS, 'bag' uses BAG_LEVELS: the price to go from level L
 * to level L + 1 is LEVELS[L + 1].cost.
 */
export function upgradeCost(id: UpgradeId, currentLevel: number): number | null {
  const levels = id === 'drill' ? DRILL_LEVELS : BAG_LEVELS;
  const next = currentLevel + 1;
  if (next >= levels.length) return null;
  return levels[next]!.cost;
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
  const cost = upgradeCost(id, id === 'drill' ? loadout.drillLevel : loadout.bagLevel);
  if (cost === null) {
    return { ok: false, reason: 'max', loadout };
  }
  if (loadout.coins < cost) {
    return { ok: false, reason: 'funds', loadout };
  }
  if (id === 'drill') {
    return {
      ok: true,
      loadout: {
        ...loadout,
        coins: loadout.coins - cost,
        drillLevel: loadout.drillLevel + 1,
      },
    };
  }
  return {
    ok: true,
    loadout: {
      ...loadout,
      coins: loadout.coins - cost,
      bagLevel: loadout.bagLevel + 1,
    },
  };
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
  if (oil >= OIL.capacity) {
    return { ok: false, reason: 'full', coins, oil, amount: 0 };
  }
  const fullCost = refillCost(oil);
  if (coins >= fullCost) {
    return { ok: true, coins: coins - fullCost, oil: OIL.capacity, amount: OIL.capacity - oil };
  }
  const units = Math.floor(coins / OIL.pricePerUnit);
  if (units === 0) {
    return { ok: false, reason: 'funds', coins, oil, amount: 0 };
  }
  const capped = Math.min(units, OIL.capacity - oil);
  const price = Math.ceil(capped * OIL.pricePerUnit);
  return { ok: true, coins: coins - price, oil: oil + capped, amount: capped };
}
