// T11: the goblin wave and the gate.
import type { Raid } from './types';
import { notImplemented } from './notImplemented';

/**
 * Start the raid for a given day (day >= 1).
 * total = RAID.baseGoblins + (day - 1) * RAID.goblinsPerDay, no goblins yet, spawned 0,
 * spawnTimerMs 0 (the first goblin appears on the first tick), gateHp = RAID.gateHp, nextId 1.
 * Throws RangeError if day < 1 or not an integer.
 */
export function startRaid(day: number): Raid {
  void day;
  return notImplemented('T11');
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
  void raid; void dtMs;
  return notImplemented('T11');
}
