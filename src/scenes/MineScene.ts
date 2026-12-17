// T16: the mine screen. Draws the world, the player and the dig progress,
// collects keyboard/touch input and runs the game loop. No game rules here.
import Phaser from 'phaser';
import type { Direction, GameState, Input, ShopAction, TileKind } from '../core/types';
import { newGame, step } from '../core/game';
import { getTile } from '../core/grid';
import { keyToAction, keyToDirection, touchToDirection } from '../ui/input';
import { cameraScrollY } from '../ui/camera';
import { clampDt, sceneForState } from '../ui/flow';

/** Largest tile size in pixels; shrunk in create() so the whole world width fits the view. */
const MAX_TILE = 24;

/** Colours for each tile kind. Minerals are clearly distinct from dirt/stone and from each other. */
const TILE_COLOURS: Readonly<Record<TileKind, number>> = {
  air: 0x1b1410,
  dirt: 0x8a5a2b,
  stone: 0x6e6e6e,
  bedrock: 0x2a2a2a,
  copper: 0xd97b29,
  silver: 0xd7dce6,
  gold: 0xf2c14e,
};

const PLAYER_COLOUR = 0x4fc3f7;
const DIG_OVERLAY_COLOUR = 0xffffff;
const DIG_BAR_COLOUR = 0x7ee787;
const DIG_BAR_BG_COLOUR = 0x333333;

export class MineScene extends Phaser.Scene {
  private tiles: Phaser.GameObjects.Rectangle[] = [];
  private player!: Phaser.GameObjects.Rectangle;
  private digOverlay!: Phaser.GameObjects.Rectangle;
  private digBarBg!: Phaser.GameObjects.Rectangle;
  private digBar!: Phaser.GameObjects.Rectangle;
  private heldDirs: Direction[] = [];
  private touchDir: Direction | null = null;
  /** Tile size in pixels and left margin that centres the world horizontally. */
  private tile = MAX_TILE;
  private offsetX = 0;

  constructor() {
    super('mine');
  }

  create(): void {
    const { width, height } = this.scale;
    // Coming back from a won raid: keep the running game; only start a new one the first time.
    const existing = this.registry.get('state') as GameState | undefined;
    const state = existing ?? newGame(1);
    this.registry.set('state', state);
    this.heldDirs = [];
    this.touchDir = null;
    this.tile = Math.min(MAX_TILE, Math.floor(width / state.world.width));
    this.offsetX = Math.floor((width - this.tile * state.world.width) / 2);
    const TILE = this.tile;

    // One rectangle per tile, positioned by the camera each frame.
    this.tiles = [];
    for (let y = 0; y < state.world.height; y++) {
      for (let x = 0; x < state.world.width; x++) {
        const rect = this.add
          .rectangle(0, 0, TILE, TILE, TILE_COLOURS[getTile(state.world, x, y)])
          .setOrigin(0, 0)
          .setVisible(false);
        this.tiles.push(rect);
      }
    }

    this.player = this.add.rectangle(0, 0, TILE - 4, TILE - 4, PLAYER_COLOUR).setOrigin(0, 0);
    this.digOverlay = this.add.rectangle(0, 0, TILE, TILE, DIG_OVERLAY_COLOUR, 0.35).setOrigin(0, 0).setVisible(false);
    this.digBarBg = this.add.rectangle(0, 0, TILE - 4, 4, DIG_BAR_BG_COLOUR).setOrigin(0, 0).setVisible(false);
    this.digBar = this.add.rectangle(0, 0, TILE - 4, 4, DIG_BAR_COLOUR).setOrigin(0, 0).setVisible(false);

    this.setupKeyboard();
    this.setupTouch(width, height);

    // The HUD runs on top and only reads the state. It keeps running during the raid.
    if (!this.scene.isActive('hud')) {
      this.scene.launch('hud');
    }
  }

