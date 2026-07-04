import { CONFIG } from "../config.js";

/**
 * 経過時間に応じた難易度カーブを管理する。
 */
export class DifficultyManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.elapsedTime = 0;
    this.spawnDelayRemaining = 0;
    this.justLeveledUp = false;
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    const stepBefore = this.step;
    this.elapsedTime += deltaTime;
    const stepAfter = this.step;

    this.justLeveledUp = stepAfter > stepBefore;

    if (this.justLeveledUp) {
      this.spawnDelayRemaining = CONFIG.DIFFICULTY_LEVEL_UP_SPAWN_DELAY;
    } else if (this.spawnDelayRemaining > 0) {
      this.spawnDelayRemaining = Math.max(
        0,
        this.spawnDelayRemaining - deltaTime,
      );
    }
  }

  get isSpawnDelayed() {
    return this.spawnDelayRemaining > 0;
  }

  get step() {
    if (this.elapsedTime < CONFIG.DIFFICULTY_GRACE_PERIOD) {
      return 0;
    }

    const rampTime = this.elapsedTime - CONFIG.DIFFICULTY_GRACE_PERIOD;
    return 1 + Math.floor(rampTime / CONFIG.DIFFICULTY_STEP_INTERVAL);
  }

  /** 交通流の基準速度（px/秒） */
  get trafficBaseSpeed() {
    const multiplier = Math.min(
      1 + this.step * CONFIG.DIFFICULTY_SPEED_MULTIPLIER_STEP,
      CONFIG.DIFFICULTY_MAX_SPEED_MULTIPLIER,
    );

    return CONFIG.ENEMY_INITIAL_SPEED * multiplier;
  }

  /** 後方互換エイリアス */
  get enemySpeed() {
    return this.trafficBaseSpeed;
  }

  /** プレイヤーの論理前進速度（px/秒） */
  get playerForwardSpeed() {
    return this.trafficBaseSpeed * CONFIG.PLAYER_OVERTAKE_SPEED_MULTIPLIER;
  }

  get spawnInterval() {
    const multiplier = Math.max(
      1 - this.step * CONFIG.DIFFICULTY_SPAWN_INTERVAL_STEP,
      CONFIG.DIFFICULTY_MIN_SPAWN_INTERVAL_MULTIPLIER,
    );

    return CONFIG.ENEMY_INITIAL_SPAWN_INTERVAL * multiplier;
  }

  get roadScrollSpeed() {
    const speedRatio =
      this.playerForwardSpeed /
      (CONFIG.ENEMY_INITIAL_SPEED * CONFIG.PLAYER_OVERTAKE_SPEED_MULTIPLIER);
    const speed =
      CONFIG.ROAD_SCROLL_INITIAL_SPEED * (1 + (speedRatio - 1) * 0.5);

    return Math.min(speed, CONFIG.ROAD_SCROLL_MAX_SPEED);
  }
}
