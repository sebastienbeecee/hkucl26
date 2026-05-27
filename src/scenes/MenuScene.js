import Phaser from 'phaser';
import { clearCameraFade } from '../utils/camera.js';
import { hasTexture } from '../config/assets.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Menu' });
  }

  create() {
    clearCameraFade(this);
    const { width, height } = this.cameras.main;

    if (hasTexture(this, 'field')) {
      const bg = this.add.image(width / 2, height / 2, 'field').setAlpha(0.45);
      bg.setDisplaySize(width, height);
    } else {
      this.add.rectangle(width / 2, height / 2, width, height, 0x1a5c2e);
    }
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a2818, 0.55);

    this.add
      .text(width / 2, height * 0.22, '⚽ TIR AU BUT', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.32, '60 secondes pour marquer\nun maximum de buts !', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
        color: '#b8e6c8',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.48, '★ Visez les bonus dorés\npour des points en plus', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        color: '#ffd700',
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    const playBtn = this.add
      .rectangle(width / 2, height * 0.65, 220, 56, 0xffd700)
      .setInteractive({ useHandCursor: true })
      .setStrokeStyle(3, 0xffaa00);

    this.add
      .text(width / 2, height * 0.65, 'JOUER', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#1a1a2e',
      })
      .setOrigin(0.5);

    playBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('Game');
      });
    });

    this.add
      .text(width / 2, height * 0.82, 'Glissez du bas vers le but\npour tirer', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '13px',
        color: '#88aa99',
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5);
  }
}
