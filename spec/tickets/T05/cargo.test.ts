import { describe, expect, it } from 'vitest';
import { addMineral, cargoCapacity, cargoCount, cargoValue, emptyCargo } from '../../src/core/cargo';
import { BAG_LEVELS, MINERALS } from '../../src/core/balance';

describe('T05 cargo', () => {
  it('starts empty', () => {
    expect(emptyCargo()).toEqual({ copper: 0, silver: 0, gold: 0 });
    expect(cargoCount(emptyCargo())).toBe(0);
  });

  it('capacity comes from BAG_LEVELS', () => {
    expect(cargoCapacity(0)).toBe(BAG_LEVELS[0]!.capacity);
    expect(cargoCapacity(2)).toBe(BAG_LEVELS[2]!.capacity);
  });

  it('adds a mineral', () => {
    const r = addMineral(emptyCargo(), 'gold', 0);
    expect(r.added).toBe(true);
    expect(r.cargo.gold).toBe(1);
    expect(cargoCount(r.cargo)).toBe(1);
  });

  it('refuses when full', () => {
    let c = emptyCargo();
    for (let i = 0; i < BAG_LEVELS[0]!.capacity; i++) c = addMineral(c, 'copper', 0).cargo;
    const r = addMineral(c, 'gold', 0);
    expect(r.added).toBe(false);
    expect(r.cargo.gold).toBe(0);
  });

  it('values the cargo', () => {
    const c = { copper: 2, silver: 1, gold: 1 };
    expect(cargoValue(c)).toBe(2 * MINERALS.copper.value + MINERALS.silver.value + MINERALS.gold.value);
  });
});
