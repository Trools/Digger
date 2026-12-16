// T14 (dig phase) and T15 (raid phase): the game state and the main step function.
import type { GameState, Input, StepResult } from './types';
import { notImplemented } from './notImplemented';

/**
 * A new game: world = generateWorld(seed), player at (WORLD.spawnX, 0), oil = OIL.capacity,
 * empty cargo, 0 coins, drill and bag level 0, cycle = startCycle(), no dig, no raid,
 * hero = { x: COMBAT.heroStartX, cooldownMs: 0 }, status 'playing'.
 */
export function newGame(seed: number): GameState {
  void seed;
  return notImplemented('T14');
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
  void state; void input; void dtMs;
  return notImplemented('T14');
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
  void state;
  return notImplemented('T15');
}
