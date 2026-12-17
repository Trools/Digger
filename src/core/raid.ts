// T11: the goblin wave and the gate.
import type { Goblin, Raid } from './types';
import { RAID } from './balance';

/**
 * Start the raid for a given day (day >= 1).
 * total = RAID.baseGoblins + (day - 1) * RAID.goblinsPerDay, no goblins yet, spawned 0,
 * spawnTimerMs 0 (the first goblin appears on the first tick), gateHp = RAID.gateHp, nextId 1.
 * Throws RangeError if day < 1 or not an integer.
 */
export function startRaid(day: number): Raid {
  if (!Number.isInteger(day) || day < 1) {
    throw new RangeError(`day must be an integer >= 1, got ${day}`);
  }
  return {
    goblins: [],
    spawned: 0,
    total: RAID.baseGoblins + (day - 1) * RAID.goblinsPerDay,
    spawnTimerMs: 0,
    gateHp: RAID.gateHp,
    nextId: 1,
  };
}

/**
 * Advance the raid by dtMs. Order of operations:
 * 1. Move every existing goblin toward the gate: x -= RAID.goblinSpeed * dtMs / 1000.
 * 2. Every goblin with x <= 0 reaches the gate: gateHp -= RAID.goblinDamage (never below 0),
 *    and that goblin is removed.
 * 3. Spawning: spawnTimerMs -= dtMs. While spawnTimerMs <= 0 and spawned < total:
 *    add a goblin { id: nextId, x: RAID.laneLength, hp: RAID.goblinHp }, nextId += 1, spawned += 1,
 *    spawnTimerMs += RAID.spawnIntervalMs. (Goblins spawned in this tick do not move this tick.)
 *    When every goblin has spawned, spawnTimerMs stays at 0.
 * Returns a new Raid; the input is not changed.
 */
export function tickRaid(raid: Raid, dtMs: number): Raid {
  // 1. Move every existing goblin toward the gate.
  const moved: readonly Goblin[] = raid.goblins.map((g) => ({
    ...g,
    x: g.x - (RAID.goblinSpeed * dtMs) / 1000,
  }));

  // 2. Goblins that reached the gate damage it and are removed.
  let gateHp = raid.gateHp;
  const survivors: Goblin[] = [];
  for (const g of moved) {
    if (g.x <= 0) {
      gateHp = Math.max(0, gateHp - RAID.goblinDamage);
    } else {
      survivors.push(g);
    }
  }

  // 3. Spawning.
  let spawnTimerMs = raid.spawnTimerMs - dtMs;
  let nextId = raid.nextId;
  let spawned = raid.spawned;
  const goblins: Goblin[] = survivors;
  while (spawnTimerMs <= 0 && spawned < raid.total) {
    goblins.push({ id: nextId, x: RAID.laneLength, hp: RAID.goblinHp });
    nextId += 1;
    spawned += 1;
    spawnTimerMs += RAID.spawnIntervalMs;
  }
  if (spawned >= raid.total) {
    spawnTimerMs = 0;
  }

  return {
    goblins,
    spawned,
    total: raid.total,
    spawnTimerMs,
    gateHp,
    nextId,
  };
}