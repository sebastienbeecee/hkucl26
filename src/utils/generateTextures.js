import Phaser from 'phaser';

/** Textures de secours si les PNG ne chargent pas */
export function generateFallbackTextures(scene) {
  const keys = ['ball', 'keeper', 'bonus'];
  keys.forEach((key) => {
    if (scene.textures.exists(key)) return;
    drawFallback(scene, key);
  });
}

function drawFallback(scene, key) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  if (key === 'ball') {
    g.fillStyle(0xffffff, 1);
    g.fillCircle(16, 16, 15);
    g.generateTexture('ball', 32, 32);
  } else if (key === 'keeper') {
    g.fillStyle(0xffd700, 1);
    g.fillRoundedRect(4, 8, 40, 36, 6);
    g.generateTexture('keeper', 48, 52);
  } else if (key === 'bonus') {
    g.fillStyle(0xffd700, 1);
    g.fillCircle(20, 20, 18);
    g.generateTexture('bonus', 40, 40);
  }

  g.destroy();
}

/** Textures pour particules et lueurs */
export function generateEffectTextures(scene) {
  if (!scene.textures.exists('particle')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture('particle', 8, 8);
    g.destroy();
  }

  if (!scene.textures.exists('glow-soft')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const size = 128;
    for (let i = 8; i >= 0; i--) {
      const t = i / 8;
      g.fillStyle(0xffffff, 0.12 * t);
      g.fillCircle(size / 2, size / 2, (size / 2) * t);
    }
    g.generateTexture('glow-soft', size, size);
    g.destroy();
  }

  if (!scene.textures.exists('goal-flare')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = 256;
    const h = 32;
    for (let row = 0; row < h; row++) {
      const dy = Math.abs(row - h / 2) / (h / 2);
      const a = (1 - dy) * 0.35;
      g.fillStyle(0xffffff, a);
      g.fillRect(0, row, w, 1);
    }
    g.generateTexture('goal-flare', w, h);
    g.destroy();
  }

  if (!scene.textures.exists('spark')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillCircle(3, 3, 3);
    g.generateTexture('spark', 6, 6);
    g.destroy();
  }
}
