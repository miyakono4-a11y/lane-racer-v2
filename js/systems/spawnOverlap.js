import { CONFIG } from "../config.js";

/**
 * アイテムと敵車のスプライト描画サイズに基づく縦方向の重なり判定。
 * 当たり判定ではなく見た目の重なりを避ける（近接は許容）。
 */

/**
 * @returns {number}
 */
export function getItemVisualHalfHeight() {
  return (CONFIG.ITEM_HEIGHT * CONFIG.ITEM_SPRITE_SCALE) / 2;
}

/**
 * @param {import("../entities/enemy.js").Enemy} enemy
 * @returns {number}
 */
export function getEnemyVisualHalfHeight(enemy) {
  const multiplier = enemy.typeConfig.spriteDrawMultiplier ?? 1;
  return (enemy.height * CONFIG.ENEMY_SPRITE_SCALE * multiplier) / 2;
}

/**
 * @param {number} centerYA
 * @param {number} halfA
 * @param {number} centerYB
 * @param {number} halfB
 */
export function verticalVisualOverlap(centerYA, halfA, centerYB, halfB) {
  return Math.abs(centerYA - centerYB) < halfA + halfB;
}

/**
 * @param {number} itemY
 * @param {import("../entities/enemy.js").Enemy} enemy
 */
export function itemOverlapsEnemyAtY(itemY, enemy) {
  return verticalVisualOverlap(
    itemY,
    getItemVisualHalfHeight(),
    enemy.y,
    getEnemyVisualHalfHeight(enemy),
  );
}

/**
 * @param {string} type
 * @returns {number}
 */
export function getEnemyVisualHalfHeightForType(type) {
  const typeConfig = CONFIG.ENEMY_TYPES[type];
  const multiplier = typeConfig.spriteDrawMultiplier ?? 1;
  return (typeConfig.height * CONFIG.ENEMY_SPRITE_SCALE * multiplier) / 2;
}

/**
 * @param {number} enemyY
 * @param {string} enemyType
 * @param {import("../entities/item.js").Item} item
 */
export function enemyOverlapsItemAtY(enemyY, enemyType, item) {
  return verticalVisualOverlap(
    enemyY,
    getEnemyVisualHalfHeightForType(enemyType),
    item.y,
    getItemVisualHalfHeight(),
  );
}
