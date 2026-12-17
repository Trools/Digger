// T10: the day / raid timer.
import type { Cycle, CycleEvent } from './types';
import { CYCLE } from './balance';

/** Day 1, dig phase, CYCLE.digPhaseMs remaining. */
export function startCycle(): Cycle {
  return { phase: 'dig', day: 1, remainingMs: CYCLE.digPhaseMs };
}

/**
 * Advance the dig timer by dtMs.
 * - In the raid phase: nothing changes and there are no events.
 * - Dig phase: remainingMs = max(0, remainingMs - dtMs).
 *   - If the timer goes from above CYCLE.warningMs to CYCLE.warningMs or below in this tick,
 *     emit 'raid-warning' (only once, at the crossing; also when it jumps straight to 0).
 *   - If remainingMs reaches 0: phase becomes 'raid' and emit 'raid-start'.
 *   - Events come in this order: 'raid-warning' before 'raid-start'.
 * - Throws RangeError if dtMs is negative.
 */
export function tickCycle(cycle: Cycle, dtMs: number): { cycle: Cycle; events: CycleEvent[] } {
  if (dtMs < 0) {
    throw new RangeError(`dtMs must not be negative (got ${dtMs})`);
  }
  if (cycle.phase === 'raid') {
    return { cycle, events: [] };
  }
  const remainingMs = Math.max(0, cycle.remainingMs - dtMs);
  const events: CycleEvent[] = [];
  if (cycle.remainingMs > CYCLE.warningMs && remainingMs <= CYCLE.warningMs) {
    events.push('raid-warning');
  }
  if (remainingMs === 0) {
    events.push('raid-start');
    return { cycle: { phase: 'raid', day: cycle.day, remainingMs: 0 }, events };
  }
  return { cycle: { ...cycle, remainingMs }, events };
}

/** After a won raid: next day, dig phase, full CYCLE.digPhaseMs. */
export function endRaid(cycle: Cycle): Cycle {
  return { phase: 'dig', day: cycle.day + 1, remainingMs: CYCLE.digPhaseMs };
}