import { describe, expect, it } from 'vitest';
import { newGame, step } from '../../src/core/game';
import { COMBAT, CYCLE, DIG, MINERALS, OIL, TILE_HARDNESS, WORLD } from '../../src/core/balance';
import type { GameState, TileKind, World } from '../../src/core/types';

const CODES: Record<string, TileKind> = { '.': 'air', d: 'dirt', s: 'stone', B: 'bedrock', c: 'copper', v: 'silver', g: 'gold' };
function makeWorld(rows: string[]): World {
  return { width: rows[0]!.length, height: rows.length, tiles: rows.join('').split('').map((ch) => CODES[ch]!) };
}
const at = (w: World, x: number, y: number) => w.tiles[y * w.width + x];

// Small test world: surface, dirt, a copper vein, stone, bedrock.
const W = makeWorld(['.....', 'ddddd', 'dcddd', 'sssss', 'BBBBB']);
function game(overrides: Partial<GameState> = {}): GameState {
  return { ...newGame(1), world: W, player: { x: 1, y: 0 }, ...overrides };
}

describe('T14 newGame', () => {
  it('sets up a fresh game', () => {
    const g = newGame(42);
    expect(g.seed).toBe(42);
    expect(g.player).toEqual({ x: WORLD.spawnX, y: 0 });
    expect(g.oil).toBe(OIL.capacity);
    expect(g.coins).toBe(0);
    expect(g.cargo).toEqual({ copper: 0, silver: 0, gold: 0 });
    expect(g.cycle).toEqual({ phase: 'dig', day: 1, remainingMs: CYCLE.digPhaseMs });
    expect(g.hero).toEqual({ x: COMBAT.heroStartX, cooldownMs: 0 });
    expect(g.dig).toBeNull();
    expect(g.raid).toBeNull();
    expect(g.status).toBe('playing');
    expect(g.world.width).toBe(WORLD.width);
  });
});

describe('T14 step (dig phase)', () => {
  it('walking along the surface is free', () => {
    const r = step(game(), { dir: 'right' }, 16);
    expect(r.state.player).toEqual({ x: 2, y: 0 });
    expect(r.state.oil).toBe(OIL.capacity);
    expect(r.events).toEqual([{ type: 'moved' }]);
  });

  it('pressing down into dirt starts a dig', () => {
    const r = step(game(), { dir: 'down' }, 16);
    expect(r.state.player).toEqual({ x: 1, y: 0 });
    expect(r.state.dig).toEqual({ x: 1, y: 1, kind: 'dirt', progressMs: 0, totalMs: DIG.baseMs * TILE_HARDNESS.dirt });
    expect(r.events).toEqual([{ type: 'dig-started', x: 1, y: 1 }]);
  });

  it('a dig completes after its duration', () => {
    const started = step(game(), { dir: 'down' }, 16).state;
    const r = step(started, {}, DIG.baseMs * TILE_HARDNESS.dirt);
    expect(r.state.player).toEqual({ x: 1, y: 1 });
    expect(at(r.state.world, 1, 1)).toBe('air');
    expect(r.state.dig).toBeNull();
    expect(r.state.oil).toBe(OIL.capacity - OIL.digPerHardness * TILE_HARDNESS.dirt);
    expect(r.events).toContainEqual({ type: 'dug', kind: 'dirt' });
  });

  it('digging ore puts it in the cargo', () => {
    const s = game({ world: makeWorld(['.....', 'd.ddd', 'dcddd', 'sssss', 'BBBBB']), player: { x: 1, y: 1 } });
    const started = step(s, { dir: 'down' }, 16).state;
    const r = step(started, {}, 10_000);
    expect(r.state.cargo.copper).toBe(1);
    expect(r.events).toContainEqual({ type: 'collected', mineral: 'copper' });
  });

  it('selling at the surface', () => {
    const r = step(game({ cargo: { copper: 2, silver: 0, gold: 0 } }), { action: 'sell' }, 16);
    expect(r.state.coins).toBe(2 * MINERALS.copper.value);
    expect(r.state.cargo).toEqual({ copper: 0, silver: 0, gold: 0 });
    expect(r.events).toContainEqual({ type: 'sold', earned: 2 * MINERALS.copper.value });
  });

  it('running out of oil underground means a rescue and lost cargo', () => {
    const s = game({ world: makeWorld(['.....', '..ddd', 'dcddd', 'sssss', 'BBBBB']), player: { x: 0, y: 1 }, oil: 1, cargo: { copper: 3, silver: 0, gold: 0 } });
    const r = step(s, { dir: 'right' }, 16);
    expect(r.state.player).toEqual({ x: WORLD.spawnX, y: 0 });
    expect(r.state.cargo).toEqual({ copper: 0, silver: 0, gold: 0 });
    expect(r.state.oil).toBe(OIL.rescueOil);
    expect(r.events).toContainEqual({ type: 'rescued' });
  });

  it('the dig timer counts down', () => {
    const r = step(game(), {}, 1000);
    expect(r.state.cycle.remainingMs).toBe(CYCLE.digPhaseMs - 1000);
  });
});
