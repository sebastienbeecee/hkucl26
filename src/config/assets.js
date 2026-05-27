/** Chemins et tailles — synchronisé avec public/assets/config.json */
export const ASSET_PATHS = {
  ball: '/assets/images/ball.png',
  keeper: '/assets/images/keeper.png',
  bonus: '/assets/images/bonus.png',
  field: '/assets/images/field.png',
};

export const DISPLAY = {
  ball: 34,
  keeper: 44,
  bonus: 42,
  field: 390,
};

/** Positions calibrées pour field.png (390×844) */
export const GOAL_LAYOUT = {
  centerX: 0.5,
  top: 0.055,
  width: 0.58,
  height: 0.088,
  keeperY: 0.118,
  ballStartY: 0.78,
};

export function preloadGameAssets(scene) {
  Object.entries(ASSET_PATHS).forEach(([key, path]) => {
    if (!scene.textures.exists(key)) {
      scene.load.image(key, path);
    }
  });
}

export function hasTexture(scene, key) {
  return scene.textures.exists(key);
}

export function fitSpriteDisplay(sprite, displayWidth) {
  const frame = sprite.frame;
  const ratio = frame.height / frame.width;
  sprite.setDisplaySize(displayWidth, displayWidth * ratio);
}
