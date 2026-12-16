// T12: the hero's automatic attack.
import type { Goblin, Hero, Raid } from './types';
import { notImplemented } from './notImplemented';

/**
 * The goblin the hero would attack: the one closest to hero.x with |goblin.x - hero.x| <= COMBAT.range.
 * Ties go to the lowest id. null if no goblin is in range.
 */
export function findTarget(hero: Hero, goblins: readonly Goblin[]): Goblin | null {
  void hero; void goblins;
  return notImplemented('T12');
}

/**
 * Advance combat by dtMs:
 * 1. cooldownMs = max(0, cooldownMs - dtMs).
 * 2. If cooldownMs is 0 and findTarget finds a goblin: that goblin loses COMBAT.damage hp and
 *    cooldownMs is set to COMBAT.attackIntervalMs. At most one attack per tick.
 * 3. A goblin with hp <= 0 is removed from the raid; kills = 1 and coinsEarned = RAID.bounty.
 * With no target, the cooldown stays at 0 (the hero is ready the moment a goblin comes in range).
 * Returns new objects; the inputs are not changed.
 */
export function tickCombat(
  hero: Hero,
  raid: Raid,
  dtMs: number,
): { hero: Hero; raid: Raid; kills: number; coinsEarned: number } {
  void hero; void raid; void dtMs;
  return notImplemented('T12');
}
