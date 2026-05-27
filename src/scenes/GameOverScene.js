import Phaser from 'phaser';
import { clearCameraFade } from '../utils/camera.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOver' });
  }

  init(data) {
    this.finalScore = data.score ?? 0;
    this.goals = data.goals ?? 0;
    this.bonuses = data.bonuses ?? 0;
  }

  create() {
    clearCameraFade(this);
    const { width, height } = this.cameras.main;

    this.add.rectangle(width / 2, height / 2, width, height, 0x0d2818, 0.92);

    this.add
      .text(width / 2, height * 0.2, 'Temps écoulé !', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.38, `${this.finalScore}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '64px',
        fontStyle: 'bold',
        color: '#ffd700',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.38 + 50, 'points', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '18px',
        color: '#b8e6c8',
      })
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        height * 0.52,
        `Buts : ${this.goals}  ·  Bonus : ${this.bonuses}`,
        {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '16px',
          color: '#88aa99',
        }
      )
      .setOrigin(0.5);

    const replayBtn = this.add
      .rectangle(width / 2, height * 0.68, 220, 56, 0xffd700)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(width / 2, height * 0.68, 'REJOUER', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#1a1a2e',
      })
      .setOrigin(0.5);

    replayBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(250, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('Game');
      });
    });

    const menuBtn = this.add
      .text(width / 2, height * 0.8, 'Menu', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
        color: '#88aa99',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    menuBtn.on('pointerdown', () => {
      this.scene.start('Menu');
    });
  }
}
