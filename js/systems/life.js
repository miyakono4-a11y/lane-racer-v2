import { CONFIG } from "../config.js";

/**
 * 残機・無敵時間を管理する。
 * Phase 3 でハート取得による加算に対応。
 */
export class LifeManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.lives = CONFIG.INITIAL_LIVES;
    this.invincibilityRemaining = 0;
    this._blinkTimer = 0;
    this._visible = true;
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    if (this.invincibilityRemaining > 0) {
      this.invincibilityRemaining = Math.max(
        0,
        this.invincibilityRemaining - deltaTime,
      );
      this._blinkTimer += deltaTime;

      if (this._blinkTimer >= CONFIG.INVINCIBILITY_BLINK_INTERVAL) {
        this._blinkTimer = 0;
        this._visible = !this._visible;
      }
    } else {
      this._visible = true;
      this._blinkTimer = 0;
    }
  }

  /** 無敵中か */
  get isInvincible() {
    return this.invincibilityRemaining > 0;
  }

  /** プレイヤーを描画すべきか（点滅中は交互に false） */
  get isPlayerVisible() {
    return this._visible;
  }

  /**
   * 衝突時の処理
   * @returns {boolean} true ならゲームオーバー
   */
  handleCollision() {
    if (this.isInvincible) {
      return false;
    }

    if (this.lives > 0) {
      this.lives -= 1;
      this.invincibilityRemaining = CONFIG.INVINCIBILITY_DURATION;
      this._blinkTimer = 0;
      this._visible = false;
      return false;
    }

    return true;
  }

  /**
   * @param {number} amount
   */
  addLife(amount = 1) {
    this.lives += amount;
  }
}
