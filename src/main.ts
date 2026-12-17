// Phaser entry point. T16: the game starts in MineScene. T19 will wire up scene switching.
import Phaser from 'phaser';
import { MineScene } from './scenes/MineScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1b1410',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 540,
    height: 960,
  },
  scene: [MineScene],
});