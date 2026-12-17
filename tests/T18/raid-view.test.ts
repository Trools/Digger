import { describe, expect, it } from 'vitest';
import { gateBarFraction, laneToScreenX, touchToHeroMove } from '../../src/ui/raidView';
import { RAID } from '../../src/core/balance';

describe('T18 raid view', () => {
  it('maps the lane to the screen', () => {
    expect(laneToScreenX(0, 540)).toBe(32);
    expect(laneToScreenX(RAID.laneLength, 540)).toBe(540 - 32);
    expect(laneToScreenX(RAID.laneLength / 2, 540)).toBe(270);
  });

  it('gate bar fraction', () => {
    expect(gateBarFraction(RAID.gateHp)).toBe(1);
    expect(gateBarFraction(RAID.gateHp / 2)).toBe(0.5);
  });

  it('touch moves the hero', () => {
    expect(touchToHeroMove(10, 540)).toBe(-1);
    expect(touchToHeroMove(500, 540)).toBe(1);
  });
});
