import { CONFIG } from "../config.js";

/** カウントダウン表示の i18n キー（3 → 2 → 1 → GO!!） */
const COUNTDOWN_LABEL_KEYS = [
  "countdown_3",
  "countdown_2",
  "countdown_1",
  "ready",
];

/**
 * ゲーム開始前の 3-2-1-GO!! 演出を管理する。
 */
export class CountdownController {
  constructor() {
    this.reset();
  }

  reset() {
    this.stepIndex = 0;
    this.elapsedInStep = 0;
    this.finished = false;
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    if (this.finished) {
      return;
    }

    this.elapsedInStep += deltaTime;
    const stepDuration = this._getStepDuration(this.stepIndex);

    if (this.elapsedInStep < stepDuration) {
      return;
    }

    this.elapsedInStep = 0;
    this.stepIndex += 1;

    if (this.stepIndex >= COUNTDOWN_LABEL_KEYS.length) {
      this.finished = true;
    }
  }

  /** @returns {string | null} */
  get currentLabelKey() {
    if (this.finished) {
      return null;
    }

    return COUNTDOWN_LABEL_KEYS[this.stepIndex];
  }

  /**
   * @param {number} index
   * @returns {number}
   * @private
   */
  _getStepDuration(index) {
    return index < 3
      ? CONFIG.COUNTDOWN_STEP_DURATION
      : CONFIG.COUNTDOWN_GO_DURATION;
  }
}
