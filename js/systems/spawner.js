import { CONFIG, EnemyType } from "../config.js";
import { Enemy, rollEnemyType } from "../entities/enemy.js";
import { SafeSpawnSystem } from "./safeSpawn.js";
import { enemyOverlapsItemAtY } from "./spawnOverlap.js";

/**
 * 敵車の出現タイミングと一覧を管理する。
 */
export class EnemySpawner {
  constructor() {
    this.enemies = [];
    this.spawnTimer = 0;
    this.spawnInterval = CONFIG.ENEMY_INITIAL_SPAWN_INTERVAL;
    this.trafficBaseSpeed = CONFIG.ENEMY_INITIAL_SPEED;
    this.playerForwardSpeed =
      CONFIG.ENEMY_INITIAL_SPEED * CONFIG.PLAYER_OVERTAKE_SPEED_MULTIPLIER;
    /** @type {number[]} 直近の通行可能レーン（§8② 用） */
    this._lastPassableLanes = [];
  }

  reset() {
    this.enemies = [];
    this.spawnTimer = 0;
    this.trafficBaseSpeed = CONFIG.ENEMY_INITIAL_SPEED;
    this.playerForwardSpeed =
      CONFIG.ENEMY_INITIAL_SPEED * CONFIG.PLAYER_OVERTAKE_SPEED_MULTIPLIER;
    this.spawnInterval = CONFIG.ENEMY_INITIAL_SPAWN_INTERVAL;
    this._lastPassableLanes = [];
  }

  /**
   * @param {number} trafficBaseSpeed
   * @param {number} spawnInterval
   * @param {number} playerForwardSpeed
   */
  setDifficulty(trafficBaseSpeed, spawnInterval, playerForwardSpeed) {
    this.trafficBaseSpeed = trafficBaseSpeed;
    this.spawnInterval = spawnInterval;
    this.playerForwardSpeed = playerForwardSpeed;
  }

  resetSpawnTimer() {
    this.spawnTimer = 0;
  }

