import { describe, expect, it } from 'vitest';
import { digDurationMs, tileHardness } from '../../src/core/digging';
import { DIG, DRILL_LEVELS, TILE_HARDNESS } from '../../src/core/balance';

describe('T04 digging', () => {
  it('hardness comes from TILE_HARDNESS', () => {
    expect(tileHardness('dirt')).toBe(TILE_HARDNESS.dirt);
    expect(tileHardness('gold')).toBe(TILE_HARDNESS.gold);
  });

  it('air is 0 and bedrock is Infinity', () => {
    expect(tileHardness('air')).toBe(0);
    expect(tileHardness('bedrock')).toBe(Infinity);
  });

  it('dig duration at drill level 0', () => {
    expect(digDurationMs('dirt', 0)).toBe(DIG.baseMs * TILE_HARDNESS.dirt);
    expect(digDurationMs('stone', 0)).toBe(DIG.baseMs * TILE_HARDNESS.stone);
  });

  it('a better drill digs faster', () => {
    expect(digDurationMs('silver', 2)).toBe(Math.round((DIG.baseMs * TILE_HARDNESS.silver) / DRILL_LEVELS[2]!.speed));
    expect(digDurationMs('silver', 2)).toBeLessThan(digDurationMs('silver', 0));
  });
});
