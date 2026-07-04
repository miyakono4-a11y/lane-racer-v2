import { CONFIG } from "../config.js";

/**
 * 敵車生成の安全性を検証する（仕様 §8）。
 *
 * - プレイヤー到達時に最低1レーンは通行可能
 * - 右端のみ → 直後に左端のみ、のような極端なレーン移動を禁止
 */
export class SafeSpawnSystem {
  /**
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @param {number[]} [previousPassableLanes]
   * @returns {boolean}
   */
  static isSpawnSafe(enemies, previousPassableLanes = []) {
    if (!CONFIG.SAFE_SPAWN_ENABLED) {
      return true;
    }

    const criticalTimes = SafeSpawnSystem._getCriticalTimes(enemies);

    if (criticalTimes.length === 0) {
      return true;
    }

    for (const time of criticalTimes) {
      const passableLanes = SafeSpawnSystem.getPassableLanesAtTime(enemies, time);

      if (passableLanes.length === 0) {
        return false;
      }
    }

    if (!CONFIG.SAFE_SPAWN_ENFORCE_LANE_CONTINUITY) {
      return true;
    }

    if (previousPassableLanes.length === 0) {
      return true;
    }

    const nearestTime = Math.min(...criticalTimes);
    const nextPassableLanes = SafeSpawnSystem.getPassableLanesAtTime(
      enemies,
      nearestTime,
    );

    return SafeSpawnSystem._hasFairLaneTransition(
      previousPassableLanes,
      nextPassableLanes,
    );
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @returns {number[]}
   */
  static getPassableLanesAtNearestCriticalTime(enemies) {
    const criticalTimes = SafeSpawnSystem._getCriticalTimes(enemies);

    if (criticalTimes.length === 0) {
      return SafeSpawnSystem._allLanes();
    }

    const nearestTime = Math.min(...criticalTimes);
    return SafeSpawnSystem.getPassableLanesAtTime(enemies, nearestTime);
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @param {number} time
   * @returns {number[]}
   */
  static getPassableLanesAtTime(enemies, time) {
    const playerY = SafeSpawnSystem._getPlayerY();
    const passableLanes = [];

    for (let lane = 1; lane <= CONFIG.LANE_COUNT; lane += 1) {
      if (!SafeSpawnSystem._isLaneBlockedAtTime(enemies, lane, time, playerY)) {
        passableLanes.push(lane);
      }
    }

    return passableLanes;
  }

  /**
   * @param {number[]} previousPassableLanes
   * @param {number[]} nextPassableLanes
   * @returns {boolean}
   * @private
   */
  static _hasFairLaneTransition(previousPassableLanes, nextPassableLanes) {
    const maxJump = CONFIG.SAFE_SPAWN_MAX_LANE_JUMP;

    for (const nextLane of nextPassableLanes) {
      for (const previousLane of previousPassableLanes) {
        if (Math.abs(nextLane - previousLane) <= maxJump) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @returns {number[]}
   * @private
   */
  static _getCriticalTimes(enemies) {
    const window = CONFIG.SAFE_SPAWN_TIME_CLUSTER_WINDOW;
    const rawTimes = [];

    for (const enemy of enemies) {
      const arrivalTime = SafeSpawnSystem._getArrivalTimeAtPlayerY(
        enemy.y,
        enemy.screenSpeed,
      );

      if (Number.isFinite(arrivalTime)) {
        rawTimes.push(arrivalTime);
      }
    }

    if (rawTimes.length === 0) {
      return [];
    }

    rawTimes.sort((a, b) => a - b);

    const clustered = [rawTimes[0]];

    for (let i = 1; i < rawTimes.length; i += 1) {
      const time = rawTimes[i];
      const lastCluster = clustered[clustered.length - 1];

      if (time - lastCluster > window) {
        clustered.push(time);
      }
    }

    return clustered;
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @param {number} lane
   * @param {number} time
   * @param {number} playerY
   * @returns {boolean}
   * @private
   */
  static _isLaneBlockedAtTime(enemies, lane, time, playerY) {
    const playerHalfHeight =
      (CONFIG.PLAYER_HITBOX_HEIGHT * CONFIG.HITBOX_SCALE) / 2;

    for (const enemy of enemies) {
      if (enemy.lane !== lane || enemy.screenSpeed <= 0) {
        continue;
      }

      const arrivalTime = SafeSpawnSystem._getArrivalTimeAtPlayerY(
        enemy.y,
        enemy.screenSpeed,
      );

      if (Math.abs(arrivalTime - time) > CONFIG.SAFE_SPAWN_TIME_CLUSTER_WINDOW) {
        continue;
      }

      const enemyHalfHeight =
        (enemy.height * enemy.typeConfig.hitboxScale) / 2;
      const yAtTime = enemy.y + enemy.screenSpeed * time;

      if (Math.abs(yAtTime - playerY) < playerHalfHeight + enemyHalfHeight) {
        return true;
      }
    }

    return false;
  }

  /**
   * @param {number} y
   * @param {number} screenSpeed
   * @returns {number}
   * @private
   */
  static _getArrivalTimeAtPlayerY(y, screenSpeed) {
    if (screenSpeed <= 0) {
      return Number.POSITIVE_INFINITY;
    }

    const playerY = SafeSpawnSystem._getPlayerY();

    if (y >= playerY) {
      return 0;
    }

    return (playerY - y) / screenSpeed;
  }

  /**
   * @returns {number}
   * @private
   */
  static _getPlayerY() {
    return CONFIG.CANVAS_HEIGHT * CONFIG.PLAYER_Y_RATIO;
  }

  /**
   * @returns {number[]}
   * @private
   */
  static _allLanes() {
    const lanes = [];

    for (let lane = 1; lane <= CONFIG.LANE_COUNT; lane += 1) {
      lanes.push(lane);
    }

    return lanes;
  }
}
