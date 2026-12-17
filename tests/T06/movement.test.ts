import { describe, expect, it } from 'vitest';
import { resolveMove } from '../../src/core/movement';
import type { World } from '../../src/core/types';

// Row 0: . . .   Row 1: d . s   Row 2: B c B
const world: World = { width: 3, height: 3, tiles: ['air', 'air', 'air', 'dirt', 'air', 'stone', 'bedrock', 'copper', 'bedrock'] };

describe('T06 resolveMove', () => {
  it('walks into air', () => {
    expect(resolveMove(world, 1, 0, 'right')).toEqual({ kind: 'move', x: 2, y: 0 });
    expect(resolveMove(world, 1, 0, 'down')).toEqual({ kind: 'move', x: 1, y: 1 });
  });

  it('climbs up through air', () => {
    expect(resolveMove(world, 1, 1, 'up')).toEqual({ kind: 'move', x: 1, y: 0 });
  });

  it('digs solid tiles left, right and down', () => {
    expect(resolveMove(world, 1, 1, 'left')).toEqual({ kind: 'dig', x: 0, y: 1 });
    expect(resolveMove(world, 1, 1, 'right')).toEqual({ kind: 'dig', x: 2, y: 1 });
    expect(resolveMove(world, 1, 1, 'down')).toEqual({ kind: 'dig', x: 1, y: 2 });
  });

  it('cannot leave the world', () => {
    expect(resolveMove(world, 0, 0, 'left')).toEqual({ kind: 'blocked', x: 0, y: 0 });
    expect(resolveMove(world, 1, 0, 'up')).toEqual({ kind: 'blocked', x: 1, y: 0 });
  });
});
