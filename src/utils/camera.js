/** Réinitialise le fondu caméra (évite l'écran noir bloqué). */
export function clearCameraFade(scene) {
  const camera = scene.cameras.main;
  camera.resetFX();
  if (camera.fadeEffect) {
    camera.fadeEffect.alpha = 0;
    camera.fadeEffect.isRunning = false;
    camera.fadeEffect.isComplete = true;
  }
}
