import { CONFIG } from "../config.js";
import { Lanes } from "../world/lanes.js";

/**
 * @typedef {{ left: number, right: number, top: number, bottom: number }} Rect
 */

/**
 * 当たり判定（衝突検出）。
 */
export class CollisionSystem {
  /**
   * @param {import("../entities/player.js").Player} player
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @param {number} [canvasWidth]
   * @param {number} [canvasHeight]
   */
  static checkPlayerEnemies(
    player,
    enemies,
    canvasWidth = CONFIG.CANVAS_WIDTH,
    canvasHeight = CONFIG.CANVAS_HEIGHT,
  ) {
    const playerBox = CollisionSystem.getPlayerHitbox(
      player,
      canvasWidth,
      canvasHeight,
    );

    for (const enemy of enemies) {
      const enemyBox = CollisionSystem.getEnemyHitbox(enemy, canvasWidth);

      if (CollisionSystem.intersects(playerBox, enemyBox)) {
        return true;
      }
    }

    return false;
  }

  /**
   * プレイヤーと最初に接触した敵を返す（衝突演出の位置決め用）
   * @param {import("../entities/player.js").Player} player
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @param {number} [canvasWidth]
   * @param {number} [canvasHeight]
   * @returns {import("../entities/enemy.js").Enemy | null}
   */
  static findCollidingEnemy(
    player,
    enemies,
    canvasWidth = CONFIG.CANVAS_WIDTH,
    canvasHeight = CONFIG.CANVAS_HEIGHT,
  ) {
    const playerBox = CollisionSystem.getPlayerHitbox(
      player,
      canvasWidth,
      canvasHeight,
    );

    for (const enemy of enemies) {
      const enemyBox = CollisionSystem.getEnemyHitbox(enemy, canvasWidth);

      if (CollisionSystem.intersects(playerBox, enemyBox)) {
        return enemy;
      }
    }

    return null;
  }

  /**
   * 衝突位置の中心座標（プレイヤーと敵の中点。敵が無ければプレイヤー中心）
   * @param {import("../entities/player.js").Player} player
   * @param {import("../entities/enemy.js").Enemy | null} enemy
   * @param {number} canvasWidth
   * @param {number} canvasHeight
   * @returns {{ x: number, y: number }}
   */
  static getCollisionCenter(
    player,
    enemy,
    canvasWidth,
    canvasHeight,
  ) {
    const playerX = player.getCenterX(canvasWidth);
    const playerY = player.getCenterY(canvasHeight);

    if (enemy === null) {
      return { x: playerX, y: playerY };
    }

    return {
      x: (playerX + enemy.getCenterX(canvasWidth)) / 2,
      y: (playerY + enemy.y) / 2,
    };
  }

  /**
   * プレイヤーとアイテムの衝突を調べ、接触したアイテムのインデックス一覧を返す
   * @param {import("../entities/player.js").Player} player
   * @param {import("../entities/item.js").Item[]} items
   * @param {number} [canvasWidth]
   * @param {number} [canvasHeight]
   * @returns {number[]}
   */
  static findCollectedItemIndices(
    player,
    items,
    canvasWidth = CONFIG.CANVAS_WIDTH,
    canvasHeight = CONFIG.CANVAS_HEIGHT,
  ) {
    const playerBox = CollisionSystem.getPlayerHitbox(
      player,
      canvasWidth,
      canvasHeight,
    );
    const collected = [];

    for (let i = 0; i < items.length; i += 1) {
      const itemBox = CollisionSystem.getItemHitbox(items[i], canvasWidth);

      if (CollisionSystem.intersects(playerBox, itemBox)) {
        collected.push(i);
      }
    }

    return collected;
  }

  /**
   * @param {import("../entities/item.js").Item} item
   * @param {number} canvasWidth
   * @returns {Rect}
   */
  static getItemHitbox(item, canvasWidth) {
    const laneWidth = Lanes.getLaneWidth(canvasWidth);
    const width =
      laneWidth * CONFIG.ITEM_WIDTH_RATIO * CONFIG.ITEM_HITBOX_SCALE;
    const height = CONFIG.ITEM_HEIGHT * CONFIG.ITEM_HITBOX_SCALE;
    const centerX = item.getCenterX(canvasWidth);
    const centerY = item.y;

    return CollisionSystem._fromCenter(centerX, centerY, width, height);
  }

  /**
   * @param {import("../entities/player.js").Player} player
   * @param {number} canvasWidth
   * @param {number} canvasHeight
   * @returns {Rect}
   */
  static getPlayerHitbox(player, canvasWidth, canvasHeight) {
    const laneWidth = Lanes.getLaneWidth(canvasWidth);
    const width =
      laneWidth * CONFIG.PLAYER_HITBOX_WIDTH_RATIO * CONFIG.HITBOX_SCALE;
    const height = CONFIG.PLAYER_HITBOX_HEIGHT * CONFIG.HITBOX_SCALE;
    const centerX = player.getCenterX(canvasWidth);
    const centerY = player.getCenterY(canvasHeight);

    return CollisionSystem._fromCenter(centerX, centerY, width, height);
  }

  /**
   * @param {import("../entities/enemy.js").Enemy} enemy
   * @param {number} canvasWidth
   * @returns {Rect}
   */
  static getEnemyHitbox(enemy, canvasWidth) {
    const laneWidth = Lanes.getLaneWidth(canvasWidth);
    const width =
      laneWidth * enemy.typeConfig.widthRatio * enemy.typeConfig.hitboxScale;
    const height = enemy.height * enemy.typeConfig.hitboxScale;
    const centerX = enemy.getCenterX(canvasWidth);
    const centerY = enemy.y;

    return CollisionSystem._fromCenter(centerX, centerY, width, height);
  }

  /**
   * @param {Rect} a
   * @param {Rect} b
   */
  static intersects(a, b) {
    return (
      a.left < b.right &&
      a.right > b.left &&
      a.top < b.bottom &&
      a.bottom > b.top
    );
  }

  /**
   * @param {number} centerX
   * @param {number} centerY
   * @param {number} width
   * @param {number} height
   * @returns {Rect}
   * @private
   */
  static _fromCenter(centerX, centerY, width, height) {
    const halfWidth = width / 2;
    const halfHeight = height / 2;

    return {
      left: centerX - halfWidth,
      right: centerX + halfWidth,
      top: centerY - halfHeight,
      bottom: centerY + halfHeight,
    };
  }
}
