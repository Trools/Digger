// Shared types for Digger's game rules.
// Owner: Opus. Qwen must not change this file; ask for a ticket change instead.

export type MineralId = 'copper' | 'silver' | 'gold';

/** One grid cell. Minerals are tiles too. */
export type TileKind = 'air' | 'dirt' | 'stone' | 'bedrock' | MineralId;

export interface World {
  readonly width: number;
  readonly height: number;
  /** Row by row: index = y * width + x. y = 0 is the surface row. */
  readonly tiles: readonly TileKind[];
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export type Direction = 'left' | 'right' | 'up' | 'down';

export interface MoveResult {
  /** 'move': walk into an air tile. 'dig': start digging a solid tile. 'blocked': nothing happens. */
  readonly kind: 'move' | 'dig' | 'blocked';
  /** Target tile for 'move' and 'dig'; the current position for 'blocked'. */
  readonly x: number;
  readonly y: number;
}

export type Cargo = Readonly<Record<MineralId, number>>;

export interface Rng {
  /** Float in [0, 1). */
  next(): number;
  /** Integer in [min, max], both inclusive. Throws RangeError if min > max or either is not an integer. */
  int(min: number, max: number): number;
  /** True with probability p (p <= 0 never, p >= 1 always). */
  chance(p: number): boolean;
}

export type UpgradeId = 'drill' | 'bag';

export interface Loadout {
  readonly coins: number;
  readonly drillLevel: number;
  readonly bagLevel: number;
}

export type PurchaseFailure = 'max' | 'funds' | 'full';

export type Phase = 'dig' | 'raid';

export interface Cycle {
  readonly phase: Phase;
  /** Day number, starts at 1. */
  readonly day: number;
  /** Time left in the dig phase. 0 during the raid. */
  readonly remainingMs: number;
}

export type CycleEvent = 'raid-warning' | 'raid-start';

export interface Goblin {
  readonly id: number;
  /** Position on the lane. 0 = gate, RAID.laneLength = spawn point. */
  readonly x: number;
  readonly hp: number;
}

export interface Raid {
  readonly goblins: readonly Goblin[];
  /** Goblins spawned so far. */
  readonly spawned: number;
  /** Goblins in this wave. */
  readonly total: number;
  /** Time until the next spawn. */
  readonly spawnTimerMs: number;
  readonly gateHp: number;
  /** Id for the next goblin. */
  readonly nextId: number;
}

export interface Hero {
  /** Position on the raid lane. */
  readonly x: number;
  /** Time until the hero can attack again. 0 = ready. */
  readonly cooldownMs: number;
}

export type RaidOutcome = 'ongoing' | 'won' | 'lost';

export interface DigJob {
  readonly x: number;
  readonly y: number;
  /** The tile being dug (as it was when digging started). */
  readonly kind: TileKind;
  readonly progressMs: number;
  readonly totalMs: number;
}

export type ShopAction = 'sell' | 'buy-drill' | 'buy-bag' | 'refill';

export interface Input {
  /** Dig phase: walk or dig in this direction. */
  readonly dir?: Direction;
  /** Dig phase, at the surface only: shop action. */
  readonly action?: ShopAction;
  /** Raid phase: -1 = toward the gate, 1 = toward the spawn, 0 = stand still. */
  readonly heroMove?: -1 | 0 | 1;
}

export interface GameState {
  readonly seed: number;
  readonly world: World;
  readonly player: Point;
  readonly oil: number;
  readonly cargo: Cargo;
  readonly coins: number;
  readonly drillLevel: number;
  readonly bagLevel: number;
  readonly cycle: Cycle;
  readonly dig: DigJob | null;
  readonly raid: Raid | null;
  readonly hero: Hero;
  readonly status: 'playing' | 'gameover';
}

export type GameEvent =
  | { readonly type: 'moved' }
  | { readonly type: 'dig-started'; readonly x: number; readonly y: number }
  | { readonly type: 'dug'; readonly kind: TileKind }
  | { readonly type: 'collected'; readonly mineral: MineralId }
  | { readonly type: 'cargo-full'; readonly mineral: MineralId }
  | { readonly type: 'rescued' }
  | { readonly type: 'sold'; readonly earned: number }
  | { readonly type: 'bought'; readonly upgrade: UpgradeId }
  | { readonly type: 'refilled'; readonly amount: number }
  | { readonly type: 'purchase-failed'; readonly reason: PurchaseFailure }
  | { readonly type: 'raid-warning' }
  | { readonly type: 'late-return' }
  | { readonly type: 'raid-start'; readonly day: number }
  | { readonly type: 'goblin-killed' }
  | { readonly type: 'raid-won'; readonly day: number }
  | { readonly type: 'game-over' };

export interface StepResult {
  readonly state: GameState;
  readonly events: readonly GameEvent[];
}
