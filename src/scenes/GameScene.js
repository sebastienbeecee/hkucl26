import Phaser from 'phaser';
import { clearCameraFade } from '../utils/camera.js';
import { DISPLAY, GOAL_LAYOUT, fitSpriteDisplay, hasTexture } from '../config/assets.js';
import GoalEffects from '../effects/GoalEffects.js';

const GAME_DURATION = 60;
const GOAL_POINTS = 100;
const BONUS_POINTS = 75;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Game' });
  }

  create() {
    clearCameraFade(this);
    const { width, height } = this.cameras.main;

    this.score = 0;
    this.goals = 0;
    this.bonusesHit = 0;
    this.timeLeft = GAME_DURATION;
    this.canShoot = true;
    this.shotResolved = false;
    this.currentShotBonus = false;

    this.setupGoalLayout(width, height);
    this.createField(width, height);
    this.createGoalEffects();
    this.createKeeper();
    this.createBall();
    this.createUI(width, height);
    this.createBonusSystem();
    this.setupInput();
    this.createGoalZone();
    this.setupCollisions();

    this.keeperDirection = 1;
    this.keeperSpeed = 180;
    this.nextKeeperTurn = 0;

    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true,
    });
  }

  setupGoalLayout(width, height) {
    const L = GOAL_LAYOUT;
    this.goalCenterX = width * L.centerX;
    this.goalWidth = width * L.width;
    this.goalHeight = height * L.height;
    this.goalTop = height * L.top;
    this.goalBottom = this.goalTop + this.goalHeight;
    this.goalLeft = this.goalCenterX - this.goalWidth / 2;
    this.goalRight = this.goalCenterX + this.goalWidth / 2;
    this.goalY = this.goalTop + this.goalHeight / 2;
    this.keeperY = height * L.keeperY;
    this.ballRadius = DISPLAY.ball / 2;
  }

  createField(width, height) {
    if (hasTexture(this, 'field')) {
      this.fieldSprite = this.add
        .image(width / 2, height / 2, 'field')
        .setDepth(0);
      fitSpriteDisplay(this.fieldSprite, width);
    } else {
      const g = this.add.graphics().setDepth(0);
      g.fillStyle(0x2d8a4e, 1);
      g.fillRect(0, 0, width, height);
      this.fieldGraphics = g;
    }

    // Voile sombre léger en bas pour lisibilité du ballon
    const vignette = this.add.graphics().setDepth(1);
    vignette.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, 0.12, 0.22);
    vignette.fillRect(0, height * 0.55, width, height * 0.45);
  }

  createGoalEffects() {
    this.goalEffects = new GoalEffects(this, {
      cx: this.goalCenterX,
      cy: this.goalY,
      w: this.goalWidth,
      h: this.goalHeight,
    });
  }

  createKeeper() {
    this.keeper = this.physics.add.sprite(
      this.goalCenterX,
      this.keeperY,
      'keeper'
    );
    fitSpriteDisplay(this.keeper, DISPLAY.keeper);
    const bw = this.keeper.displayWidth * 0.72;
    const bh = this.keeper.displayHeight * 0.82;
    this.keeper.body.setSize(bw, bh);
    this.keeper.body.setOffset(
      (this.keeper.width - bw) / 2,
      (this.keeper.height - bh) / 2
    );
    this.keeper.setImmovable(true);
    this.keeper.setDepth(7);

    this.keeperGlow = this.add.image(this.keeper.x, this.keeper.y, 'glow-soft');
    this.keeperGlow.setDisplaySize(58, 58);
    this.keeperGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.keeperGlow.setTint(0xffdd44);
    this.keeperGlow.setAlpha(0.2);
    this.keeperGlow.setDepth(6);
  }

  createGoalZone() {
    const zoneH = this.goalHeight * 0.82;
    this.goalZone = this.add.zone(
      this.goalCenterX,
      this.goalTop + zoneH / 2,
      this.goalWidth - this.ballRadius * 2,
      zoneH
    );
    this.physics.add.existing(this.goalZone, true);
  }

  createBall() {
    this.ballStartX = this.goalCenterX;
    this.ballStartY = this.cameras.main.height * GOAL_LAYOUT.ballStartY;

    this.ball = this.physics.add.sprite(
      this.ballStartX,
      this.ballStartY,
      'ball'
    );
    fitSpriteDisplay(this.ball, DISPLAY.ball);
    this.ball.setCircle(this.ballRadius * 0.88);
    this.ball.setBounce(0.4);
    this.ball.setCollideWorldBounds(true);
    this.ball.body.setGravityY(0);
    this.ball.setDepth(10);
    this.ball.setDamping(true);
    this.ball.setDrag(0.98);

    this.ballGlow = this.add.image(this.ball.x, this.ball.y, 'glow-soft');
    this.ballGlow.setDisplaySize(48, 48);
    this.ballGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.ballGlow.setTint(0xffffff);
    this.ballGlow.setAlpha(0.15);
    this.ballGlow.setDepth(9);

    this.physics.world.setBounds(
      0,
      0,
      this.cameras.main.width,
      this.cameras.main.height
    );
  }

  createUI(width, height) {
    this.scoreText = this.add
      .text(16, 16, '0', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setDepth(100);

    this.add
      .text(16, 48, 'pts', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '12px',
        color: '#b8e6c8',
      })
      .setDepth(100);

    this.timerText = this.add
      .text(width - 16, 16, '60', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffd700',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(1, 0)
      .setDepth(100);

    this.add
      .text(width - 16, 48, 'sec', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '12px',
        color: '#b8e6c8',
      })
      .setOrigin(1, 0)
      .setDepth(100);

    this.feedbackText = this.add
      .text(width / 2, height * 0.45, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(100)
      .setAlpha(0);

    this.aimGraphics = this.add.graphics().setDepth(11);

    this.hintText = this.add
      .text(width / 2, height * 0.88, 'Glissez vers le but pour tirer', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '13px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setAlpha(0.6)
      .setDepth(100);
  }

  createBonusSystem() {
    this.activeBonus = null;
    this.bonusGroup = this.physics.add.group();
    this.scheduleNextBonus();
  }

  scheduleNextBonus() {
    const delay = Phaser.Math.Between(2500, 5000);
    this.bonusSpawnTimer = this.time.delayedCall(delay, () => {
      if (this.timeLeft > 0) this.spawnBonus();
    });
  }

  spawnBonus() {
    if (this.activeBonus) this.removeBonus();

    const margin = 24;
    const x = Phaser.Math.Between(
      this.goalLeft + margin,
      this.goalRight - margin
    );
    const y = Phaser.Math.Between(
      this.goalTop + 18,
      this.goalBottom - 20
    );

    const bonus = this.physics.add.sprite(x, y, 'bonus');
    fitSpriteDisplay(bonus, DISPLAY.bonus);
    bonus.setCircle(DISPLAY.bonus * 0.38);
    bonus.body.setAllowGravity(false);
    bonus.setImmovable(true);
    bonus.setDepth(8);
    bonus.bonusActive = true;

    bonus.glow = this.add.image(x, y, 'glow-soft');
    bonus.glow.setDisplaySize(56, 56);
    bonus.glow.setBlendMode(Phaser.BlendModes.ADD);
    bonus.glow.setTint(0xffd700);
    bonus.glow.setAlpha(0.45);
    bonus.glow.setDepth(7);

    this.tweens.add({
      targets: [bonus, bonus.glow],
      scale: { from: 0.4, to: 1 },
      duration: 220,
      ease: 'Back.easeOut',
    });

    this.tweens.add({
      targets: bonus.glow,
      alpha: { from: 0.3, to: 0.7 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    this.activeBonus = bonus;
    this.bonusGroup.add(bonus);

    this.bonusLifetimeTimer = this.time.delayedCall(2800, () => {
      if (this.activeBonus === bonus) {
        this.removeBonus();
        this.scheduleNextBonus();
      }
    });
  }

  removeBonus() {
    if (!this.activeBonus) return;
    const bonus = this.activeBonus;
    this.tweens.killTweensOf(bonus);
    if (bonus.glow) {
      this.tweens.killTweensOf(bonus.glow);
      bonus.glow.destroy();
    }
    bonus.destroy();
    this.activeBonus = null;
  }

  setupInput() {
    this.isAiming = false;
    this.aimStart = new Phaser.Math.Vector2();

    this.input.on('pointerdown', (pointer) => {
      if (!this.canShoot || this.timeLeft <= 0) return;
      const dist = Phaser.Math.Distance.Between(
        pointer.x,
        pointer.y,
        this.ball.x,
        this.ball.y
      );
      if (dist < 90) {
        this.isAiming = true;
        this.aimStart.set(pointer.x, pointer.y);
        this.hintText.setAlpha(0);
      }
    });

    this.input.on('pointermove', (pointer) => {
      if (!this.isAiming) return;
      this.drawAimLine(pointer.x, pointer.y);
    });

    this.input.on('pointerup', (pointer) => {
      if (!this.isAiming) return;
      this.isAiming = false;
      this.aimGraphics.clear();
      this.shootBall(pointer.x, pointer.y);
    });
  }

  drawAimLine(endX, endY) {
    this.aimGraphics.clear();
    const dx = this.aimStart.x - endX;
    const dy = this.aimStart.y - endY;
    const power = Math.min(Math.sqrt(dx * dx + dy * dy) * 4.5, 900);
    if (power < 40) return;

    const angle = Math.atan2(dy, dx);
    const lineLen = Math.min(power * 0.15, 80);
    const ex = this.ball.x + Math.cos(angle) * lineLen;
    const ey = this.ball.y + Math.sin(angle) * lineLen;
    const alpha = Phaser.Math.Clamp(power / 600, 0.3, 1);

    this.aimGraphics.lineStyle(6, 0xffd700, alpha * 0.35);
    this.aimGraphics.lineBetween(this.ball.x, this.ball.y, ex, ey);
    this.aimGraphics.lineStyle(3, 0xffffff, alpha);
    this.aimGraphics.lineBetween(this.ball.x, this.ball.y, ex, ey);
    this.aimGraphics.fillStyle(0xffd700, alpha);
    this.aimGraphics.fillCircle(ex, ey, 7);
  }

  shootBall(endX, endY) {
    const dx = this.aimStart.x - endX;
    const dy = this.aimStart.y - endY;
    const power = Math.min(Math.sqrt(dx * dx + dy * dy) * 4.5, 900);

    if (power < 80) {
      this.hintText.setAlpha(0.6);
      return;
    }

    this.canShoot = false;
    this.shotResolved = false;
    this.currentShotBonus = false;

    const angle = Math.atan2(dy, dx);
    this.ball.body.setGravityY(420);
    this.ball.setVelocity(
      Math.cos(angle) * power,
      Math.sin(angle) * power
    );
    this.ball.setAngularVelocity(power * 0.05);

    this.time.delayedCall(3500, () => {
      if (!this.shotResolved) this.resolveShot('miss');
    });
  }

  setupCollisions() {
    this.physics.add.overlap(
      this.ball,
      this.goalZone,
      () => this.registerGoal(),
      () => !this.shotResolved && this.ball.body.velocity.length() > 30,
      this
    );

    this.physics.add.overlap(
      this.ball,
      this.keeper,
      () => this.onKeeperSave(),
      () => !this.shotResolved && this.ball.body.velocity.length() > 80,
      this
    );

    this.physics.add.overlap(
      this.ball,
      this.bonusGroup,
      (_ball, bonus) => this.onBonusHit(bonus),
      (_ball, bonus) => bonus.bonusActive,
      this
    );
  }

  onBonusHit(bonus) {
    if (!bonus.bonusActive || this.currentShotBonus) return;
    this.currentShotBonus = true;
    this.bonusesHit++;
    this.addScore(BONUS_POINTS);
    this.showFeedback(`+${BONUS_POINTS} BONUS !`, '#ffd700');
    this.spawnParticles(bonus.x, bonus.y, 0xffd700);
    bonus.bonusActive = false;
    this.tweens.add({
      targets: bonus,
      alpha: 0,
      scale: 1.6,
      duration: 200,
      onComplete: () => {
        if (this.activeBonus === bonus) {
          this.removeBonus();
          this.scheduleNextBonus();
        }
      },
    });
  }

  onKeeperSave() {
    if (this.shotResolved || !this.ball.body.velocity.length()) return;
    if (this.ball.body.velocity.length() < 100) return;

    this.ball.setVelocity(
      this.ball.body.velocity.x * -0.6,
      this.ball.body.velocity.y * -0.3
    );
    this.showFeedback('ARRÊT !', '#ff6b6b');
    this.cameras.main.shake(80, 0.008);
    this.spawnParticles(this.ball.x, this.ball.y, 0xff6b6b);

    this.time.delayedCall(800, () => {
      if (!this.shotResolved) this.resolveShot('save');
    });
  }

  update(time, delta) {
    if (this.timeLeft <= 0) return;

    this.updateKeeper(time, delta);

    if (this.ballGlow) {
      this.ballGlow.setPosition(this.ball.x, this.ball.y);
    }
    if (this.keeperGlow) {
      this.keeperGlow.setPosition(this.keeper.x, this.keeper.y);
    }
    if (this.activeBonus?.glow) {
      this.activeBonus.glow.setPosition(
        this.activeBonus.x,
        this.activeBonus.y
      );
    }

    this.checkBallOut();
  }

  updateKeeper(time, delta) {
    const dt = delta / 1000;
    const pad = 24;
    const minX = this.goalLeft + pad;
    const maxX = this.goalRight - pad;

    if (time > this.nextKeeperTurn) {
      this.keeperDirection *= Phaser.Math.RND.pick([1, -1, 1]);
      this.nextKeeperTurn = time + Phaser.Math.Between(600, 1400);
      this.keeperSpeed = Phaser.Math.Between(160, 280);
    }

    let newX = this.keeper.x + this.keeperDirection * this.keeperSpeed * dt;
    if (newX <= minX) {
      newX = minX;
      this.keeperDirection = 1;
    } else if (newX >= maxX) {
      newX = maxX;
      this.keeperDirection = -1;
    }
    this.keeper.setX(newX);

    const sway = Math.sin(time * 0.008) * 3;
    this.keeper.setY(this.keeperY + sway);
  }

  registerGoal() {
    if (this.shotResolved) return;
    this.shotResolved = true;
    this.goals++;
    this.addScore(GOAL_POINTS);
    this.showFeedback('BUT ! +' + GOAL_POINTS, '#4eff91');
    this.cameras.main.shake(120, 0.012);
    this.spawnParticles(this.goalCenterX, this.goalY, 0x4eff91);
    this.flashGoal();
    if (this.goalEffects) this.goalEffects.celebrate();

    this.time.delayedCall(600, () => this.resetBall());
  }

  checkBallOut() {
    if (this.shotResolved) return;
    const { width, height } = this.cameras.main;
    const v = this.ball.body.velocity.length();
    if (v < 30 && this.ball.y < height * 0.5) {
      this.time.delayedCall(300, () => {
        if (!this.shotResolved && this.ball.body.velocity.length() < 40) {
          this.resolveShot('miss');
        }
      });
    }
    if (
      this.ball.y > height + 20 ||
      this.ball.x < -20 ||
      this.ball.x > width + 20
    ) {
      this.resolveShot('miss');
    }
  }

  resolveShot(type) {
    if (this.shotResolved) return;
    if (type === 'miss') this.showFeedback('Raté…', '#aaaaaa');
    this.shotResolved = true;
    this.time.delayedCall(500, () => this.resetBall());
  }

  resetBall() {
    this.ball.body.setGravityY(0);
    this.ball.setVelocity(0, 0);
    this.ball.setAngularVelocity(0);
    this.ball.setPosition(this.ballStartX, this.ballStartY);
    this.canShoot = true;
    this.shotResolved = false;
    this.currentShotBonus = false;
    if (this.timeLeft > 0) this.hintText.setAlpha(0.5);
  }

  flashGoal() {
    const flash = this.add
      .rectangle(
        this.goalCenterX,
        this.goalY,
        this.goalWidth * 1.1,
        this.goalHeight * 1.2,
        0x4eff91,
        0.55
      )
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(12);

    const white = this.add
      .rectangle(
        this.goalCenterX,
        this.goalY,
        this.goalWidth,
        this.goalHeight,
        0xffffff,
        0.35
      )
      .setDepth(13);

    this.tweens.add({
      targets: [flash, white],
      alpha: 0,
      duration: 380,
      ease: 'Power2',
      onComplete: () => {
        flash.destroy();
        white.destroy();
      },
    });
  }

  addScore(points) {
    this.score += points;
    this.scoreText.setText(String(this.score));
    this.tweens.add({
      targets: this.scoreText,
      scale: 1.2,
      duration: 100,
      yoyo: true,
    });
  }

  showFeedback(text, color) {
    this.feedbackText.setText(text);
    this.feedbackText.setColor(color);
    this.feedbackText.setAlpha(1);
    this.feedbackText.setScale(0.5);
    this.tweens.add({
      targets: this.feedbackText,
      scale: 1,
      alpha: 0,
      y: this.feedbackText.y - 40,
      duration: 900,
      ease: 'Power2',
      onComplete: () => {
        this.feedbackText.y = this.cameras.main.height * 0.45;
      },
    });
  }

  spawnParticles(x, y, color) {
    const particles = this.add.particles(x, y, 'spark', {
      speed: { min: 80, max: 220 },
      scale: { start: 0.9, end: 0 },
      lifespan: 520,
      quantity: 14,
      tint: color,
      blendMode: 'ADD',
      emitting: false,
    });
    particles.setDepth(20);
    particles.explode(14);
    this.time.delayedCall(650, () => particles.destroy());
  }

  tickTimer() {
    if (this.timeLeft <= 0) return;
    this.timeLeft--;
    this.timerText.setText(String(this.timeLeft));
    if (this.timeLeft <= 10) {
      this.timerText.setColor('#ff6b6b');
      this.tweens.add({
        targets: this.timerText,
        scale: 1.15,
        duration: 80,
        yoyo: true,
      });
    }
    if (this.timeLeft <= 0) this.endGame();
  }

  endGame() {
    this.canShoot = false;
    this.input.off('pointerdown');
    this.input.off('pointermove');
    this.input.off('pointerup');
    if (this.bonusSpawnTimer) this.bonusSpawnTimer.remove();
    if (this.bonusLifetimeTimer) this.bonusLifetimeTimer.remove();
    this.removeBonus();
    if (this.goalEffects) this.goalEffects.destroy();

    this.time.delayedCall(800, () => {
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameOver', {
          score: this.score,
          goals: this.goals,
          bonuses: this.bonusesHit,
        });
      });
    });
  }
}
