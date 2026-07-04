import { CONFIG } from "../config.js";

/** @typedef {"hit" | "game_over"} CollisionEffectKind */

/**
 * 衝突時の爆発・画面揺れ・フラッシュを管理する。
 */
export class CollisionEffectManager {
  constructor() {
    this.reset();
  }

  reset() {
    /** @type {{ x: number, y: number, kind: CollisionEffectKind, elapsed: number, duration: number, size: number }[]} */
    this.explosions = [];
    this.shakeRemaining = 0;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;
    this.flashRemaining = 0;
    this.flashDuration = 0;
    this.flashMaxAlpha = 0;
    this._shakeStepTimer = 0;
    this._shakeOffsetX = 0;
    this._shakeOffsetY = 0;
  }

  /**
   * @param {number} x
   * @param {number} y
   */
  triggerHit() {
    this._startShake(
      CONFIG.COLLISION_HIT_SHAKE_DURATION,
      CONFIG.COLLISION_HIT_SHAKE_INTENSITY,
    );
    this._startFlash(
      CONFIG.COLLISION_HIT_FLASH_DURATION,
      CONFIG.COLLISION_HIT_FLASH_MAX_ALPHA,
    );
  }

  /**
   * @param {number} x
   * @param {number} y
   */
  triggerGameOver(x, y) {
    this._spawnExplosion(
      x,
      y,
      "game_over",
      CONFIG.COLLISION_GAME_OVER_EXPLOSION_SIZE,
      CONFIG.COLLISION_GAME_OVER_EXPLOSION_DURATION,
    );
    this._startShake(
      CONFIG.COLLISION_GAME_OVER_SHAKE_DURATION,
      CONFIG.COLLISION_GAME_OVER_SHAKE_INTENSITY,
    );
    this._startFlash(
      CONFIG.GAME_OVER_DELAY_MS / 1000,
      CONFIG.COLLISION_GAME_OVER_FLASH_MAX_ALPHA,
    );
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    for (let i = this.explosions.length - 1; i >= 0; i -= 1) {
      const explosion = this.explosions[i];
      explosion.elapsed += deltaTime;

      if (explosion.elapsed >= explosion.duration) {
        this.explosions.splice(i, 1);
      }
    }

    if (this.shakeRemaining > 0) {
      this.shakeRemaining = Math.max(0, this.shakeRemaining - deltaTime);
      this._shakeStepTimer += deltaTime;

      if (this._shakeStepTimer >= CONFIG.COLLISION_SHAKE_STEP_INTERVAL) {
        this._shakeStepTimer = 0;
        this._refreshShakeOffset();
      }
    } else {
      this._shakeOffsetX = 0;
      this._shakeOffsetY = 0;
      this._shakeStepTimer = 0;
    }

    if (this.flashRemaining > 0) {
      this.flashRemaining = Math.max(0, this.flashRemaining - deltaTime);
    }
  }

  /** @returns {{ x: number, y: number }} */
  getScreenShakeOffset() {
    return {
      x: this._shakeOffsetX,
      y: this._shakeOffsetY,
    };
  }

  /** @returns {number} */
  getFlashAlpha() {
    if (this.flashDuration <= 0 || this.flashRemaining <= 0) {
      return 0;
    }

    const progress = 1 - this.flashRemaining / this.flashDuration;
    const fadeOut = Math.max(0, 1 - progress);
    return this.flashMaxAlpha * fadeOut;
  }

  get isActive() {
    return (
      this.explosions.length > 0 ||
      this.shakeRemaining > 0 ||
      this.flashRemaining > 0
    );
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {CollisionEffectKind} kind
   * @param {number} size
   * @param {number} duration
   * @private
   */
  _spawnExplosion(x, y, kind, size, duration) {
    this.explosions.push({
      x,
      y,
      kind,
      elapsed: 0,
      duration,
      size,
    });
  }

  /**
   * @param {number} duration
   * @param {number} intensity
   * @private
   */
  _startShake(duration, intensity) {
    this.shakeDuration = duration;
    this.shakeRemaining = duration;
    this.shakeIntensity = intensity;
    this._shakeStepTimer = CONFIG.COLLISION_SHAKE_STEP_INTERVAL;
    this._refreshShakeOffset();
  }

  /**
   * @param {number} duration
   * @param {number} maxAlpha
   * @private
   */
  _startFlash(duration, maxAlpha) {
    this.flashDuration = duration;
    this.flashRemaining = duration;
    this.flashMaxAlpha = maxAlpha;
  }

  /** @private */
  _refreshShakeOffset() {
    const progress =
      this.shakeDuration > 0 ? this.shakeRemaining / this.shakeDuration : 0;
    const dampedIntensity = this.shakeIntensity * progress;

    this._shakeOffsetX = (Math.random() * 2 - 1) * dampedIntensity;
    this._shakeOffsetY = (Math.random() * 2 - 1) * dampedIntensity;
  }
}
