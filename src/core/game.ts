// T14 (dig phase) and T15 (raid phase): the game state and the main step function.
import type { GameEvent, GameState, Input, StepResult } from './types';
import { COMBAT, OIL, RAID, WORLD } from './balance';
import { generateWorld } from './worldgen';
import { getTile, isMineral, setTile } from './grid';
import { digDurationMs } from './digging';
import { addMineral, emptyCargo } from './cargo';
import { resolveMove } from './movement';
import { oilCost, spendOil } from './oil';
import { sellCargo } from './economy';
import { buyRefill, buyUpgrade } from './shop';
import { endRaid, startCycle, tickCycle } from './cycle';
import { startRaid, tickRaid } from './raid';
import { tickCombat } from './combat';
import { raidOutcome } from './outcome';

/**
 * A new game: world = generateWorld(seed), player at (WORLD.spawnX, 0), oil = OIL.capacity,
 * empty cargo, 0 coins, drill and bag level 0, cycle = startCycle(), no dig, no raid,
 * hero = { x: COMBAT.heroStartX, cooldownMs: 0 }, status 'playing'.
 */
export function newGame(seed: number): GameState {
  return {
    seed,
    world: generateWorld(seed),
    player: { x: WORLD.spawnX, y: 0 },
    oil: OIL.capacity,
    cargo: emptyCargo(),
    coins: 0,
    drillLevel: 0,
    bagLevel: 0,
    cycle: startCycle(),
    dig: null,
    raid: null,
    hero: { x: COMBAT.heroStartX, cooldownMs: 0 },
    status: 'playing',
  };
}

/**
 * Advance the game by one frame. Never mutates `state`. Throws RangeError if dtMs is negative.
 *
 * If status is 'gameover': return the same state and no events.
 *
 * DIG PHASE (T14), in this order:
 * 1. Shop: if input.action is set, the player is at the surface (y = 0) and not digging:
 *    'sell' -> sellCargo, event { type: 'sold', earned }
 *    'buy-drill' / 'buy-bag' -> buyUpgrade, event 'bought' or { type: 'purchase-failed', reason }
 *    'refill' -> buyRefill, event { type: 'refilled', amount } or 'purchase-failed'.
 *    Away from the surface the action is ignored (no event).
 * 2. Digging in progress: progressMs += dtMs. When progressMs >= totalMs the dig completes:
 *    the tile becomes 'air'; if it was a mineral, addMineral -> event 'collected' or 'cargo-full';
 *    the player moves into that tile; spend oilCost('dig', kind); event { type: 'dug', kind }; dig = null.
 *    While a dig is in progress, input.dir is ignored.
 *    Otherwise, if input.dir is set, use resolveMove:
 *    'move' -> player moves there; if the new y > 0 spend oilCost('move'); event 'moved'.
 *    'dig'  -> dig = { x, y, kind, progressMs: 0, totalMs: digDurationMs(kind, drillLevel) },
 *              event { type: 'dig-started', x, y }. The dig starts counting on the NEXT step.
 *    'blocked' -> nothing.
 * 3. Rescue: if oil is 0 and the player is below the surface: player to (WORLD.spawnX, 0),
 *    cargo emptied, oil = OIL.rescueOil, dig = null, event 'rescued'.
 * 4. Timer: tickCycle(cycle, dtMs). Pass on 'raid-warning' as an event.
 *    On 'raid-start' call beginRaid (T15).
 *
 * RAID PHASE (T15), in this order:
 * 1. Hero moves: x += (input.heroMove ?? 0) * COMBAT.heroSpeed * dtMs / 1000, kept within [0, RAID.laneLength].
 * 2. raid = tickRaid(raid, dtMs).
 * 3. tickCombat: add coinsEarned to coins; one { type: 'goblin-killed' } event per kill.
 * 4. raidOutcome: 'lost' -> status 'gameover', event 'game-over'.
 *    'won' -> event { type: 'raid-won', day }, cycle = endRaid(cycle), raid = null.
 * Dig-phase input (dir, action) is ignored during the raid; heroMove is ignored during the dig phase.
 */
