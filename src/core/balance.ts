// All tuning numbers for Digger in one place.
// Owner: Opus. Qwen must not change this file. Tests read these values,
// so tuning here should never break a correct implementation.

import type { MineralId } from './types';

export const WORLD = {
  width: 24,
  height: 120,
  /** Rows above this depth are dirt, rows at or below it are stone (before ore). */
  stoneDepth: 20,
  /** Column where the player starts and is returned to on rescue. */
  spawnX: 12,
  /** Metres shown in the HUD per tile of depth. */
  metresPerTile: 2,
} as const;

export interface MineralSpec {
  readonly value: number;
  /** First row (inclusive) where this ore can appear. */
  readonly minDepth: number;
  /** Last row (inclusive) where this ore can appear. */
  readonly maxDepth: number;
  /** Chance per eligible tile. */
  readonly chance: number;
}

export const MINERALS: Readonly<Record<MineralId, MineralSpec>> = {
  copper: { value: 5, minDepth: 3, maxDepth: 60, chance: 0.1 },
  silver: { value: 18, minDepth: 25, maxDepth: 100, chance: 0.06 },
  gold: { value: 50, minDepth: 60, maxDepth: 118, chance: 0.04 },
};

/** World generation rolls ores in this order; the first success wins. */
export const ORE_ROLL_ORDER: readonly MineralId[] = ['gold', 'silver', 'copper'];

/** How hard each diggable tile is. Air is 0 and bedrock is impossible (see digging.ts). */
export const TILE_HARDNESS = {
  dirt: 1,
  stone: 2,
  copper: 2,
  silver: 3,
  gold: 4,
} as const;

export const DIG = {
  /** Milliseconds to dig hardness 1 with drill level 0. */
  baseMs: 400,
} as const;

/** Index = level. Level 0 is the starting drill; cost is the price to reach that level. */
export const DRILL_LEVELS = [
  { speed: 1, cost: 0 },
  { speed: 1.5, cost: 60 },
  { speed: 2.2, cost: 180 },
  { speed: 3, cost: 450 },
] as const;

/** Index = level. Level 0 is the starting bag; cost is the price to reach that level. */
export const BAG_LEVELS = [
  { capacity: 6, cost: 0 },
  { capacity: 10, cost: 50 },
  { capacity: 16, cost: 150 },
  { capacity: 24, cost: 400 },
] as const;

export const OIL = {
  capacity: 100,
  /** Oil per step into a tile below the surface. */
  move: 1,
  /** Oil per point of hardness when a dig completes. */
  digPerHardness: 2,
  /** Coins per unit of oil when refilling. */
  pricePerUnit: 0.5,
  /** Oil you have after an emergency rescue. */
  rescueOil: 30,
} as const;

export const CYCLE = {
  digPhaseMs: 180_000,
  /** The raid warning fires when the dig timer drops to this value or below. */
  warningMs: 30_000,
} as const;

export const RAID = {
  /** Lane from the gate (0) to the goblin spawn point. */
  laneLength: 100,
  spawnIntervalMs: 1_500,
  baseGoblins: 6,
  goblinsPerDay: 3,
  goblinHp: 3,
  /** Lane units per second. */
  goblinSpeed: 6,
  /** Gate damage when a goblin reaches it. */
  goblinDamage: 10,
  gateHp: 100,
  /** Coins per goblin killed. */
  bounty: 4,
} as const;

export const COMBAT = {
  /** The hero hits the nearest goblin within this lane distance. */
  range: 15,
  damage: 1,
  attackIntervalMs: 600,
  /** Lane units per second. */
  heroSpeed: 20,
  heroStartX: 10,
} as const;
