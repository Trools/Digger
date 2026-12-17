import { describe, expect, it } from 'vitest';
import { getTile, inBounds, isMineral, isSolid, setTile } from '../../src/core/grid';
import type { World } from '../../src/core/types';

const world: World = { width: 3, height: 2, tiles: ['air', 'dirt', 'stone', 'copper', 'gold', 'bedrock'] };

describe('T03 grid', () => {
  it('inBounds', () => {
    expect(inBounds(world, 0, 0)).toBe(true);
    expect(inBounds(world, 2, 1)).toBe(true);
    expect(inBounds(world, 3, 0)).toBe(false);
    expect(inBounds(world, 0, 2)).toBe(false);
    expect(inBounds(world, -1, 0)).toBe(false);
  });

  it('getTile reads row by row', () => {
    expect(getTile(world, 1, 0)).toBe('dirt');
    expect(getTile(world, 0, 1)).toBe('copper');
    expect(getTile(world, 1, 1)).toBe('gold');
  });

  it('getTile treats out of bounds as bedrock', () => {
    expect(getTile(world, -1, 0)).toBe('bedrock');
    expect(getTile(world, 0, 5)).toBe('bedrock');
  });

  it('setTile returns a new world with the change', () => {
    const next = setTile(world, 1, 0, 'air');
    expect(getTile(next, 1, 0)).toBe('air');
    expect(next.width).toBe(3);
    expect(next.height).toBe(2);
  });

  it('isSolid and isMineral', () => {
    expect(isSolid('air')).toBe(false);
    expect(isSolid('dirt')).toBe(true);
    expect(isSolid('bedrock')).toBe(true);
    expect(isMineral('silver')).toBe(true);
    expect(isMineral('stone')).toBe(false);
  });
});
