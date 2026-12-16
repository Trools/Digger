import { describe, expect, it } from 'vitest';
import { buyRefill, buyUpgrade, upgradeCost } from '../../src/core/shop';
import { BAG_LEVELS, DRILL_LEVELS, OIL } from '../../src/core/balance';

describe('T09 shop', () => {
  it('upgradeCost is the price of the next level', () => {
    expect(upgradeCost('drill', 0)).toBe(DRILL_LEVELS[1]!.cost);
    expect(upgradeCost('bag', 1)).toBe(BAG_LEVELS[2]!.cost);
  });

  it('upgradeCost is null at max level', () => {
    expect(upgradeCost('drill', DRILL_LEVELS.length - 1)).toBeNull();
  });

  it('buys an upgrade when you can afford it', () => {
    const r = buyUpgrade({ coins: 100, drillLevel: 0, bagLevel: 0 }, 'drill');
    expect(r.ok).toBe(true);
    expect(r.loadout).toEqual({ coins: 100 - DRILL_LEVELS[1]!.cost, drillLevel: 1, bagLevel: 0 });
  });

  it('refuses without enough coins', () => {
    const r = buyUpgrade({ coins: 1, drillLevel: 0, bagLevel: 0 }, 'bag');
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('funds');
    expect(r.loadout).toEqual({ coins: 1, drillLevel: 0, bagLevel: 0 });
  });

  it('refills the tank when you can afford it', () => {
    const r = buyRefill(100, OIL.capacity - 20);
    expect(r.ok).toBe(true);
    expect(r.oil).toBe(OIL.capacity);
    expect(r.amount).toBe(20);
    expect(r.coins).toBe(100 - Math.ceil(20 * OIL.pricePerUnit));
  });
});
