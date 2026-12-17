import { describe, expect, it } from 'vitest';
import { sellCargo } from '../../src/core/economy';
import { MINERALS } from '../../src/core/balance';

describe('T08 sellCargo', () => {
  it('turns cargo into coins and empties the bag', () => {
    const r = sellCargo({ copper: 3, silver: 0, gold: 1 }, 10);
    const earned = 3 * MINERALS.copper.value + MINERALS.gold.value;
    expect(r.earned).toBe(earned);
    expect(r.coins).toBe(10 + earned);
    expect(r.cargo).toEqual({ copper: 0, silver: 0, gold: 0 });
  });
});
