// Placeholder scene shown until T19 wires up the real game. Owner: Opus.
import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2 - 20, 'DIGGER', { fontFamily: 'monospace', fontSize: '48px', color: '#f2c14e' })
      .setOrigin(0.5);
    this.add
      .text(width / 2, height / 2 + 30, 'The hold is being built…', { fontFamily: 'monospace', fontSize: '18px', color: '#cccccc' })
      .setOrigin(0.5);
  }
}
