import { CONFIG } from "../config.js";
import { Item, rollItemType } from "../entities/item.js";
import { itemOverlapsEnemyAtY } from "./spawnOverlap.js";

/**
 * アイテムの出現タイミングと一覧を管理する。
 */
export class ItemSpawner {
  constructor() {
    this.items = [];
    /** @type {import("../entities/enemy.js").Enemy[]} */
    this._enemies = [];
    this.spawnTimer = 0;
    this.spawnInterval = CONFIG.ITEM_SPAWN_INTERVAL;
    this.trafficBaseSpeed = CONFIG.ENEMY_INITIAL_SPEED;
    this.playerForwardSpeed =
      CONFIG.ENEMY_INITIAL_SPEED * CONFIG.PLAYER_OVERTAKE_SPEED_MULTIPLIER;
  }

  reset() {
    this.items = [];
    this._enemies = [];
    this.spawnTimer = 0;
    this.trafficBaseSpeed = CONFIG.ENEMY_INITIAL_SPEED;
    this.playerForwardSpeed =
      CONFIG.ENEMY_INITIAL_SPEED * CONFIG.PLAYER_OVERTAKE_SPEED_MULTIPLIER;
    this.spawnInterval = CONFIG.ITEM_SPAWN_INTERVAL;
  }

  /**
   * @param {number} trafficBaseSpeed
   * @param {number} playerForwardSpeed
   */
  setDifficulty(trafficBaseSpeed, playerForwardSpeed) {
    this.trafficBaseSpeed = trafficBaseSpeed;
    this.playerForwardSpeed = playerForwardSpeed;
  }

  /**
   * @param {number} deltaTime
   * @param {boolean} [spawnBlocked]
   * @param {import("../entities/enemy.js").Enemy[]} [enemies]
   */
  update(deltaTime, spawnBlocked = false, enemies = []) {
    this._enemies = enemies;
    if (!spawnBlocked) {
      this.spawnTimer += deltaTime;

      if (this.spawnTimer >= this.spawnInterval) {
        this.spawnTimer -= this.spawnInterval;
        this._trySpawnItem();
      }
    }

    for (let i = this.items.length - 1; i >= 0; i -= 1) {
      const item = this.items[i];
      item.update(deltaTime);

      if (item.isOffScreen()) {
        this.items.splice(i, 1);
      }
    }
  }

  /**
   * @param {number} index
   */
  removeAt(index) {
    this.items.splice(index, 1);
  }

  /** @private */
  _trySpawnItem() {
    if (
      CONFIG.ITEM_MAX_ON_SCREEN > 0 &&
      this.items.length >= CONFIG.ITEM_MAX_ON_SCREEN
    ) {
      return;
    }

    const type = rollItemType();

    if (type === null) {
      return;
    }

    const lane = this._pickLane();

    if (lane === null) {
      return;
    }

    this.items.push(
      new Item(lane, type, this.playerForwardSpeed, this.trafficBaseSpeed),
    );
  }

  /**
   * @returns {number | null}
   * @private
   */
  _pickLane() {
    const candidates = [];

    for (let lane = 1; lane <= CONFIG.LANE_COUNT; lane += 1) {
      if (this._isLaneAvailable(lane, this._enemies)) {
        candidates.push(lane);
      }
    }

    if (candidates.length === 0) {
      return null;
    }

    const index = Math.floor(Math.random() * candidates.length);
    return candidates[index];
  }

  /**
   * @param {number} lane
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   * @private
   */
  _isLaneAvailable(lane, enemies) {
    const spawnY = -CONFIG.ITEM_HEIGHT / 2;
    const minGap = CONFIG.ITEM_SAME_LANE_MIN_GAP;

    for (const enemy of enemies) {
      if (enemy.lane !== lane) {
        continue;
      }

      if (itemOverlapsEnemyAtY(spawnY, enemy)) {
        return false;
      }
    }

    for (const item of this.items) {
      if (item.lane !== lane) {
        continue;
      }

      if (Math.abs(item.y - spawnY) < minGap) {
        return false;
      }
    }

    return true;
  }
}
