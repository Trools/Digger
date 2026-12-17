// T17: the HUD overlay. Reads the game state from the registry, shows depth, oil, cargo,
// coins and the raid timer, and the shop buttons at the surface. No game rules here:
// all text and shop options come from the pure helpers in src/ui/hud.ts.
import Phaser from 'phaser';
import type { GameState, ShopAction } from '../core/types';
import { bagFullMessage, formatHud, isShopOpen, shopView } from '../ui/hud';

const TEXT_COLOUR = '#ffffff';
const WARNING_COLOUR = '#ff4444';
const BAG_FULL_COLOUR = '#1b1410';
const BAG_FULL_BG = '#f2c14e';
const BUTTON_COLOUR = 0x2e7d32;
const BUTTON_DISABLED_COLOUR = 0x555555;
const BUTTON_TEXT_COLOUR = '#ffffff';
const BUTTON_DISABLED_ALPHA = 0.5;

interface ShopButton {
  readonly bg: Phaser.GameObjects.Rectangle;
  readonly label: Phaser.GameObjects.Text;
  readonly action: ShopAction;
  enabled: boolean;
}

export class HudScene extends Phaser.Scene {
  private depthText!: Phaser.GameObjects.Text;
  private oilText!: Phaser.GameObjects.Text;
  private cargoText!: Phaser.GameObjects.Text;
  private coinsText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private bagFullText!: Phaser.GameObjects.Text;
  private buttons: ShopButton[] = [];

  constructor() {
    super('hud');
  }

  create(): void {
    const { width, height } = this.scale;

    // HUD text, top-left, one line each.
    const style = { fontFamily: 'monospace', fontSize: '20px', color: TEXT_COLOUR };
    this.depthText = this.add.text(8, 8, '', style).setDepth(101);
    this.oilText = this.add.text(8, 32, '', style).setDepth(101);
    this.cargoText = this.add.text(8, 56, '', style).setDepth(101);
    this.coinsText = this.add.text(8, 80, '', style).setDepth(101);
    this.timerText = this.add
      .text(width - 8, 8, '', { ...style, align: 'right' })
      .setOrigin(1, 0)
      .setDepth(101);

    // Bag-full message: one centred line just below the HUD text.
    this.bagFullText = this.add
      .text(width / 2, 116, '', {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: BAG_FULL_COLOUR,
        backgroundColor: BAG_FULL_BG,
        padding: { x: 8, y: 4 },
        align: 'center',
      })
      .setOrigin(0.5, 0)
      .setDepth(101)
      .setVisible(false);

    // Shop buttons: a row of four along the bottom.
    const buttonW = Math.floor(width / 4) - 8;
    const buttonH = 56;
    const y = height - buttonH - 8;
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * (buttonW + 8);
      const bg = this.add
        .rectangle(x, y, buttonW, buttonH, BUTTON_COLOUR)
        .setOrigin(0, 0)
        .setDepth(101)
        .setInteractive({ useHandCursor: true });
      const label = this.add
        .text(x + buttonW / 2, y + buttonH / 2, '', {
          fontFamily: 'monospace',
          fontSize: '14px',
          color: BUTTON_TEXT_COLOUR,
          align: 'center',
          wordWrap: { width: buttonW - 8 },
        })
        .setOrigin(0.5)
        .setDepth(102);
      const action: ShopAction = (['sell', 'buy-drill', 'buy-bag', 'refill'] as const)[i]!;
      const button: ShopButton = { bg, label, action, enabled: false };
      bg.on('pointerdown', () => {
        // Only write the action when the button is currently enabled.
        if (button.enabled) {
          this.registry.set('pendingAction', action);
        }
      });
      this.buttons.push(button);
    }

    this.refresh();
  }

  override update(_time: number, _delta: number): void {
    this.refresh();
  }

  private refresh(): void {
    const state = this.registry.get('state') as GameState | undefined;
    if (state === undefined) return;

    const hud = formatHud(state);
    this.depthText.setText(hud.depth);
    this.oilText.setText(hud.oil);
    this.cargoText.setText(hud.cargo);
    this.coinsText.setText(hud.coins);
    this.timerText.setText(hud.timer).setColor(hud.warning ? WARNING_COLOUR : TEXT_COLOUR);

    const bagFull = bagFullMessage(state);
    if (bagFull === null) {
      this.bagFullText.setVisible(false);
    } else {
      this.bagFullText.setVisible(true).setText(bagFull);
    }

    // The buttons are only shown while the shop is open (at the surface, not digging).
    const open = isShopOpen(state);
    const options = shopView(state);
    for (let i = 0; i < this.buttons.length; i++) {
      const button = this.buttons[i]!;
      const option = options[i]!;
      button.bg.setVisible(open);
      button.label.setVisible(open);
      button.label.setText(
        option.cost === null ? option.label : `${option.label}\n${option.cost}c`,
      );
      button.enabled = option.enabled;
      button.bg
        .setFillStyle(option.enabled ? BUTTON_COLOUR : BUTTON_DISABLED_COLOUR)
        .setAlpha(option.enabled ? 1 : BUTTON_DISABLED_ALPHA);
    }
  }
}