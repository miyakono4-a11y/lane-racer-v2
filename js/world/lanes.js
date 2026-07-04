import { CONFIG } from "../config.js";

/**
 * レーン座標の計算ユーティリティ。
 */
export class Lanes {
  /**
   * @param {number} [canvasWidth]
   */
  static getLaneWidth(canvasWidth = CONFIG.CANVAS_WIDTH) {
    return canvasWidth / CONFIG.LANE_COUNT;
  }

  /**
   * @param {number} lane
   */
  static isValidLane(lane) {
    return lane >= 1 && lane <= CONFIG.LANE_COUNT;
  }

  /**
   * @param {number} lane
   * @param {number} [canvasWidth]
   */
  static getCenterX(lane, canvasWidth = CONFIG.CANVAS_WIDTH) {
    const laneWidth = Lanes.getLaneWidth(canvasWidth);
    return (lane - 0.5) * laneWidth;
  }

  /**
   * @param {number} lane
   * @param {number} [canvasWidth]
   */
  static getLeftX(lane, canvasWidth = CONFIG.CANVAS_WIDTH) {
    const laneWidth = Lanes.getLaneWidth(canvasWidth);
    return (lane - 1) * laneWidth;
  }

  /**
   * @param {number} [canvasWidth]
   * @returns {number[]}
   */
  static getDividerXs(canvasWidth = CONFIG.CANVAS_WIDTH) {
    const laneWidth = Lanes.getLaneWidth(canvasWidth);
    const dividers = [];

    for (let i = 1; i < CONFIG.LANE_COUNT; i += 1) {
      dividers.push(i * laneWidth);
    }

    return dividers;
  }
}
