/**
 * 入力管理。
 *
 * キーボード・タッチ/マウスを「左へ」「右へ」の操作に変換する。
 * Game や Player は入力デバイスの詳細を知らなくてよい — 関心の分離。
 *
 * 将来: ゲームパッド対応もこのクラスに追加できる。
 */
export class InputManager {
  /**
   * @param {HTMLElement} target 入力を受け取る要素（通常は canvas）
   */
  constructor(target) {
    this.target = target;
    this.enabled = false;
    this.uiMode = false;
    this._onMoveLeft = null;
    this._onMoveRight = null;
    this._onUiClick = null;
    this._onPause = null;
    this._pauseHitTest = null;

    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._handlePointerDown = this._handlePointerDown.bind(this);

    window.addEventListener("keydown", this._handleKeyDown);
    target.addEventListener("pointerdown", this._handlePointerDown);
  }

  /**
   * 移動コールバックを登録する
   * @param {{ onMoveLeft: () => void, onMoveRight: () => void }} callbacks
   */
  setCallbacks(callbacks) {
    this._onMoveLeft = callbacks.onMoveLeft;
    this._onMoveRight = callbacks.onMoveRight;
  }

  /**
   * UI 画面用のクリックコールバック
   * @param {(x: number, y: number) => void} handler Canvas 内部座標
   */
  setUiClickHandler(handler) {
    this._onUiClick = handler;
  }

  /**
   * ポーズ操作（Esc キー・ポーズボタンタップ）
   * @param {() => void} handler
   */
  setPauseHandler(handler) {
    this._onPause = handler;
  }

  /**
   * ポーズボタン領域のヒットテスト
   * @param {(x: number, y: number) => boolean} hitTest
   */
  setPauseHitTest(hitTest) {
    this._pauseHitTest = hitTest;
  }

  /**
   * レーン移動入力の有効/無効
   * @param {boolean} enabled
   */
  setEnabled(enabled) {
    this.enabled = enabled;
  }

  /**
   * UI モード（ボタンタップ）の有効/無効
   * @param {boolean} uiMode
   */
  setUiMode(uiMode) {
    this.uiMode = uiMode;
  }

  /** イベントリスナーを解除する */
  destroy() {
    window.removeEventListener("keydown", this._handleKeyDown);
    this.target.removeEventListener("pointerdown", this._handlePointerDown);
  }

  /**
   * @param {PointerEvent} event
   * @returns {{ x: number, y: number }}
   * @private
   */
  _toCanvasCoords(event) {
    const rect = this.target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * this.target.width;
    const y = ((event.clientY - rect.top) / rect.height) * this.target.height;
    return { x, y };
  }

  /**
   * @param {KeyboardEvent} event
   * @private
   */
  _handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      this._onPause?.();
      return;
    }

    if (this.uiMode) {
      return;
    }

    if (!this.enabled) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      this._onMoveLeft?.();
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      this._onMoveRight?.();
      return;
    }
  }

  /**
   * @param {PointerEvent} event
   * @private
   */
  _handlePointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    if (this.uiMode) {
      event.preventDefault();
      const { x, y } = this._toCanvasCoords(event);
      this._onUiClick?.(x, y);
      return;
    }

    if (!this.enabled) {
      return;
    }

    const { x, y } = this._toCanvasCoords(event);

    if (this._pauseHitTest?.(x, y)) {
      event.preventDefault();
      this._onPause?.();
      return;
    }

    const rect = this.target.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;

    event.preventDefault();

    if (relativeX < 0.5) {
      this._onMoveLeft?.();
    } else {
      this._onMoveRight?.();
    }
  }
}
