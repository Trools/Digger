// T13: has the raid been won or lost?
import type { Raid, RaidOutcome } from './types';

/**
 * - 'lost' if gateHp <= 0 (this wins over everything else).
 * - 'won' if every goblin has spawned (spawned >= total) and none are left alive.
 * - otherwise 'ongoing'.
 */
export function raidOutcome(raid: Raid): RaidOutcome {
  if (raid.gateHp <= 0) {
    return 'lost';
  }
  if (raid.spawned >= raid.total && !raid.goblins.some((g) => g.hp > 0)) {
    return 'won';
  }
  return 'ongoing';
}
