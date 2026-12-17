import { describe, expect, it } from 'vitest';
import { clampDt, sceneForState } from '../../src/ui/flow';
import { newGame } from '../../src/core/game';

describe('T19 flow', () => {
  it('picks the scene from the state', () => {
    const g = newGame(1);
    expect(sceneForState(g)).toBe('mine');
    expect(sceneForState({ ...g, cycle: { phase: 'raid', day: 1, remainingMs: 0 } })).toBe('raid');
    expect(sceneForState({ ...g, status: 'gameover' })).toBe('gameover');
  });

  it('clamps frame time', () => {
    expect(clampDt(16)).toBe(16);
    expect(clampDt(5000)).toBe(100);
    expect(clampDt(-3)).toBe(0);
  });
});
