// T13: has the raid been won or lost?
import type { Raid, RaidOutcome } from './types';
import { notImplemented } from './notImplemented';

/**
 * - 'lost' if gateHp <= 0 (this wins over everything else).
 * - 'won' if every goblin has spawned (spawned >= total) and none are left alive.
 * - otherwise 'ongoing'.
 */
export function raidOutcome(raid: Raid): RaidOutcome {
  void raid;
  return notImplemented('T13');
}
