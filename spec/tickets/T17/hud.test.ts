import { describe, expect, it } from 'vitest';
import { formatHud, shopView } from '../../src/ui/hud';
import { newGame } from '../../src/core/game';
import { CYCLE, DRILL_LEVELS, OIL, WORLD } from '../../src/core/balance';

describe('T17 formatHud', () => {
  it('formats a fresh game', () => {
    const h = formatHud(newGame(1));
    expect(h.depth).toBe('Depth 0 m');
    expect(h.oil).toBe(`Oil ${OIL.capacity}/${OIL.capacity}`);
    expect(h.cargo).toBe('Cargo 0/6');
    expect(h.coins).toBe('Coins 0');
    expect(h.timer).toBe('Raid in 3:00');
    expect(h.warning).toBe(false);
  });

  it('shows depth in metres and the warning', () => {
    const g = { ...newGame(1), player: { x: 1, y: 10 }, cycle: { phase: 'dig' as const, day: 1, remainingMs: 5_000 } };
    const h = formatHud(g);
    expect(h.depth).toBe(`Depth ${10 * WORLD.metresPerTile} m`);
    expect(h.timer).toBe('Raid in 0:05');
    expect(h.warning).toBe(true);
    expect(CYCLE.warningMs).toBeGreaterThan(5_000);
  });
});

describe('T17 shopView', () => {
  it('lists four options in order', () => {
    expect(shopView(newGame(1)).map((o) => o.action)).toEqual(['sell', 'buy-drill', 'buy-bag', 'refill']);
  });

  it('enables what you can afford at the surface', () => {
    const g = { ...newGame(1), coins: 70, cargo: { copper: 1, silver: 0, gold: 0 }, oil: 50 };
    const v = shopView(g);
    expect(v[0]).toEqual({ action: 'sell', label: 'Sell cargo (+5)', cost: null, enabled: true });
    expect(v[1]).toEqual({ action: 'buy-drill', label: 'Drill level 1', cost: DRILL_LEVELS[1]!.cost, enabled: true });
    expect(v[3]!.enabled).toBe(true);
  });

  it('disables everything underground', () => {
    const g = { ...newGame(1), coins: 1000, player: { x: 1, y: 3 }, cargo: { copper: 1, silver: 0, gold: 0 } };
    expect(shopView(g).every((o) => !o.enabled)).toBe(true);
  });
});
