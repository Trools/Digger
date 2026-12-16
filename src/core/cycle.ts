// T10: the day / raid timer.
import type { Cycle, CycleEvent } from './types';
import { notImplemented } from './notImplemented';

/** Day 1, dig phase, CYCLE.digPhaseMs remaining. */
export function startCycle(): Cycle {
  return notImplemented('T10');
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
  void cycle; void dtMs;
  return notImplemented('T10');
}

/** After a won raid: next day, dig phase, full CYCLE.digPhaseMs. */
export function endRaid(cycle: Cycle): Cycle {
  void cycle;
  return notImplemented('T10');
}
