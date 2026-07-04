import { CONFIG, PLAYER_COLOR_TO_SPRITE, EnemyType, ItemType } from "../config.js";
import { Lanes } from "../world/lanes.js";
import { BackgroundRenderer } from "./backgroundRenderer.js";

/**
 * Canvas への描画を担当する。
 */
export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import("../assetLoader.js").AssetLoader} [assetLoader]
   */
  constructor(canvas, assetLoader = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.assetLoader = assetLoader;
    this.backgroundRenderer = new BackgroundRenderer(assetLoader);
  }

  resize() {
    this.canvas.width = CONFIG.CANVAS_WIDTH;
    this.canvas.height = CONFIG.CANVAS_HEIGHT;
  }

  /**
   * @param {number} scrollOffset
   */
  drawRoad(scrollOffset) {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    const shoulder = CONFIG.ROAD_SHOULDER_WIDTH;

    this.backgroundRenderer.draw(ctx, width, height, scrollOffset);

    ctx.fillStyle = CONFIG.COLORS.ROAD;
    ctx.fillRect(shoulder, 0, width - shoulder * 2, height);

    this.backgroundRenderer.drawAsphaltTexture(ctx, width, height, scrollOffset);
    this.backgroundRenderer.drawGuardrails(ctx, width, height, scrollOffset);
    this._drawLaneDividers(width, height, scrollOffset);
  }

  /** @private */
  _drawLaneDividers(width, height, scrollOffset) {
    const { ctx } = this;
    const dividers = Lanes.getDividerXs(width);
    const shoulder = CONFIG.ROAD_SHOULDER_WIDTH;
    const dashCycle = CONFIG.LANE_DASH_LENGTH + CONFIG.LANE_DASH_GAP;

    ctx.save();
    ctx.beginPath();
    ctx.rect(shoulder, 0, width - shoulder * 2, height);
    ctx.clip();

    ctx.strokeStyle = CONFIG.COLORS.LANE_LINE;
    ctx.lineWidth = CONFIG.LANE_LINE_WIDTH;
    ctx.lineCap = "butt";
    ctx.setLineDash([CONFIG.LANE_DASH_LENGTH, CONFIG.LANE_DASH_GAP]);
    ctx.lineDashOffset = -(scrollOffset % dashCycle);

    for (const x of dividers) {
      const alignedX = Math.round(x) + 0.5;
      ctx.beginPath();
      ctx.moveTo(alignedX, 0);
      ctx.lineTo(alignedX, height);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * @param {import("../entities/enemy.js").Enemy} enemy
   */
  drawEnemy(enemy) {
    const { canvas } = this;
    const centerX = enemy.getCenterX(canvas.width);
    const centerY = enemy.y;
    const spriteMultiplier = enemy.typeConfig.spriteDrawMultiplier ?? 1;
    const drawScale = CONFIG.ENEMY_SPRITE_SCALE * spriteMultiplier;
    const width = enemy.getDrawWidth(canvas.width) * drawScale;
    const height = enemy.height * drawScale;

    const drawn = this._drawSprite(enemy.spriteId, centerX, centerY, width, height);

    if (!drawn) {
      this._drawEnemyFallback(enemy, centerX, centerY, width, height);
    }
  }

  /**
   * @param {import("../entities/enemy.js").Enemy[]} enemies
   */
  drawEnemies(enemies) {
    for (const enemy of enemies) {
      this.drawEnemy(enemy);
    }
  }

  /**
   * @param {import("../entities/item.js").Item} item
   */
  drawItem(item) {
    const { canvas } = this;
    const centerX = item.getCenterX(canvas.width);
    const centerY = item.y;
    const width = item.getDrawWidth(canvas.width) * CONFIG.ITEM_SPRITE_SCALE;
    const height = item.height * CONFIG.ITEM_SPRITE_SCALE;

    const drawn = this._drawSprite(item.spriteId, centerX, centerY, width, height);

    if (!drawn) {
      this._drawItemFallback(item, centerX, centerY, width, height);
    }
  }

  /**
   * @param {import("../entities/item.js").Item[]} items
   */
  drawItems(items) {
    for (const item of items) {
      this.drawItem(item);
    }
  }

  /**
   * @param {import("../systems/pickupEffects.js").PickupEffectManager["effects"]} effects
   */
  drawPickupEffects(effects) {
    const { ctx } = this;

    for (const effect of effects) {
      const alpha = 1 - effect.elapsed / effect.duration;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = effect.color;
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(effect.text, effect.x, effect.y);
      ctx.restore();
    }
  }

  /**
   * @param {import("../entities/player.js").Player} player
   * @param {string} playerColor
   * @param {boolean} visible
   */
  drawPlayer(player, playerColor, visible = true) {
    if (!visible) {
      return;
    }

    const { canvas } = this;
    const centerX = player.getCenterX(canvas.width);
    const centerY = player.getCenterY(canvas.height);
    const laneWidth = Lanes.getLaneWidth(canvas.width);
    const width = laneWidth * CONFIG.PLAYER_WIDTH_RATIO * CONFIG.PLAYER_SPRITE_SCALE;
    const height = CONFIG.PLAYER_HEIGHT * CONFIG.PLAYER_SPRITE_SCALE;
    const spriteId = PLAYER_COLOR_TO_SPRITE[playerColor] ?? "sports_red";

    const drawn = this._drawSprite(spriteId, centerX, centerY, width, height);

    if (!drawn) {
      this._drawPlayerFallback(centerX, centerY, width, height);
    }
  }

  /**
   * @param {{
   *   score: number,
   *   highScore: number,
   *   lives: number,
   *   labels: { score: string, hiScore: string, newBest: string },
   *   isBeatingHighScore: boolean,
   *   scorePulse: number,
   * }} data
   */
  drawScoreHud(data) {
    const { ctx, canvas } = this;
    const hudHeight = CONFIG.SCORE_HUD_HEIGHT;
    const paddingX = CONFIG.SCORE_HUD_PADDING_X;
    const baselineY = 8 + hudHeight - 6;

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(8, 8, canvas.width - 16, hudHeight);

    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    const lifeX = paddingX;

    ctx.fillStyle = CONFIG.COLORS.UI_HEART;
    ctx.fillText("❤", lifeX, baselineY);

    const heartWidth = ctx.measureText("❤").width;
    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.fillText(String(data.lives), lifeX + heartWidth + 4, baselineY);

    const pulseScale =
      1 + (data.scorePulse / CONFIG.SCORE_PULSE_DURATION) * 0.12;

    ctx.save();
    ctx.translate(canvas.width / 2, baselineY - 8);
    ctx.scale(pulseScale, pulseScale);
    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.textAlign = "center";
    ctx.fillText(`${data.labels.score} ${data.score}`, 0, 8);
    ctx.restore();

    if (data.isBeatingHighScore) {
      ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(data.labels.newBest, canvas.width / 2, baselineY - 20);
      ctx.font = "bold 16px sans-serif";
    }

    ctx.textAlign = "right";
    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.fillText(
      `${data.labels.hiScore} ${data.highScore}`,
      canvas.width - paddingX,
      baselineY,
    );
  }

  /**
   * @param {number} canvasWidth
   * @param {number} canvasHeight
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  static getPauseButtonBounds(canvasWidth, canvasHeight) {
    const size = CONFIG.PAUSE_BUTTON_SIZE;
    const margin = CONFIG.PAUSE_BUTTON_MARGIN;

    return {
      x: canvasWidth - margin - size - CONFIG.PAUSE_BUTTON_EXTRA_LEFT_OFFSET,
      y: canvasHeight - margin - size,
      width: size,
      height: size,
    };
  }

  /**
   * プレイ中のポーズボタン（画面右下）
   */
  drawPauseButton() {
    const { ctx, canvas } = this;
    const bounds = Renderer.getPauseButtonBounds(canvas.width, canvas.height);

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    ctx.strokeStyle = CONFIG.COLORS.UI_TEXT;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bounds.x + 0.5, bounds.y + 0.5, bounds.width - 1, bounds.height - 1);

    const barWidth = Math.max(4, bounds.width * 0.16);
    const barHeight = bounds.height * 0.42;
    const gap = bounds.width * 0.14;
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.fillRect(
      centerX - gap / 2 - barWidth,
      centerY - barHeight / 2,
      barWidth,
      barHeight,
    );
    ctx.fillRect(
      centerX + gap / 2,
      centerY - barHeight / 2,
      barWidth,
      barHeight,
    );
  }

  /**
   * @param {number} offsetX
   * @param {number} offsetY
   */
  beginScreenShake(offsetX, offsetY) {
    this.ctx.save();
    this.ctx.translate(offsetX, offsetY);
  }

  endScreenShake() {
    this.ctx.restore();
  }

  /**
   * @param {import("../systems/collisionEffects.js").CollisionEffectManager["explosions"]} explosions
   */
  drawCollisionExplosions(explosions) {
    const { ctx } = this;

    for (const explosion of explosions) {
      const progress = Math.min(1, explosion.elapsed / explosion.duration);
      const scale = 0.35 + progress * 0.95;
      const size = explosion.size * scale;
      const alpha =
        progress < 0.35
          ? progress / 0.35
          : Math.max(0, 1 - (progress - 0.35) / 0.65);

      const drawn = this._drawSprite(
        "explosion",
        explosion.x,
        explosion.y,
        size,
        size,
        alpha,
      );

      if (!drawn) {
        this._drawExplosionFallback(explosion.x, explosion.y, size, alpha);
      }
    }
  }

  /**
   * @param {number} alpha
   */
  drawCollisionFlash(alpha) {
    if (alpha <= 0) {
      return;
    }

    const { ctx, canvas } = this;
    ctx.fillStyle = `rgba(229, 57, 53, ${alpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  /**
   * @param {{ fps: number, scrollSpeed: number, lane: number, enemyCount: number, itemCount: number, status: string, difficultyStep: number }} info
   */
  drawDebugInfo(info) {
    const { ctx } = this;
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(8, 44, 140, 109);
    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.font = "12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`FPS ${info.fps.toFixed(0)}`, 14, 59);
    ctx.fillText(`Scroll ${info.scrollSpeed.toFixed(0)} px/s`, 14, 74);
    ctx.fillText(`Lane ${info.lane}`, 14, 89);
    ctx.fillText(`Enemies ${info.enemyCount}`, 14, 104);
    ctx.fillText(`Items ${info.itemCount}`, 14, 119);
    ctx.fillText(`Status ${info.status}`, 14, 134);
    ctx.fillText(`Diff Lv ${info.difficultyStep}`, 14, 149);
  }

  /**
   * @param {string} spriteId
   * @param {number} centerX
   * @param {number} centerY
   * @param {number} width
   * @param {number} height
   * @returns {boolean}
   * @private
   */
  _drawSprite(spriteId, centerX, centerY, width, height, alpha = 1) {
    const image = this.assetLoader?.getImage(spriteId);

    if (!image || image.naturalWidth === 0 || image.naturalHeight === 0) {
      return false;
    }

    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.drawImage(
      image,
      centerX - width / 2,
      centerY - height / 2,
      width,
      height,
    );
    this.ctx.restore();
    return true;
  }

  /**
   * @param {number} centerX
   * @param {number} centerY
   * @param {number} size
   * @param {number} alpha
   * @private
   */
  _drawExplosionFallback(centerX, centerY, size, alpha) {
    const { ctx } = this;
    const radius = size / 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ff9800";
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffeb3b";
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * @param {import("../entities/enemy.js").Enemy} enemy
   * @param {number} centerX
   * @param {number} centerY
   * @param {number} width
   * @param {number} height
   * @private
   */
  _drawEnemyFallback(enemy, centerX, centerY, width, height) {
    const { ctx } = this;
    const colors = {
      [EnemyType.KEI]: "#ffb74d",
      [EnemyType.SEDAN]: "#e53935",
      [EnemyType.TRUCK]: "#8d6e63",
    };

    ctx.fillStyle = colors[enemy.type] ?? CONFIG.COLORS.ENEMY;
    ctx.fillRect(centerX - width / 2, centerY - height / 2, width, height);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(centerX - width / 2, centerY - height / 2, width, height);
  }

  /**
   * @param {import("../entities/item.js").Item} item
   * @param {number} centerX
   * @param {number} centerY
   * @param {number} width
   * @param {number} height
   * @private
   */
  _drawItemFallback(item, centerX, centerY, width, height) {
    const { ctx } = this;
    const colors = {
      [ItemType.COIN]: "#ffca28",
      [ItemType.DIAMOND]: "#4fc3f7",
      [ItemType.HEART]: "#e53935",
    };

    ctx.fillStyle = colors[item.type] ?? CONFIG.COLORS.UI_ACCENT;
    ctx.beginPath();
    ctx.arc(centerX, centerY, Math.min(width, height) / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  /**
   * @param {number} centerX
   * @param {number} centerY
   * @param {number} width
   * @param {number} height
   * @private
   */
  _drawPlayerFallback(centerX, centerY, width, height) {
    const { ctx } = this;
    const halfBottomWidth = width / 2;
    const halfTopWidth = halfBottomWidth * CONFIG.PLAYER_TOP_WIDTH_RATIO;
    const halfHeight = height / 2;

    ctx.fillStyle = CONFIG.COLORS.PLAYER;
    ctx.beginPath();
    ctx.moveTo(centerX - halfTopWidth, centerY - halfHeight);
    ctx.lineTo(centerX + halfTopWidth, centerY - halfHeight);
    ctx.lineTo(centerX + halfBottomWidth, centerY + halfHeight);
    ctx.lineTo(centerX - halfBottomWidth, centerY + halfHeight);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}
