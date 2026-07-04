import { CONFIG, ItemType, ITEM_SPRITE_IDS, EnemyType } from "../config.js";
import { Lanes } from "../world/lanes.js";

/**
 * コイン・ダイヤ・ハートなどの1個分のデータと更新処理。
 * 敵車と同様、プレイヤーとの速度差で画面上を移動する。
 */
export class Item {
  /**
   * @param {number} lane
   * @param {string} type ItemType
   * @param {number} playerForwardSpeed
   * @param {number} trafficBaseSpeed
   */
  constructor(lane, type, playerForwardSpeed, trafficBaseSpeed) {
    this.lane = lane;
    this.type = type;
    this.spriteId = ITEM_SPRITE_IDS[type] ?? "";
    this.height = CONFIG.ITEM_HEIGHT;

    const itemRoadSpeed =
      trafficBaseSpeed * CONFIG.ENEMY_TYPES[EnemyType.SEDAN].roadSpeedRatio;
    this.screenSpeed = playerForwardSpeed - itemRoadSpeed;

    this.y = -this.height / 2;
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    this.y += this.screenSpeed * deltaTime;
  }

  /**
   * @param {number} [canvasHeight]
   */
  isOffScreen(canvasHeight = CONFIG.CANVAS_HEIGHT) {
    return this.y - this.height / 2 > canvasHeight;
  }

  /**
   * @param {number} [canvasWidth]
   */
  getCenterX(canvasWidth = CONFIG.CANVAS_WIDTH) {
    return Lanes.getCenterX(this.lane, canvasWidth);
  }

  /**
   * @param {number} [canvasWidth]
   */
  getDrawWidth(canvasWidth = CONFIG.CANVAS_WIDTH) {
    return Lanes.getLaneWidth(canvasWidth) * CONFIG.ITEM_WIDTH_RATIO;
  }
}

/**
 * 出現率に基づいてアイテムタイプを選ぶ（1回の抽選で最大1種）
 * @returns {string | null} ItemType または出現なし
 */
export function rollItemType() {
  const roll = Math.random();
  const heartThreshold = CONFIG.ITEM_SPAWN_HEART_RATE;
  const diamondThreshold = heartThreshold + CONFIG.ITEM_SPAWN_DIAMOND_RATE;
  const coinThreshold = diamondThreshold + CONFIG.ITEM_SPAWN_COIN_RATE;

  if (roll < heartThreshold) {
    return ItemType.HEART;
  }

  if (roll < diamondThreshold) {
    return ItemType.DIAMOND;
  }

  if (roll < coinThreshold) {
    return ItemType.COIN;
  }

  return null;
}
