// T19: scene flow helpers. Pure: no Phaser.
import type { GameState } from '../core/types';

export type SceneName = 'mine' | 'raid' | 'gameover';

/** 'gameover' if status is 'gameover'; 'raid' if the cycle is in the raid phase; otherwise 'mine'. */
export function sceneForState(state: GameState): SceneName {
  if (state.status === 'gameover') {
    return 'gameover';
  }
  if (state.cycle.phase === 'raid') {
    return 'raid';
  }
  return 'mine';
}

/** Frame time used for step(): delta clamped to [0, 100] ms (avoids huge jumps after a paused tab). NaN -> 0. */
export function clampDt(deltaMs: number): number {
  if (Number.isNaN(deltaMs)) {
    return 0;
  }
  return Math.min(Math.max(deltaMs, 0), 100);
}