import { CONFIG } from "../config.js";

/**
 * 道路の外側・空・遠近景をパララックス描画する。
 * 画像が無い場合は Canvas の図形でフォールバックする。
 */
export class BackgroundRenderer {
  /**
   * @param {import("../assetLoader.js").AssetLoader} [assetLoader]
   */
  constructor(assetLoader = null) {
    this.assetLoader = assetLoader;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {number} scrollOffset
   */
  draw(ctx, width, height, scrollOffset) {
    this._drawSky(ctx, width, height);
    this._drawParallaxLayer(
      ctx,
      width,
      height,
      scrollOffset * CONFIG.BG_FAR_SPEED_RATIO,
      "bg_parallax_far",
      CONFIG.BG_BUILDING_FAR_CYCLE,
      CONFIG.COLORS.BG_BUILDING_FAR,
      0.55,
    );
    this._drawParallaxLayer(
      ctx,
      width,
      height,
      scrollOffset * CONFIG.BG_NEAR_SPEED_RATIO,
      "bg_parallax_near",
      CONFIG.BG_BUILDING_NEAR_CYCLE,
      CONFIG.COLORS.BG_BUILDING_NEAR,
      0.72,
    );
    this._drawSideScenery(
      ctx,
      width,
      height,
      scrollOffset * CONFIG.BG_SIDE_SCENERY_SPEED_RATIO,
    );
  }

  /**
   * 道路面上のアスファルト質感（レーン中央の横破線は使わない）
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {number} scrollOffset
   */
  drawAsphaltTexture(ctx, width, height, scrollOffset) {
    const shoulder = CONFIG.ROAD_SHOULDER_WIDTH;
    const roadLeft = shoulder;
    const roadWidth = width - shoulder * 2;
    const cycle = CONFIG.BG_ASPHALT_STRIPE_CYCLE;
    const offset = scrollOffset % cycle;

    ctx.save();
    ctx.beginPath();
    ctx.rect(roadLeft, 0, roadWidth, height);
    ctx.clip();

    ctx.fillStyle = `rgba(255, 255, 255, ${CONFIG.BG_ASPHALT_STRIPE_ALPHA})`;
    for (let y = -cycle + offset; y < height + cycle; y += cycle) {
      ctx.fillRect(roadLeft, y, roadWidth, 1);
    }

    ctx.fillStyle = `rgba(0, 0, 0, ${CONFIG.BG_ASPHALT_STRIPE_ALPHA})`;
    for (let y = -cycle + offset + cycle / 2; y < height + cycle; y += cycle) {
      ctx.fillRect(roadLeft, y, roadWidth, 1);
    }

    ctx.restore();
  }

  /**
   * 道路脇のガードレール（斜線がスクロールに連動）
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {number} scrollOffset
   */
  drawGuardrails(ctx, width, height, scrollOffset) {
    const shoulder = CONFIG.ROAD_SHOULDER_WIDTH;
    const railWidth = 4;
    const cycle = CONFIG.ROAD_GUARDRAIL_STRIPE_CYCLE;
    const dash = CONFIG.ROAD_GUARDRAIL_STRIPE_LENGTH;
    const offset = scrollOffset % cycle;

    this._drawGuardrailColumn(ctx, shoulder - railWidth, height, railWidth, offset, cycle, dash);
    this._drawGuardrailColumn(
      ctx,
      width - shoulder,
      height,
      railWidth,
      offset,
      cycle,
      dash,
    );
  }

  /** @private */
  _drawSky(ctx, width, height) {
    const image = this.assetLoader?.getImage("bg_sky");

    if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
      ctx.drawImage(image, 0, 0, width, height);
      return;
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, CONFIG.COLORS.BG_SKY_TOP);
    gradient.addColorStop(1, CONFIG.COLORS.BG_SKY_BOTTOM);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * @private
   * @param {string} spriteId
   * @param {number} cycle
   * @param {string} fallbackColor
   * @param {number} heightRatio
   */
  _drawParallaxLayer(
    ctx,
    width,
    height,
    layerOffset,
    spriteId,
    cycle,
    fallbackColor,
    heightRatio,
  ) {
    const image = this.assetLoader?.getImage(spriteId);

    if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
      this._drawTiledVerticalImage(ctx, image, width, height, layerOffset);
      return;
    }

    this._drawProceduralBuildings(ctx, width, height, layerOffset, cycle, fallbackColor, heightRatio);
  }