export function step(state: GameState, input: Input, dtMs: number): StepResult {
  if (dtMs < 0) {
    throw new RangeError(`dtMs must not be negative (got ${dtMs})`);
  }

  if (state.status === 'gameover') {
    return { state, events: [] };
  }

  // RAID PHASE (T15).
  if (state.cycle.phase === 'raid') {
    const events: GameEvent[] = [];
    let next = state;
    const raid = next.raid;
    if (raid === null) {
      // Defensive: a raid phase without a raid cannot advance.
      return { state, events };
    }

    // 1. Hero moves along the lane.
    const heroX = Math.min(
      RAID.laneLength,
      Math.max(0, next.hero.x + (input.heroMove ?? 0) * COMBAT.heroSpeed * dtMs / 1000),
    );
    next = { ...next, hero: { ...next.hero, x: heroX } };

    // 2. Raid: goblins move, reach the gate, and spawn.
    let raidState = tickRaid(raid, dtMs);

    // 3. Combat: the hero attacks, dead goblins are removed, bounties are paid.
    const combat = tickCombat(next.hero, raidState, dtMs);
    raidState = combat.raid;
    next = {
      ...next,
      hero: combat.hero,
      raid: raidState,
      coins: next.coins + combat.coinsEarned,
    };
    for (let i = 0; i < combat.kills; i += 1) {
      events.push({ type: 'goblin-killed' });
    }

    // 4. Outcome.
    const outcome = raidOutcome(raidState);
    if (outcome === 'lost') {
      next = { ...next, status: 'gameover' };
      events.push({ type: 'game-over' });
    } else if (outcome === 'won') {
      const day = next.cycle.day;
      next = { ...next, cycle: endRaid(next.cycle), raid: null };
      events.push({ type: 'raid-won', day });
    }

    return { state: next, events };
  }

  const events: GameEvent[] = [];
  let next = state;

  // 1. Shop: only at the surface and not digging.
  if (input.action !== undefined && next.player.y === 0 && next.dig === null) {
    if (input.action === 'sell') {
      const sold = sellCargo(next.cargo, next.coins);
      next = { ...next, cargo: sold.cargo, coins: sold.coins };
      events.push({ type: 'sold', earned: sold.earned });
    } else if (input.action === 'buy-drill' || input.action === 'buy-bag') {
      const upgrade = input.action === 'buy-drill' ? 'drill' : 'bag';
      const bought = buyUpgrade(
        { coins: next.coins, drillLevel: next.drillLevel, bagLevel: next.bagLevel },
        upgrade,
      );
      if (bought.ok) {
        next = {
          ...next,
          coins: bought.loadout.coins,
          drillLevel: bought.loadout.drillLevel,
          bagLevel: bought.loadout.bagLevel,
        };
        events.push({ type: 'bought', upgrade });
      } else {
        events.push({ type: 'purchase-failed', reason: bought.reason! });
      }
    } else {
      // 'refill'
      const refilled = buyRefill(next.coins, next.oil);
      if (refilled.ok) {
        next = { ...next, coins: refilled.coins, oil: refilled.oil };
        events.push({ type: 'refilled', amount: refilled.amount });
      } else {
        events.push({ type: 'purchase-failed', reason: refilled.reason! });
      }
    }
  }

  // 2. Digging in progress, or a new direction.
  if (next.dig !== null) {
    const progressMs = next.dig.progressMs + dtMs;
    if (progressMs >= next.dig.totalMs) {
      const { x, y, kind } = next.dig;
      // The tile becomes air.
      const world = setTile(next.world, x, y, 'air');
      let cargo = next.cargo;
      if (isMineral(kind)) {
        const added = addMineral(cargo, kind, next.bagLevel);
        cargo = added.cargo;
        events.push(added.added ? { type: 'collected', mineral: kind } : { type: 'cargo-full', mineral: kind });
      }
      // The player moves into the tile and spends oil.
      const spent = spendOil(next.oil, oilCost('dig', kind));
      next = { ...next, world, cargo, player: { x, y }, oil: spent.oil, dig: null };
      events.push({ type: 'dug', kind });
    } else {
      // Dig still in progress: input.dir is ignored.
      next = { ...next, dig: { ...next.dig, progressMs } };
    }
  } else if (input.dir !== undefined) {
    const move = resolveMove(next.world, next.player.x, next.player.y, input.dir);
    if (move.kind === 'move') {
      let oil = next.oil;
      if (move.y > 0) {
        oil = spendOil(oil, oilCost('move')).oil;
      }
      next = { ...next, player: { x: move.x, y: move.y }, oil };
      events.push({ type: 'moved' });
    } else if (move.kind === 'dig') {
      const kind = getTile(next.world, move.x, move.y);
      next = {
        ...next,
        dig: {
          x: move.x,
          y: move.y,
          kind,
          progressMs: 0,
          totalMs: digDurationMs(kind, next.drillLevel),
        },
      };
      events.push({ type: 'dig-started', x: move.x, y: move.y });
    }
    // 'blocked': nothing happens.
  }

  // 3. Rescue: out of oil underground.
  if (next.oil === 0 && next.player.y > 0) {
    next = {
      ...next,
      player: { x: WORLD.spawnX, y: 0 },
      cargo: emptyCargo(),
      oil: OIL.rescueOil,
      dig: null,
    };
    events.push({ type: 'rescued' });
  }

  // 4. Timer.
  const ticked = tickCycle(next.cycle, dtMs);
  next = { ...next, cycle: ticked.cycle };
  for (const cycleEvent of ticked.events) {
    if (cycleEvent === 'raid-warning') {
      events.push({ type: 'raid-warning' });
    } else {
      // 'raid-start': hand over to beginRaid (T15).
      const raidResult = beginRaid(next);
      return { state: raidResult.state, events: [...events, ...raidResult.events] };
    }
  }

  return { state: next, events };
}

/**
 * T15: start the raid phase (called from step when the cycle emits 'raid-start').
 * - If the player is below the surface: player to (WORLD.spawnX, 0), cargo emptied, dig = null,
 *   event 'late-return' (comes before 'raid-start').
 * - raid = startRaid(cycle.day), hero = { x: COMBAT.heroStartX, cooldownMs: 0 },
 *   event { type: 'raid-start', day }.
 * `state.cycle` is already in the raid phase when this is called.
 */
export function beginRaid(state: GameState): StepResult {
  const events: GameEvent[] = [];
  let next = state;

  // Late return: the player was still underground when the raid started.
  if (next.player.y > 0) {
    next = {
      ...next,
      player: { x: WORLD.spawnX, y: 0 },
      cargo: emptyCargo(),
      dig: null,
    };
    events.push({ type: 'late-return' });
  }

  next = {
    ...next,
    raid: startRaid(next.cycle.day),
    hero: { x: COMBAT.heroStartX, cooldownMs: 0 },
  };
  events.push({ type: 'raid-start', day: next.cycle.day });

  return { state: next, events };
}