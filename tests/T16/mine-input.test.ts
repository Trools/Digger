import { describe, expect, it } from 'vitest';
import { keyToAction, keyToDirection, touchToDirection } from '../../src/ui/input';
import { cameraScrollY } from '../../src/ui/camera';

describe('T16 input', () => {
  it('maps arrow keys and WASD', () => {
    expect(keyToDirection('ArrowLeft')).toBe('left');
    expect(keyToDirection('d')).toBe('right');
    expect(keyToDirection('W')).toBe('up');
    expect(keyToDirection('s')).toBe('down');
    expect(keyToDirection('x')).toBeNull();
  });

  it('maps shop keys', () => {
    expect(keyToAction('e')).toBe('sell');
    expect(keyToAction('1')).toBe('buy-drill');
    expect(keyToAction('2')).toBe('buy-bag');
    expect(keyToAction('r')).toBe('refill');
    expect(keyToAction('q')).toBeNull();
  });

  it('maps touch zones', () => {
    expect(touchToDirection(100, 10, 400, 800)).toBe('up');
    expect(touchToDirection(100, 790, 400, 800)).toBe('down');
    expect(touchToDirection(50, 400, 400, 800)).toBe('left');
    expect(touchToDirection(350, 400, 400, 800)).toBe('right');
  });
});

describe('T16 camera', () => {
  it('centres the player', () => {
    expect(cameraScrollY(50, 32, 640, 120)).toBe(50 * 32 + 16 - 320);
  });

  it('does not scroll above the surface', () => {
    expect(cameraScrollY(0, 32, 640, 120)).toBe(0);
  });
});
