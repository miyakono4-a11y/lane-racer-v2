import { CONFIG } from "../config.js";

/**
 * アイテム取得時のフローティングテキスト演出。
 */
export class PickupEffectManager {
  constructor() {
    this.effects = [];
  }

  reset() {
    this.effects = [];
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {string} text
   * @param {string} [color]
   */
  spawn(x, y, text, color = CONFIG.COLORS.UI_ACCENT) {
    this.effects.push({
      x,
      y,
      text,
      color,
      elapsed: 0,
      duration: CONFIG.ITEM_PICKUP_TEXT_DURATION,
    });
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    const riseSpeed = CONFIG.ITEM_PICKUP_TEXT_RISE_SPEED;

    for (let i = this.effects.length - 1; i >= 0; i -= 1) {
      const effect = this.effects[i];
      effect.elapsed += deltaTime;
      effect.y -= riseSpeed * deltaTime;

      if (effect.elapsed >= effect.duration) {
        this.effects.splice(i, 1);
      }
    }
  }
}