  /**
   * @param {number} deltaTime
   * @param {boolean} [spawnBlocked]
   * @param {import("../entities/item.js").Item[]} [items]
   */
  update(deltaTime, spawnBlocked = false, items = []) {
    this._items = items;
    if (!spawnBlocked) {
      this.spawnTimer += deltaTime;

      if (this.spawnTimer >= this.spawnInterval) {
        this.spawnTimer -= this.spawnInterval;
        this._trySpawnWave();
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      enemy.update(deltaTime);

      if (enemy.isOffScreen()) {
        this.enemies.splice(i, 1);
      }
    }

    this._resolveSameLaneOverlaps();
    this._refreshPassableLaneMemory();
  }

  /**
   * 同レーン内で速い車が遅い車に追いついて重ならないよう間隔を保つ
   * @private
   */
  _resolveSameLaneOverlaps() {
    const gap = CONFIG.SAME_LANE_ENEMY_GAP;
    const byLane = new Map();

    for (const enemy of this.enemies) {
      if (!byLane.has(enemy.lane)) {
        byLane.set(enemy.lane, []);
      }
      byLane.get(enemy.lane).push(enemy);
    }

    for (const group of byLane.values()) {
      if (group.length < 2) {
        continue;
      }

      group.sort((a, b) => a.y - b.y);

      for (let i = 1; i < group.length; i += 1) {
        const front = group[i - 1];
        const rear = group[i];
        const minRearY =
          front.y + front.height / 2 + gap + rear.height / 2;

        if (rear.y < minRearY) {
          rear.y = minRearY;
        }
      }
    }
  }

  /** @private */
  _trySpawnWave() {
    if (
      CONFIG.ENEMY_MAX_ON_SCREEN > 0 &&
      this.enemies.length >= CONFIG.ENEMY_MAX_ON_SCREEN
    ) {
      return;
    }

    const rowSlots = CONFIG.SPAWN_MAX_PER_ROW - this._countInSpawnRow();
    if (rowSlots <= 0) {
      return;
    }

    const availableLanes = this._getAvailableLanes([]);
    if (availableLanes.length === 0) {
      return;
    }

    let spawnCount = this._rollSpawnCount();
    spawnCount = Math.min(spawnCount, rowSlots, availableLanes.length);

    /** @type {import("../entities/enemy.js").Enemy[]} */
    const waveEnemies = [];

    for (let i = 0; i < spawnCount; i += 1) {
      const lane = this._pickLaneFrom(waveEnemies);
      if (lane === null) {
        break;
      }

      const type = rollEnemyType();
      const spawnY = this._resolveSpawnY(lane, type, waveEnemies);

      if (spawnY === null) {
        continue;
      }

      const enemy = new Enemy(
        lane,
        type,
        this.playerForwardSpeed,
        this.trafficBaseSpeed,
        spawnY,
      );

      const allEnemies = [...this.enemies, ...waveEnemies, enemy];

      if (
        !SafeSpawnSystem.isSpawnSafe(allEnemies, this._lastPassableLanes)
      ) {
        continue;
      }

      waveEnemies.push(enemy);
      this.enemies.push(enemy);
    }

    if (waveEnemies.length > 0) {
      this._lastPassableLanes =
        SafeSpawnSystem.getPassableLanesAtNearestCriticalTime(this.enemies);
    }
  }

  /**
   * 画面上の敵構成から通行可能レーンの記憶を更新する
   * @private
   */
  _refreshPassableLaneMemory() {
    if (this.enemies.length === 0) {
      return;
    }

    this._lastPassableLanes =
      SafeSpawnSystem.getPassableLanesAtNearestCriticalTime(this.enemies);
  }

  /** @returns {number} @private */
  _rollSpawnCount() {
    const weights = CONFIG.SPAWN_COUNT_WEIGHTS;
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    let roll = Math.random() * totalWeight;

    for (let i = 0; i < weights.length; i += 1) {
      roll -= weights[i];
      if (roll <= 0) {
        return i + 1;
      }
    }

    return 1;
  }

  /** @private */
  _countInSpawnRow() {
    let count = 0;

    for (const enemy of this.enemies) {
      if (enemy.y < CONFIG.SPAWN_ROW_Y_THRESHOLD) {
        count += 1;
      }
    }

    return count;
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} waveEnemies
   * @returns {number[]}
   * @private
   */
  _getWaveLanes(waveEnemies) {
    return waveEnemies.map((enemy) => enemy.lane);
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} waveEnemies
   * @returns {number[]}
   * @private
   */
  _getAvailableLanes(waveEnemies) {
    const excludeLanes = this._getWaveLanes(waveEnemies);
    const lanes = [];

    for (let lane = 1; lane <= CONFIG.LANE_COUNT; lane += 1) {
      if (excludeLanes.includes(lane)) {
        continue;
      }

      if (this._canSpawnInLane(lane, waveEnemies)) {
        lanes.push(lane);
      }
    }

    return lanes;
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} waveEnemies
   * @returns {number | null}
   * @private
   */
  _pickLaneFrom(waveEnemies) {
    const candidates = this._getAvailableLanes(waveEnemies);

    if (candidates.length === 0) {
      return null;
    }

    const index = Math.floor(Math.random() * candidates.length);
    return candidates[index];
  }

  /**
   * @param {number} lane
   * @param {import("../entities/enemy.js").Enemy[]} waveEnemies
   * @private
   */
  _canSpawnInLane(lane, waveEnemies) {
    if (!CONFIG.SPAWN_BLOCK_SAME_LANE) {
      return true;
    }

    const type = EnemyType.TRUCK;
    const spawnY = this._resolveSpawnY(lane, type, waveEnemies);
    return spawnY !== null;
  }

  /**
   * @param {number} lane
   * @param {string} type
   * @param {import("../entities/enemy.js").Enemy[]} waveEnemies
   * @returns {number | null}
   * @private
   */
  _resolveSpawnY(lane, type, waveEnemies) {
    const height = CONFIG.ENEMY_TYPES[type].height;
    const baseY = -height / 2;
    const candidates = [baseY];

    const referenceEnemies = [...this.enemies, ...waveEnemies];

    for (const enemy of referenceEnemies) {
      if (Math.abs(enemy.lane - lane) > 1) {
        continue;
      }

      const gap =
        enemy.lane === lane
          ? CONFIG.SPAWN_SAME_LANE_MIN_GAP
          : CONFIG.SPAWN_ADJACENT_LANE_MIN_GAP;

      candidates.push(enemy.y + gap);
      candidates.push(enemy.y - gap);
    }

    candidates.sort((a, b) => a - b);

    for (const candidateY of candidates) {
      if (this._isSpawnYValid(lane, type, candidateY, waveEnemies)) {
        return candidateY;
      }
    }

    return null;
  }

  /**
   * @param {number} lane
   * @param {string} type
   * @param {number} spawnY
   * @param {import("../entities/enemy.js").Enemy[]} waveEnemies
   * @private
   */
  _isSpawnYValid(lane, type, spawnY, waveEnemies) {
    const height = CONFIG.ENEMY_TYPES[type].height;

    if (spawnY + height / 2 > CONFIG.SPAWN_ROW_Y_THRESHOLD) {
      return false;
    }

    const referenceEnemies = [...this.enemies, ...waveEnemies];

    for (const enemy of referenceEnemies) {
      if (enemy.lane !== lane) {
        if (Math.abs(enemy.lane - lane) === 1) {
          const adjacentGap = CONFIG.SPAWN_ADJACENT_LANE_MIN_GAP;
          if (Math.abs(enemy.y - spawnY) < adjacentGap) {
            return false;
          }
        }
        continue;
      }

      const sameLaneGap = CONFIG.SPAWN_SAME_LANE_MIN_GAP;
      if (Math.abs(enemy.y - spawnY) < sameLaneGap) {
        return false;
      }
    }

    for (const item of this._items) {
      if (item.lane !== lane) {
        continue;
      }

      if (enemyOverlapsItemAtY(spawnY, type, item)) {
        return false;
      }
    }

    return true;
  }
}
