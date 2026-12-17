import { describe, expect, it } from 'vitest';
import { generateWorld } from '../../src/core/worldgen';
import { MINERALS, WORLD } from '../../src/core/balance';

const at = (w: { width: number; tiles: readonly string[] }, x: number, y: number) => w.tiles[y * w.width + x];

describe('T02 generateWorld', () => {
  it('uses the default size from WORLD', () => {
    const w = generateWorld(1);
    expect(w.width).toBe(WORLD.width);
    expect(w.height).toBe(WORLD.height);
    expect(w.tiles.length).toBe(WORLD.width * WORLD.height);
  });

  it('has an air surface, dirt topsoil and a bedrock bottom', () => {
    const w = generateWorld(2);
    for (let x = 0; x < w.width; x++) {
      expect(at(w, x, 0)).toBe('air');
      expect(at(w, x, 1)).toBe('dirt');
      expect(at(w, x, w.height - 1)).toBe('bedrock');
    }
  });

  it('is identical for the same seed', () => {
    expect(generateWorld(77).tiles).toEqual(generateWorld(77).tiles);
  });

  it('differs for different seeds', () => {
    expect(generateWorld(1).tiles).not.toEqual(generateWorld(2).tiles);
  });

  it('only places ore inside its depth band', () => {
    const w = generateWorld(5);
    for (let y = 0; y < w.height; y++) {
      for (let x = 0; x < w.width; x++) {
        const t = at(w, x, y);
        if (t === 'copper' || t === 'silver' || t === 'gold') {
          expect(y).toBeGreaterThanOrEqual(MINERALS[t].minDepth);
          expect(y).toBeLessThanOrEqual(MINERALS[t].maxDepth);
        }
      }
    }
  });
});
