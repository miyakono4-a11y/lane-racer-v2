import { CONFIG } from "../config.js";

/**
 * スコアの計算と確定を管理する。
 * 生存時間スコアとアイテムボーナスを分けて保持する。
 */
export class ScoreManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.survivalScore = 0;
    this.itemBonusScore = 0;
    this.finalScore = 0;
    this.isFinalized = false;
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    if (this.isFinalized) {
      return;
    }

    this.survivalScore += CONFIG.SCORE_PER_SECOND * deltaTime;
  }

  /**
   * @param {number} amount
   */
  addBonus(amount) {
    if (this.isFinalized) {
      return;
    }

    this.itemBonusScore += amount;
  }

  finalize() {
    if (this.isFinalized) {
      return;
    }

    this.isFinalized = true;
    this.finalScore = ScoreManager.formatScore(this.totalScore);
  }

  /** @returns {number} */
  get totalScore() {
    return this.survivalScore + this.itemBonusScore;
  }

  get displayScore() {
    if (this.isFinalized) {
      return this.finalScore;
    }

    return ScoreManager.formatScore(this.totalScore);
  }

  get displaySurvivalScore() {
    return ScoreManager.formatScore(this.survivalScore);
  }

  get displayItemBonus() {
    return ScoreManager.formatScore(this.itemBonusScore);
  }

  /**
   * @param {number} value
   * @returns {number}
   */
  static formatScore(value) {
    return Math.floor(value);
  }
}