  /** @private */
  _drawTiledVerticalImage(ctx, image, width, height, offset) {
    const tileHeight = image.naturalHeight;
    let y = -(offset % tileHeight);

    while (y < height) {
      ctx.drawImage(image, 0, y, width, tileHeight);
      y += tileHeight;
    }
  }

  /**
   * @private
   * @param {number} heightRatio ビル高さの最大比率（0〜1）
   */
  _drawProceduralBuildings(ctx, width, height, offset, cycle, color, heightRatio) {
    const shoulder = CONFIG.ROAD_SHOULDER_WIDTH;
    const startY = -(offset % cycle);

    ctx.fillStyle = color;

    for (let y = startY; y < height + cycle; y += cycle) {
      this._fillBuildingBlock(ctx, 0, shoulder, y, cycle * 0.42, height * heightRatio * 0.35);
      this._fillBuildingBlock(
        ctx,
        width - shoulder,
        shoulder,
        y + cycle * 0.35,
        cycle * 0.5,
        height * heightRatio * 0.45,
      );
      this._fillBuildingBlock(
        ctx,
        0,
        shoulder * 0.85,
        y + cycle * 0.62,
        cycle * 0.28,
        height * heightRatio * 0.28,
      );
      this._fillBuildingBlock(
        ctx,
        width - shoulder * 0.9,
        shoulder * 0.8,
        y + cycle * 0.12,
        cycle * 0.32,
        height * heightRatio * 0.32,
      );
    }
  }

  /**
   * @private
   * @param {number} x
   * @param {number} blockWidth
   * @param {number} anchorY
   * @param {number} blockHeight
   * @param {number} buildingHeight
   */
  _fillBuildingBlock(ctx, x, blockWidth, anchorY, blockHeight, buildingHeight) {
    const top = anchorY + blockHeight - buildingHeight;
    ctx.fillRect(x, top, blockWidth, buildingHeight);
  }

  /** @private */
  _drawSideScenery(ctx, width, height, offset) {
    const shoulder = CONFIG.ROAD_SHOULDER_WIDTH;
    const cycle = 90;
    const startY = -(offset % cycle);

    ctx.fillStyle = CONFIG.COLORS.BG_GRASS;
    ctx.fillRect(0, 0, shoulder, height);
    ctx.fillRect(width - shoulder, 0, shoulder, height);

    ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
    for (let y = startY; y < height + cycle; y += cycle) {
      ctx.fillRect(2, y, shoulder - 4, 3);
      ctx.fillRect(width - shoulder + 2, y + cycle * 0.45, shoulder - 4, 3);
    }
  }

  /**
   * @private
   * @param {number} x
   * @param {number} height
   * @param {number} railWidth
   * @param {number} offset
   * @param {number} cycle
   * @param {number} dash
   */
  _drawGuardrailColumn(ctx, x, height, railWidth, offset, cycle, dash) {
    ctx.fillStyle = CONFIG.COLORS.BG_GUARDRAIL;
    ctx.fillRect(x, 0, railWidth, height);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, 0, railWidth, height);
    ctx.clip();

    ctx.strokeStyle = CONFIG.COLORS.BG_GUARDRAIL_STRIPE;
    ctx.lineWidth = 2;
    ctx.setLineDash([dash, cycle - dash]);
    ctx.lineDashOffset = -offset;

    const centerX = x + railWidth / 2;
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
    ctx.restore();
  }
}
