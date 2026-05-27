import Phaser from 'phaser';

/**
 * Effets lumineux autour du but (lueur, spots, célébration au but).
 */
export default class GoalEffects {
  constructor(scene, bounds) {
    this.scene = scene;
    this.bounds = bounds;
    this.container = scene.add.container(bounds.cx, bounds.cy).setDepth(4);

    this.buildLayers();
    this.startIdleAnimation();
  }

  buildLayers() {
    const { w, h } = this.bounds;

    // Halo large derrière le but
    this.outerGlow = this.scene.add.image(0, 0, 'glow-soft');
    this.outerGlow.setDisplaySize(w * 1.35, h * 2.2);
    this.outerGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.outerGlow.setAlpha(0.22);
    this.outerGlow.setTint(0x66ffaa);

    // Lueur intérieure (filet)
    this.innerGlow = this.scene.add.image(0, 0, 'glow-soft');
    this.innerGlow.setDisplaySize(w * 0.95, h * 1.1);
    this.innerGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.innerGlow.setAlpha(0.35);
    this.innerGlow.setTint(0xaaffcc);

    // Barre lumineuse sous la barre transversale
    this.crossbarGlow = this.scene.add.image(0, -h * 0.42, 'goal-flare');
    this.crossbarGlow.setDisplaySize(w * 1.1, 28);
    this.crossbarGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.crossbarGlow.setAlpha(0.55);
    this.crossbarGlow.setTint(0xffffff);

    // Spots aux poteaux
    this.postLeft = this.scene.add.image(-w * 0.48, h * 0.05, 'glow-soft');
    this.postRight = this.scene.add.image(w * 0.48, h * 0.05, 'glow-soft');
    [this.postLeft, this.postRight].forEach((spot) => {
      spot.setDisplaySize(36, 36);
      spot.setBlendMode(Phaser.BlendModes.ADD);
      spot.setAlpha(0.5);
      spot.setTint(0xffee88);
    });

    // Contour néon
    this.rimGraphics = this.scene.add.graphics();
    this.drawRim(0.45);

    this.container.add([
      this.outerGlow,
      this.innerGlow,
      this.crossbarGlow,
      this.postLeft,
      this.postRight,
      this.rimGraphics,
    ]);

    // Particules lumière ambiante (filet)
    this.ambientEmitter = this.scene.add.particles(0, 0, 'spark', {
      x: { min: -w * 0.4, max: w * 0.4 },
      y: { min: -h * 0.35, max: h * 0.35 },
      speed: { min: 4, max: 18 },
      angle: { min: 260, max: 280 },
      scale: { start: 0.35, end: 0 },
      alpha: { start: 0.7, end: 0 },
      lifespan: { min: 400, max: 900 },
      frequency: 180,
      quantity: 1,
      tint: [0xffffff, 0xaaffcc, 0xffdd66],
      blendMode: 'ADD',
    });
    this.ambientEmitter.setDepth(5);
  }

  drawRim(alpha) {
    const { w, h } = this.bounds;
    const g = this.rimGraphics;
    g.clear();

    const left = -w / 2;
    const top = -h / 2;
    const right = w / 2;
    const bottom = h / 2;

    g.lineStyle(6, 0x44ffaa, alpha * 0.25);
    g.strokeRect(left, top, w, h);
    g.lineStyle(3, 0xffffff, alpha);
    g.strokeRect(left, top, w, h);
    g.lineStyle(8, 0x88ffcc, alpha * 0.15);
    g.strokeRect(left - 2, top - 2, w + 4, h + 4);
  }

  startIdleAnimation() {
    const { scene } = this;

    scene.tweens.add({
      targets: this.outerGlow,
      alpha: { from: 0.15, to: 0.32 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    scene.tweens.add({
      targets: this.innerGlow,
      alpha: { from: 0.25, to: 0.5 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    scene.tweens.add({
      targets: this.crossbarGlow,
      alpha: { from: 0.35, to: 0.75 },
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Cubic.easeInOut',
    });

    scene.tweens.add({
      targets: [this.postLeft, this.postRight],
      alpha: { from: 0.35, to: 0.85 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      stagger: 400,
    });

    this.rimPulse = scene.tweens.addCounter({
      from: 0.35,
      to: 0.85,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        this.drawRim(tween.getValue());
      },
    });
  }

  celebrate() {
    const { scene, bounds } = this;

    scene.tweens.add({
      targets: [this.outerGlow, this.innerGlow],
      scaleX: '*=1.25',
      scaleY: '*=1.25',
      alpha: 1,
      duration: 120,
      yoyo: true,
      ease: 'Power2',
    });

    scene.tweens.add({
      targets: this.crossbarGlow,
      alpha: 1,
      duration: 80,
      yoyo: true,
      repeat: 2,
    });

    const burst = scene.add.particles(bounds.cx, bounds.cy, 'spark', {
      speed: { min: 120, max: 320 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 550,
      quantity: 28,
      tint: [0x4eff91, 0xffffff, 0xffd700, 0x66ffcc],
      blendMode: 'ADD',
      emitting: false,
    });
    burst.setDepth(20);
    burst.explode(28);
    scene.time.delayedCall(700, () => burst.destroy());

    const ring = scene.add.image(bounds.cx, bounds.cy, 'glow-soft');
    ring.setDisplaySize(bounds.w * 0.5, bounds.h * 0.5);
    ring.setBlendMode(Phaser.BlendModes.ADD);
    ring.setTint(0x4eff91);
    ring.setAlpha(0.9);
    ring.setDepth(19);
    scene.tweens.add({
      targets: ring,
      displayWidth: bounds.w * 2,
      displayHeight: bounds.h * 2.5,
      alpha: 0,
      duration: 450,
      ease: 'Power2',
      onComplete: () => ring.destroy(),
    });
  }

  destroy() {
    if (this.rimPulse) this.rimPulse.stop();
    if (this.ambientEmitter) this.ambientEmitter.destroy();
    if (this.container) this.container.destroy();
  }
}