  private setupKeyboard(): void {
    const onKeyDown = (event: KeyboardEvent): void => {
      const dir = keyToDirection(event.key);
      if (dir !== null) {
        if (!this.heldDirs.includes(dir)) {
          this.heldDirs.push(dir);
        }
        return;
      }
      const action = keyToAction(event.key);
      if (action !== null) {
        this.registry.set('pendingAction', action);
      }
    };
    const onKeyUp = (event: KeyboardEvent): void => {
      const dir = keyToDirection(event.key);
      if (dir !== null) {
        this.heldDirs = this.heldDirs.filter((d) => d !== dir);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    this.events.once('shutdown', () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    });
  }

  private setupTouch(viewW: number, viewH: number): void {
    const onPointerDown = (pointer: Phaser.Input.Pointer): void => {
      this.touchDir = touchToDirection(pointer.x, pointer.y, viewW, viewH);
    };
    const onPointerUp = (): void => {
      this.touchDir = null;
    };
    this.input.on('pointerdown', onPointerDown);
    this.input.on('pointerup', onPointerUp);
    this.input.on('pointerout', onPointerUp);
    this.events.once('shutdown', () => {
      this.input.off('pointerdown', onPointerDown);
      this.input.off('pointerup', onPointerUp);
      this.input.off('pointerout', onPointerUp);
    });
  }

  override update(_time: number, delta: number): void {
    const state = this.registry.get('state') as GameState;
    const input = this.buildInput();
    const dtMs = clampDt(delta);
    const result = step(state, input, dtMs);
    this.registry.set('state', result.state);
    this.draw(result.state);

    // Scene switch: raid started or game over -> hand the game loop over.
    const next = sceneForState(result.state);
    if (next !== 'mine') {
      this.scene.start(next);
    }
  }

  /** Held keys and touch zone -> one direction; plus any one-off shop action from the registry. */
  private buildInput(): Input {
    const dir = this.touchDir ?? (this.heldDirs.length > 0 ? this.heldDirs[this.heldDirs.length - 1] : undefined);
    const pending = this.registry.get('pendingAction') as ShopAction | undefined;
    if (pending !== undefined) {
      this.registry.set('pendingAction', undefined);
    }
    return {
      ...(dir !== undefined ? { dir } : {}),
      ...(pending !== undefined ? { action: pending } : {}),
    };
  }

  private draw(state: GameState): void {
    const { height } = this.scale;
    const TILE = this.tile;
    const left = this.offsetX;
    const scrollY = cameraScrollY(state.player.y, TILE, height, state.world.height);

    // Visible rows only.
    const firstRow = Math.max(0, Math.floor(scrollY / TILE));
    const lastRow = Math.min(state.world.height - 1, Math.ceil((scrollY + height) / TILE));
    for (let y = firstRow; y <= lastRow; y++) {
      for (let x = 0; x < state.world.width; x++) {
        const rect = this.tiles[y * state.world.width + x];
        if (rect === undefined) continue;
        rect.setPosition(left + x * TILE, y * TILE - scrollY);
        rect.setVisible(true);
        rect.setFillStyle(TILE_COLOURS[getTile(state.world, x, y)]);
      }
    }

    // Player.
    this.player.setPosition(left + state.player.x * TILE + 2, state.player.y * TILE - scrollY + 2);

    // Dig progress.
    const dig = state.dig;
    if (dig !== null) {
      const tileX = left + dig.x * TILE;
      const tileY = dig.y * TILE - scrollY;
      const fraction = dig.totalMs > 0 ? Math.min(1, dig.progressMs / dig.totalMs) : 1;
      this.digOverlay.setPosition(tileX, tileY).setVisible(true);
      this.digBarBg.setPosition(tileX + 2, tileY + TILE - 6).setVisible(true);
      this.digBar.setPosition(tileX + 2, tileY + TILE - 6).setDisplaySize((TILE - 4) * fraction, 4).setVisible(true);
    } else {
      this.digOverlay.setVisible(false);
      this.digBarBg.setVisible(false);
      this.digBar.setVisible(false);
    }
  }
}