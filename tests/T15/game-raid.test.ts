import { describe, expect, it } from 'vitest';
import { newGame, step } from '../../src/core/game';
import { COMBAT, CYCLE, RAID, WORLD } from '../../src/core/balance';
import type { GameState } from '../../src/core/types';

function atRaidStart(overrides: Partial<GameState> = {}) {
  const s: GameState = { ...newGame(1), cycle: { phase: 'dig', day: 1, remainingMs: 10 }, ...overrides };
  return step(s, {}, 20);
}

describe('T15 raid phase', () => {
  it('the raid starts when the dig timer runs out', () => {
    const r = atRaidStart();
    expect(r.state.cycle.phase).toBe('raid');
    expect(r.state.raid?.total).toBe(RAID.baseGoblins);
    expect(r.state.hero).toEqual({ x: COMBAT.heroStartX, cooldownMs: 0 });
    expect(r.events).toContainEqual({ type: 'raid-start', day: 1 });
  });

  it('being underground when the raid starts costs your cargo', () => {
    const r = atRaidStart({ player: { x: 3, y: 5 }, cargo: { copper: 2, silver: 1, gold: 0 } });
    expect(r.state.player).toEqual({ x: WORLD.spawnX, y: 0 });
    expect(r.state.cargo).toEqual({ copper: 0, silver: 0, gold: 0 });
    const types = r.events.map((e) => e.type);
    expect(types.indexOf('late-return')).toBeGreaterThanOrEqual(0);
    expect(types.indexOf('late-return')).toBeLessThan(types.indexOf('raid-start'));
  });

  it('the hero moves along the lane', () => {
    const s = atRaidStart().state;
    const r = step(s, { heroMove: 1 }, 1000);
    expect(r.state.hero.x).toBeCloseTo(COMBAT.heroStartX + COMBAT.heroSpeed);
  });

  it('winning the raid starts the next day', () => {
    const s = atRaidStart().state;
    const raid = { ...s.raid!, spawned: s.raid!.total, goblins: [{ id: 1, x: s.hero.x, hp: 1 }] };
    const r = step({ ...s, raid }, {}, 16);
    expect(r.events).toContainEqual({ type: 'raid-won', day: 1 });
    expect(r.state.cycle).toEqual({ phase: 'dig', day: 2, remainingMs: CYCLE.digPhaseMs });
    expect(r.state.raid).toBeNull();
  });

  it('losing the gate ends the game', () => {
    const s = atRaidStart().state;
    const raid = { ...s.raid!, gateHp: 5, goblins: [{ id: 1, x: 0.01, hp: 3 }], spawned: 1 };
    const r = step({ ...s, raid, hero: { x: 90, cooldownMs: 0 } }, {}, 100);
    expect(r.state.status).toBe('gameover');
    expect(r.events).toContainEqual({ type: 'game-over' });
  });
});
