import { CONFIG } from "../config.js";

/**
 * 道路のスクロール演出を管理する。
 */
export class Road {
  constructor() {
    this.scrollOffset = 0;
    this._speedOverridden = false;
    this._overrideSpeed = CONFIG.ROAD_SCROLL_INITIAL_SPEED;
  }

  get scrollSpeed() {
    if (this._speedOverridden) {
      return this._overrideSpeed;
    }
    return CONFIG.ROAD_SCROLL_INITIAL_SPEED;
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    if (deltaTime <= 0) {
      return;
    }

    this.scrollOffset += this.scrollSpeed * deltaTime;
  }

  reset() {
    this.scrollOffset = 0;
    this._speedOverridden = false;
    this._overrideSpeed = CONFIG.ROAD_SCROLL_INITIAL_SPEED;
  }

  /**
   * @param {number} speed
   */
  setScrollSpeed(speed) {
    this._speedOverridden = true;
    this._overrideSpeed = Math.min(speed, CONFIG.ROAD_SCROLL_MAX_SPEED);
  }
}
