import { describe, expect, it } from 'vitest';
import { oilCost, refillCost, spendOil } from '../../src/core/oil';
import { OIL, TILE_HARDNESS } from '../../src/core/balance';

describe('T07 oil', () => {
  it('moving costs OIL.move', () => {
    expect(oilCost('move')).toBe(OIL.move);
  });

  it('digging costs per hardness', () => {
    expect(oilCost('dig', 'stone')).toBe(OIL.digPerHardness * TILE_HARDNESS.stone);
    expect(oilCost('dig', 'gold')).toBe(OIL.digPerHardness * TILE_HARDNESS.gold);
  });

  it('spendOil subtracts and reports empty', () => {
    expect(spendOil(10, 3)).toEqual({ oil: 7, empty: false });
    expect(spendOil(3, 3)).toEqual({ oil: 0, empty: true });
  });

  it('refill cost', () => {
    expect(refillCost(OIL.capacity)).toBe(0);
    expect(refillCost(OIL.capacity - 10)).toBe(Math.ceil(10 * OIL.pricePerUnit));
  });
});
