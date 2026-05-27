import Phaser from 'phaser';
import { preloadGameAssets } from '../config/assets.js';
import { generateFallbackTextures, generateEffectTextures } from '../utils/generateTextures.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Boot' });
  }

  preload() {
    const { width, height } = this.scale;
    this.loadingText = this.add
      .text(width / 2, height / 2, 'Chargement…', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    preloadGameAssets(this);

    this.load.on('progress', (value) => {
      this.loadingText.setText(`Chargement… ${Math.round(value * 100)}%`);
    });
  }

  create() {
    generateFallbackTextures(this);
    generateEffectTextures(this);
    this.loadingText?.destroy();
    this.scene.start('Menu');
  }
}
