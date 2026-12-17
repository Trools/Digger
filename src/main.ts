// Phaser entry point. T16: the game starts in MineScene. T17: HudScene runs on top.
// T18: RaidScene takes over during the raid phase. T19: GameOverScene on game over;
// scene switching goes through sceneForState in src/ui/flow.ts.
import Phaser from 'phaser';
import { MineScene } from './scenes/MineScene';
import { HudScene } from './scenes/HudScene';
import { RaidScene } from './scenes/RaidScene';
import { GameOverScene } from './scenes/GameOverScene';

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
  scene: [MineScene, HudScene, RaidScene, GameOverScene],
});