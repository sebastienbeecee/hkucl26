import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

function startGame() {
  const loading = document.getElementById('loading');
  if (loading) loading.style.display = 'none';

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 390,
    height: 844,
    backgroundColor: '#1a5c2e',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 0 },
        debug: false,
      },
    },
    input: {
      activePointers: 2,
    },
    scene: [BootScene, MenuScene, GameScene, GameOverScene],
  });
}

window.addEventListener('error', (e) => {
  const el = document.getElementById('loading');
  if (el) {
    el.textContent = 'Erreur: ' + (e.message || 'chargement impossible');
    el.style.color = '#ff6b6b';
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startGame);
} else {
  startGame();
}
