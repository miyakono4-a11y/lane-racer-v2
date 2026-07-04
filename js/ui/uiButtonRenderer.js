import { CONFIG, UiButtonStyle } from "../config.js";

const BUTTON_SPRITE_IDS = {
  [UiButtonStyle.RED]: {
    normal: "button_red_normal",
    pressed: "button_red_pressed",
  },
  [UiButtonStyle.BLUE]: {
    normal: "button_blue_normal",
    pressed: "button_blue_pressed",
  },
};

const FALLBACK_COLORS = {
  [UiButtonStyle.RED]: "#c62828",
  [UiButtonStyle.BLUE]: "#1565c0",
};

/**
 * 画像ボタンの描画（未配置時は矩形フォールバック）。
 */
export class UiButtonRenderer {
  /**
   * @param {import("../assetLoader.js").AssetLoader} [assetLoader]
   */
  constructor(assetLoader = null) {
    this.assetLoader = assetLoader;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import("./screens.js").UiButton} button
   * @param {boolean} pressed
   */
  draw(ctx, button, pressed) {
    const style = button.style ?? UiButtonStyle.RED;
    const sprites = BUTTON_SPRITE_IDS[style];
    const spriteId = pressed ? sprites.pressed : sprites.normal;
    const image = this.assetLoader?.getImage(spriteId);
    const bounds = this._getDrawBounds(button, style, pressed);

    if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
      ctx.drawImage(
        image,
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height,
      );
    } else {
      this._drawFallback(ctx, button, style, pressed, bounds);
    }

    if (button.label) {
      this._drawLabel(ctx, button, pressed);
    }
  }

  /**
   * @param {import("./screens.js").UiButton} button
   * @param {string} style
   * @param {boolean} pressed
   * @returns {{ x: number, y: number, width: number, height: number }}
   * @private
   */
  _getDrawBounds(button, style, pressed) {
    const pressOffsetY = pressed ? CONFIG.UI_BUTTON_PRESS_OFFSET_Y : 0;
    const styleScale =
      style === UiButtonStyle.RED ? CONFIG.UI_BUTTON_RED_DRAW_SCALE : 1;
    const width = button.width * styleScale;
    const height = button.height * styleScale;
    const offsetX =
      style === UiButtonStyle.RED
        ? button.width * CONFIG.UI_BUTTON_RED_OFFSET_X_RATIO
        : 0;

    return {
      x: button.x + (button.width - width) / 2 + offsetX,
      y: button.y + pressOffsetY + (button.height - height) / 2,
      width,
      height,
    };
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import("./screens.js").UiButton} button
   * @param {string} style
   * @param {boolean} pressed
   * @param {{ x: number, y: number, width: number, height: number }} bounds
   * @private
   */
  _drawFallback(ctx, button, style, pressed, bounds) {
    ctx.fillStyle = FALLBACK_COLORS[style] ?? CONFIG.COLORS.PLAYER;
    ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

    ctx.strokeStyle = pressed
      ? CONFIG.COLORS.UI_BUTTON_GLOW
      : button.glow
        ? CONFIG.COLORS.UI_BUTTON_GLOW
        : CONFIG.COLORS.UI_TEXT;
    ctx.lineWidth = pressed || button.glow ? 3 : 2;
    ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import("./screens.js").UiButton} button
   * @param {boolean} pressed
   * @private
   */
  _drawLabel(ctx, button, pressed) {
    const centerX = button.x + button.width / 2;
    const centerY =
      button.y +
      button.height / 2 +
      (pressed ? CONFIG.UI_BUTTON_PRESS_OFFSET_Y : 0);

    ctx.font = `bold ${CONFIG.UI_BUTTON_FONT_SIZE}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillText(button.label, centerX + 1, centerY + 1);

    ctx.fillStyle = pressed ? CONFIG.COLORS.UI_BUTTON_GLOW : CONFIG.COLORS.UI_TEXT;
    ctx.fillText(button.label, centerX, centerY);
    ctx.textBaseline = "alphabetic";
  }
}
