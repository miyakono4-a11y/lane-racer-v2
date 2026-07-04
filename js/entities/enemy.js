import { CONFIG, EnemyType, ENEMY_SPRITE_IDS } from "../config.js";
import { Lanes } from "../world/lanes.js";

/**
 * 敵車1台のデータと更新処理。
 * 同方向走行モデル: 画面上的にはプレイヤーとの速度差で下方向に移動する。
 */
export class Enemy {
  /**
   * @param {number} lane
   * @param {string} type EnemyType
   * @param {number} playerForwardSpeed
   * @param {number} trafficBaseSpeed
   */
  constructor(lane, type, playerForwardSpeed, trafficBaseSpeed, spawnY = null) {
    this.lane = lane;
    this.type = type;
    this.typeConfig = CONFIG.ENEMY_TYPES[type];
    this.spriteId = this._pickSpriteId(type);
    this.height = this.typeConfig.height;

    const enemyRoadSpeed = trafficBaseSpeed * this.typeConfig.roadSpeedRatio;
    this.screenSpeed = playerForwardSpeed - enemyRoadSpeed;

    this.y = spawnY ?? -this.height / 2;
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
   * @param {number} [canvasHeight]
   */
  isOnScreen(canvasHeight = CONFIG.CANVAS_HEIGHT) {
    const halfHeight = this.height / 2;
    return this.y + halfHeight > 0 && this.y - halfHeight < canvasHeight;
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
    return Lanes.getLaneWidth(canvasWidth) * this.typeConfig.widthRatio;
  }

  /**
   * @param {string} type
   * @returns {string}
   * @private
   */
  _pickSpriteId(type) {
    const variants = ENEMY_SPRITE_IDS[type];

    if (!variants || variants.length === 0) {
      return "";
    }

    const index = Math.floor(Math.random() * variants.length);
    return variants[index];
  }
}

/**
 * 重み付きランダムで敵タイプを選ぶ
 * @returns {string}
 */
export function rollEnemyType() {
  const types = [EnemyType.KEI, EnemyType.SEDAN, EnemyType.TRUCK];
  const weights = CONFIG.ENEMY_TYPE_SPAWN_WEIGHTS;
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = Math.random() * totalWeight;

  for (let i = 0; i < weights.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) {
      return types[i];
    }
  }

  return EnemyType.SEDAN;
}
