// T19: the game-over screen. Shows the day reached and a 'Play again' button that
// starts a fresh game with a new seed. No game rules here.
import Phaser from 'phaser';
import type { GameState } from '../core/types';
import { newGame } from '../core/game';

const TEXT_COLOUR = '#ffffff';
const BUTTON_COLOUR = 0x2e7d32;
const BUTTON_TEXT_COLOUR = '#ffffff';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('gameover');
  }

  create(): void {
    const { width, height } = this.scale;
    const state = this.registry.get('state') as GameState | undefined;
    const day = state?.cycle.day ?? 1;

    this.add
      .text(width / 2, height / 2 - 80, 'GAME OVER', {
        fontFamily: 'monospace',
        fontSize: '48px',
        color: TEXT_COLOUR,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 - 16, `You survived to day ${day}`, {
        fontFamily: 'monospace',
        fontSize: '24px',
        color: TEXT_COLOUR,
      })
      .setOrigin(0.5);

    // 'Play again': a fresh game with a new seed, back to the mine.
    const buttonW = 220;
    const buttonH = 64;
    const x = width / 2 - buttonW / 2;
    const y = height / 2 + 48;
    this.add
      .rectangle(x, y, buttonW, buttonH, BUTTON_COLOUR)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.registry.set('pendingAction', undefined);
        this.registry.set('state', newGame(Date.now()));
        this.scene.start('mine');
      });
    this.add
      .text(width / 2, y + buttonH / 2, 'Play again', {
        fontFamily: 'monospace',
        fontSize: '24px',
        color: BUTTON_TEXT_COLOUR,
      })
      .setOrigin(0.5);
  }
}