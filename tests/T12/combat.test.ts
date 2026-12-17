import { describe, expect, it } from 'vitest';
import { findTarget, tickCombat } from '../../src/core/combat';
import { startRaid } from '../../src/core/raid';
import { COMBAT, RAID } from '../../src/core/balance';

const hero = { x: 50, cooldownMs: 0 };

describe('T12 combat', () => {
  it('targets the nearest goblin in range', () => {
    const goblins = [
      { id: 1, x: 60, hp: 3 },
      { id: 2, x: 45, hp: 3 },
    ];
    expect(findTarget(hero, goblins)?.id).toBe(2);
  });

  it('ignores goblins out of range', () => {
    expect(findTarget(hero, [{ id: 1, x: 50 + COMBAT.range + 1, hp: 3 }])).toBeNull();
  });

  it('hits a goblin and starts the cooldown', () => {
    const raid = { ...startRaid(1), goblins: [{ id: 1, x: 52, hp: 3 }] };
    const r = tickCombat(hero, raid, 16);
    expect(r.raid.goblins[0]!.hp).toBe(3 - COMBAT.damage);
    expect(r.hero.cooldownMs).toBe(COMBAT.attackIntervalMs);
    expect(r.kills).toBe(0);
  });

  it('kills a goblin and earns the bounty', () => {
    const raid = { ...startRaid(1), goblins: [{ id: 1, x: 52, hp: 1 }] };
    const r = tickCombat(hero, raid, 16);
    expect(r.raid.goblins).toEqual([]);
    expect(r.kills).toBe(1);
    expect(r.coinsEarned).toBe(RAID.bounty);
  });
});
