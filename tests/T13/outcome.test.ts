import { describe, expect, it } from 'vitest';
import { raidOutcome } from '../../src/core/outcome';
import { startRaid } from '../../src/core/raid';

describe('T13 raidOutcome', () => {
  it('ongoing at the start', () => {
    expect(raidOutcome(startRaid(1))).toBe('ongoing');
  });

  it('won when all goblins have spawned and none are left', () => {
    const r = startRaid(1);
    expect(raidOutcome({ ...r, spawned: r.total, goblins: [] })).toBe('won');
  });

  it('lost when the gate falls', () => {
    expect(raidOutcome({ ...startRaid(1), gateHp: 0 })).toBe('lost');
  });
});
