import { describe, expect, it } from 'vitest';
import { endRaid, startCycle, tickCycle } from '../../src/core/cycle';
import { CYCLE } from '../../src/core/balance';

describe('T10 cycle', () => {
  it('starts on day 1 in the dig phase', () => {
    expect(startCycle()).toEqual({ phase: 'dig', day: 1, remainingMs: CYCLE.digPhaseMs });
  });

  it('counts down', () => {
    const r = tickCycle(startCycle(), 1000);
    expect(r.cycle.remainingMs).toBe(CYCLE.digPhaseMs - 1000);
    expect(r.events).toEqual([]);
  });

  it('warns when crossing the warning threshold', () => {
    const c = { phase: 'dig' as const, day: 1, remainingMs: CYCLE.warningMs + 100 };
    expect(tickCycle(c, 200).events).toEqual(['raid-warning']);
  });

  it('starts the raid at 0', () => {
    const c = { phase: 'dig' as const, day: 2, remainingMs: 50 };
    const r = tickCycle(c, 100);
    expect(r.cycle).toEqual({ phase: 'raid', day: 2, remainingMs: 0 });
    expect(r.events).toEqual(['raid-start']);
  });

  it('endRaid starts the next day', () => {
    expect(endRaid({ phase: 'raid', day: 2, remainingMs: 0 })).toEqual({ phase: 'dig', day: 3, remainingMs: CYCLE.digPhaseMs });
  });
});
