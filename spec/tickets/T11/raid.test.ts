import { describe, expect, it } from 'vitest';
import { startRaid, tickRaid } from '../../src/core/raid';
import { RAID } from '../../src/core/balance';

describe('T11 raid', () => {
  it('starts with no goblins and a full gate', () => {
    const r = startRaid(1);
    expect(r.goblins).toEqual([]);
    expect(r.total).toBe(RAID.baseGoblins);
    expect(r.gateHp).toBe(RAID.gateHp);
    expect(r.spawned).toBe(0);
  });

  it('later days have bigger waves', () => {
    expect(startRaid(3).total).toBe(RAID.baseGoblins + 2 * RAID.goblinsPerDay);
  });

  it('spawns the first goblin on the first tick, at the far end', () => {
    const r = tickRaid(startRaid(1), 16);
    expect(r.goblins).toEqual([{ id: 1, x: RAID.laneLength, hp: RAID.goblinHp }]);
    expect(r.spawned).toBe(1);
  });

  it('goblins walk toward the gate', () => {
    const r1 = tickRaid(startRaid(1), 16);
    const r2 = tickRaid(r1, 1000);
    expect(r2.goblins[0]!.x).toBeCloseTo(RAID.laneLength - RAID.goblinSpeed);
  });

  it('a goblin reaching the gate damages it and disappears', () => {
    const raid = { ...startRaid(1), spawned: 6, goblins: [{ id: 1, x: 0.5, hp: 3 }], spawnTimerMs: 0 };
    const r = tickRaid(raid, 1000);
    expect(r.goblins).toEqual([]);
    expect(r.gateHp).toBe(RAID.gateHp - RAID.goblinDamage);
  });
});
