// T12: the hero's automatic attack.
import type { Goblin, Hero, Raid } from './types';
import { COMBAT, RAID } from './balance';

/**
 * The goblin the hero would attack: the one closest to hero.x with |goblin.x - hero.x| <= COMBAT.range.
 * Ties go to the lowest id. null if no goblin is in range.
 */
export function findTarget(hero: Hero, goblins: readonly Goblin[]): Goblin | null {
  let best: Goblin | null = null;
  let bestDist = Infinity;
  for (const g of goblins) {
    const dist = Math.abs(g.x - hero.x);
    if (dist > COMBAT.range) continue;
    if (dist < bestDist || (dist === bestDist && best !== null && g.id < best.id)) {
      best = g;
      bestDist = dist;
    }
  }
  return best;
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
  // 1. Cooldown ticks down.
  let cooldownMs = Math.max(0, hero.cooldownMs - dtMs);

  // 2. Attack if ready and a target is in range.
  let goblins: readonly Goblin[] = raid.goblins;
  let kills = 0;
  let coinsEarned = 0;
  if (cooldownMs === 0) {
    const target = findTarget(hero, raid.goblins);
    if (target !== null) {
      cooldownMs = COMBAT.attackIntervalMs;
      goblins = raid.goblins.map((g) =>
        g.id === target.id ? { ...g, hp: g.hp - COMBAT.damage } : g,
      );
    }
  }

  // 3. Remove dead goblins and pay the bounty.
  const alive = goblins.filter((g) => g.hp > 0);
  if (alive.length < goblins.length) {
    kills = 1;
    coinsEarned = RAID.bounty;
  }

  return {
    hero: { x: hero.x, cooldownMs },
    raid: { ...raid, goblins: alive },
    kills,
    coinsEarned,
  };
}