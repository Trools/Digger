// T19: scene flow helpers. Pure: no Phaser.
import type { GameState } from '../core/types';
import { notImplemented } from '../core/notImplemented';

export type SceneName = 'mine' | 'raid' | 'gameover';

/** 'gameover' if status is 'gameover'; 'raid' if the cycle is in the raid phase; otherwise 'mine'. */
export function sceneForState(state: GameState): SceneName {
  void state;
  return notImplemented('T19');
}

/** Frame time used for step(): delta clamped to [0, 100] ms (avoids huge jumps after a paused tab). NaN -> 0. */
export function clampDt(deltaMs: number): number {
  void deltaMs;
  return notImplemented('T19');
}
