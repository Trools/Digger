// T18: the raid screen. Draws the lane, the gate with its health bar, the goblins and the
// hero; collects left/right key and touch input and runs the game loop. No game rules here.
import Phaser from 'phaser';
import type { GameState, Input } from '../core/types';
import { step } from '../core/game';
import { keyToDirection } from '../ui/input';
import { gateBarFraction, laneToScreenX, touchToHeroMove } from '../ui/raidView';
import { clampDt, sceneForState } from '../ui/flow';

const LANE_COLOUR = 0x4a3b2a;
const GATE_COLOUR = 0x8d6e63;
const HERO_COLOUR = 0x4fc3f7;
const GOBLIN_COLOUR = 0x66bb6a;
const GATE_BAR_COLOUR = 0x7ee787;
const GATE_BAR_BG_COLOUR = 0x333333;
const TEXT_COLOUR = '#ffffff';

const LANE_Y = 0.6; // Lane centre as a fraction of the view height.
const GATE_W = 16;
const GATE_H = 64;
const HERO_SIZE = 20;
const GOBLIN_SIZE = 16;
const BAR_W = 120;
const BAR_H = 10;

export class RaidScene extends Phaser.Scene {
  private lane!: Phaser.GameObjects.Rectangle;
  private gate!: Phaser.GameObjects.Rectangle;
  private gateBarBg!: Phaser.GameObjects.Rectangle;
  private gateBar!: Phaser.GameObjects.Rectangle;
  private hero!: Phaser.GameObjects.Rectangle;
  private goblins: Phaser.GameObjects.Rectangle[] = [];
  private gameOverText!: Phaser.GameObjects.Text;
  private heldDirs: Array<'left' | 'right'> = [];
  private touchMove: -1 | 0 | 1 = 0;

  constructor() {
    super('raid');
  }

  create(): void {
    const { width, height } = this.scale;
    const laneY = Math.floor(height * LANE_Y);
    // Fields keep their values when the scene starts again for the next raid: reset them.
    this.goblins = [];
    this.heldDirs = [];
    this.touchMove = 0;

    // The road: a strip across the screen.
    this.lane = this.add
      .rectangle(0, laneY - 4, width, 8, LANE_COLOUR)
      .setOrigin(0, 0);

    // The gate at the left end of the lane, with its health bar above.
    this.gate = this.add
      .rectangle(laneToScreenX(0, width), laneY, GATE_W, GATE_H, GATE_COLOUR)
      .setOrigin(0.5, 1);
    const barX = Math.max(8, laneToScreenX(0, width) - BAR_W / 2);
    const barY = laneY - GATE_H - 16;
    this.gateBarBg = this.add.rectangle(barX, barY, BAR_W, BAR_H, GATE_BAR_BG_COLOUR).setOrigin(0, 0);
    this.gateBar = this.add.rectangle(barX, barY, BAR_W, BAR_H, GATE_BAR_COLOUR).setOrigin(0, 0);

    // The hero.
    this.hero = this.add.rectangle(0, laneY, HERO_SIZE, HERO_SIZE, HERO_COLOUR).setOrigin(0.5, 1);

    // Game over text, hidden until the raid is lost.
    this.gameOverText = this.add
      .text(width / 2, height / 2, 'GAME OVER', {
        fontFamily: 'monospace',
        fontSize: '48px',
        color: TEXT_COLOUR,
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.setupKeyboard();
    this.setupTouch(width);
  }

  private setupKeyboard(): void {
    const onKeyDown = (event: KeyboardEvent): void => {
      const dir = keyToDirection(event.key);
      if (dir === 'left' || dir === 'right') {
        if (!this.heldDirs.includes(dir)) {
          this.heldDirs.push(dir);
        }
      }
    };
    const onKeyUp = (event: KeyboardEvent): void => {
      const dir = keyToDirection(event.key);
      if (dir === 'left' || dir === 'right') {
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

  private setupTouch(viewW: number): void {
    const onPointerDown = (pointer: Phaser.Input.Pointer): void => {
      this.touchMove = touchToHeroMove(pointer.x, viewW);
    };
    const onPointerUp = (): void => {
      this.touchMove = 0;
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

    // Scene switch: raid won -> back to the mine; gate lost -> game over.
    const next = sceneForState(result.state);
    if (next !== 'raid') {
      this.scene.start(next);
    }
  }

  /** Held keys and touch zone -> hero movement. */
  private buildInput(): Input {
    let heroMove: -1 | 0 | 1 = 0;
    if (this.touchMove !== 0) {
      heroMove = this.touchMove;
    } else if (this.heldDirs.length > 0) {
      const dir = this.heldDirs[this.heldDirs.length - 1]!;
      heroMove = dir === 'left' ? -1 : 1;
    }
    return { heroMove };
  }

  private draw(state: GameState): void {
    const { width } = this.scale;
    const laneY = Math.floor(this.scale.height * LANE_Y);

    // Hero.
    this.hero.setPosition(laneToScreenX(state.hero.x, width), laneY);

    // Gate health bar.
    const raid = state.raid;
    if (raid !== null) {
      const fraction = gateBarFraction(raid.gateHp);
      this.gateBar.setDisplaySize(BAR_W * fraction, BAR_H);
    }

    // Goblins: one rectangle each, grown on demand; extras are hidden.
    const goblins = raid?.goblins ?? [];
    while (this.goblins.length < goblins.length) {
      this.goblins.push(
        this.add.rectangle(0, laneY, GOBLIN_SIZE, GOBLIN_SIZE, GOBLIN_COLOUR).setOrigin(0.5, 1),
      );
    }
    for (let i = 0; i < this.goblins.length; i++) {
      const rect = this.goblins[i]!;
      const goblin = goblins[i];
      if (goblin === undefined) {
        rect.setVisible(false);
      } else {
        rect.setPosition(laneToScreenX(goblin.x, width), laneY).setVisible(true);
      }
    }

    // Game over.
    this.gameOverText.setVisible(state.status === 'gameover');
  }
}