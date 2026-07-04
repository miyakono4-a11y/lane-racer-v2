import { CONFIG } from "../config.js";
import { Lanes } from "../world/lanes.js";

/**
 * プレイヤー車の状態と移動ロジック。
 */
export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    const startLane = CONFIG.PLAYER_START_LANE;
    this.lane = startLane;
    this.visualLane = startLane;
    this.isMoving = false;
    this.moveProgress = 0;
    this.fromLane = startLane;
    this.targetLane = startLane;
    this.pendingDirection = null;
  }

  moveLeft() {
    this._requestMove(-1);
  }

  moveRight() {
    this._requestMove(1);
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    if (!this.isMoving) {
      return;
    }

    this.moveProgress += deltaTime / CONFIG.LANE_CHANGE_DURATION;

    if (this.moveProgress >= 1) {
      this.visualLane = this.targetLane;
      this.lane = this.targetLane;
      this.isMoving = false;
      this.moveProgress = 0;

      if (this.pendingDirection !== null) {
        const direction = this.pendingDirection;
        this.pendingDirection = null;
        this._startMove(direction);
      }

      return;
    }

    const t = this.moveProgress;
    this.visualLane = this.fromLane + (this.targetLane - this.fromLane) * t;
  }

  getCenterX(canvasWidth = CONFIG.CANVAS_WIDTH) {
    return Lanes.getCenterX(this.visualLane, canvasWidth);
  }

  getCenterY(canvasHeight = CONFIG.CANVAS_HEIGHT) {
    return canvasHeight * CONFIG.PLAYER_Y_RATIO;
  }

  /**
   * @param {number} direction
   * @private
   */
  _requestMove(direction) {
    if (this.isMoving) {
      this.pendingDirection = direction;
      return;
    }

    this._startMove(direction);
  }

  /**
   * @param {number} direction
   * @private
   */
  _startMove(direction) {
    const nextLane = this.lane + direction;

    if (!Lanes.isValidLane(nextLane)) {
      return;
    }

    this.fromLane = this.visualLane;
    this.targetLane = nextLane;
    this.moveProgress = 0;
    this.isMoving = true;
  }
}
