import {
  CONFIG,
  GameState,
  Language,
  UI_BUTTON_STYLE_BY_ACTION,
  PLAYER_COLOR_OPTIONS,
  PLAYER_COLOR_UI_ACTIONS,
  PLAYER_COLOR_SWATCH,
  PLAYER_COLOR_TO_SPRITE,
} from "../config.js";
import { UiButtonRenderer } from "./uiButtonRenderer.js";

/** UI ボタンが発火するアクション */
export const UiAction = {
  START: "start",
  INSTRUCTIONS: "instructions",
  OPTIONS: "options",
  ABOUT: "about",
  BACK_TITLE: "back_title",
  RETRY: "retry",
  RESUME: "resume",
  PAUSE_TOGGLE: "pause_toggle",
  TOGGLE_LANGUAGE: "toggle_language",
  SET_COLOR_RED: "set_color_red",
  SET_COLOR_BLUE: "set_color_blue",
  SET_COLOR_GREEN: "set_color_green",
  SET_COLOR_YELLOW: "set_color_yellow",
  SET_COLOR_WHITE: "set_color_white",
  TOGGLE_MUSIC: "toggle_music",
  TOGGLE_SFX: "toggle_sfx",
  OPEN_LINK_NOTE: "open_link_note",
  OPEN_LINK_X: "open_link_x",
  OPEN_LINK_GITHUB: "open_link_github",
};

/**
 * @typedef {Object} UiButton
 * @property {number} x
 * @property {number} y
 * @property {number} width
 * @property {number} height
 * @property {string} label
 * @property {string} action
 * @property {string} [style]
 * @property {boolean} [glow]
 */

/**
 * @typedef {import("../storage.js").GameSettings} GameSettings
 */

/**
 * 各画面の UI 描画とヒットテスト。
 */
export class ScreenUI {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {import("../i18n.js").I18n} i18n
   * @param {import("../assetLoader.js").AssetLoader} [assetLoader]
   * @param {string | null} [pressedAction]
   * @param {GameSettings | null} [settings]
   */
  constructor(ctx, width, height, i18n, assetLoader = null, pressedAction = null, settings = null) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.i18n = i18n;
    this.assetLoader = assetLoader;
    this.pressedAction = pressedAction;
    this.settings = settings;
    this.buttonRenderer = new UiButtonRenderer(assetLoader);
  }

  /**
   * @param {string} state
   * @returns {UiButton[]}
   */
  getButtons(state) {
    const t = (key) => this.i18n.t(key);

    switch (state) {
      case GameState.TITLE: {
        const layout = this._menuButtonLayout(CONFIG.UI_BUTTON_GAP_TITLE);
        const startY = this.height * CONFIG.TITLE_MENU_START_Y_RATIO;

        return [
          this._menuButton(layout, 0, t("menu_start"), UiAction.START, startY),
          this._menuButton(layout, 1, t("menu_how_to_play"), UiAction.INSTRUCTIONS, startY),
          this._menuButton(layout, 2, t("menu_options"), UiAction.OPTIONS, startY),
          this._menuButton(layout, 3, t("menu_about"), UiAction.ABOUT, startY),
          this._languageButton(),
        ];
      }
      case GameState.INSTRUCTIONS: {
        const layout = this._menuButtonLayout(CONFIG.UI_BUTTON_GAP_COMPACT);
        const startY = this.height * CONFIG.INSTRUCTIONS_BUTTON_START_Y_RATIO;

        return [
          this._menuButton(layout, 0, t("menu_start"), UiAction.START, startY),
          this._menuButton(layout, 1, t("back_title"), UiAction.BACK_TITLE, startY),
        ];
      }
      case GameState.OPTIONS:
        return this._getOptionsButtons();
      case GameState.ABOUT:
        return this._getAboutButtons();
      case GameState.GAME_OVER: {
        const layout = this._menuButtonLayout(CONFIG.UI_BUTTON_GAP_COMPACT);
        const startY = this.height * CONFIG.GAME_OVER_BUTTON_START_Y_RATIO;

        return [
          this._menuButton(layout, 0, t("retry"), UiAction.RETRY, startY),
          this._menuButton(layout, 1, t("return_title"), UiAction.BACK_TITLE, startY),
        ];
      }
      case GameState.PAUSED: {
        const layout = this._menuButtonLayout(CONFIG.UI_BUTTON_GAP_COMPACT);
        const startY = this.height * CONFIG.PAUSE_BUTTON_START_Y_RATIO;

        return [
          this._menuButton(layout, 0, t("resume"), UiAction.RESUME, startY),
          this._menuButton(layout, 1, t("return_title"), UiAction.BACK_TITLE, startY),
        ];
      }
      default:
        return [];
    }
  }

  /**
   * @param {number} highScore
   */
  drawTitle(highScore) {
    const { ctx, width, height, i18n } = this;
    const bg = this._getTitleBackground();

    if (bg) {
      ctx.drawImage(bg, 0, 0, width, height);
    } else {
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
      ctx.textAlign = "center";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText("LANE RACER", width / 2, height * 0.22);
    }

    this._drawHiScorePanel(highScore, i18n.t("hi_score"));

    this._drawLanguageIndicator();
    this._drawButtons(this.getButtons(GameState.TITLE));
  }

  drawInstructions() {
    const { ctx, width, height, i18n } = this;
    const t = (key) => i18n.t(key);

    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.textAlign = "center";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(t("menu_how_to_play"), width / 2, height * CONFIG.INSTRUCTIONS_TITLE_Y_RATIO);

    const sections = [
      { title: t("controls"), lines: [
        `${t("tap_left")}：${t("move_left")}`,
        `${t("tap_right")}：${t("move_right")}`,
        t("keyboard"),
      ]},
      { title: t("items"), lines: [
        `${t("coin")}：${t("coin_desc")}`,
        `${t("diamond")}：${t("diamond_desc")}`,
        `${t("heart")}：${t("heart_desc")}`,
      ]},
      { title: t("score"), lines: [t("score_desc")] },
      { title: t("rules"), lines: [
        t("rule_hit"),
        t("rule_gameover"),
      ]},
    ];

    ctx.font = "13px sans-serif";
    ctx.textAlign = "left";
    let y = height * CONFIG.INSTRUCTIONS_CONTENT_START_Y_RATIO;

    for (const section of sections) {
      ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(section.title, 24, y);
      y += 20;

      ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
      ctx.font = "12px sans-serif";

      for (const line of section.lines) {
        ctx.fillText(line, 28, y);
        y += 18;
      }

      y += 8;
    }

    this._drawButtons(this.getButtons(GameState.INSTRUCTIONS));
  }

  /**
   * @param {GameSettings} settings
   */
  drawOptions(settings) {
    const { ctx, width, height, i18n } = this;
    const t = (key) => i18n.t(key);

    this._drawMenuOverlay();

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.textAlign = "center";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(t("menu_options"), width / 2, height * 0.12);

    const startY = height * CONFIG.OPTIONS_START_Y_RATIO;
    const labelX = 24;
    const rowGap = CONFIG.OPTIONS_ROW_GAP;

    ctx.textAlign = "left";
    ctx.font = "bold 14px sans-serif";
    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.fillText(t("player_color"), labelX, startY);

    this._drawColorSwatches(settings.playerColor, startY + 18);

    const musicY =
      startY + rowGap + height * CONFIG.OPTIONS_MUSIC_EXTRA_Y_RATIO;
    const sfxY =
      startY + rowGap * 2 + height * CONFIG.OPTIONS_SFX_EXTRA_Y_RATIO;
    const toggleX = this._getOptionsToggleX();

    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.fillText(t("music"), labelX, musicY);
    this._drawToggleValue(toggleX, musicY - 14, settings.musicEnabled);

    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.textAlign = "left";
    ctx.fillText(t("sound_effect"), labelX, sfxY);
    this._drawToggleValue(toggleX, sfxY - 14, settings.sfxEnabled);

    this._drawButtons(this.getButtons(GameState.OPTIONS));
  }

  drawCountdown(label) {
    const { ctx, width, height } = this;

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `bold ${CONFIG.COUNTDOWN_FONT_SIZE}px sans-serif`;
    ctx.fillText(label, width / 2, height * CONFIG.COUNTDOWN_Y_RATIO);
    ctx.textBaseline = "alphabetic";
  }

  drawPause() {
    const { ctx, width, height, i18n } = this;

    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.textAlign = "center";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(i18n.t("pause"), width / 2, height * 0.32);

    this._drawButtons(this.getButtons(GameState.PAUSED));
  }

  drawAbout() {
    const { ctx, width, height, i18n } = this;
    const t = (key) => i18n.t(key);

    this._drawMenuOverlay();

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.textAlign = "center";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(t("menu_about"), width / 2, height * CONFIG.ABOUT_TITLE_Y_RATIO);

    let y = height * CONFIG.ABOUT_SECTION_START_Y_RATIO;
    const bodyX = (width - CONFIG.ABOUT_BODY_MAX_WIDTH) / 2;

    y = this._drawSectionTitle(t("developer"), y);
    y = this._drawWrappedBody(t("developer_name"), bodyX, y);

    y += 8;
    y = this._drawSectionTitle(t("about_project"), y);
    y = this._drawWrappedBody(t("about_project_body"), bodyX, y);

    y += 8;
    y = this._drawSectionTitle(t("links"), y);
    y = this._drawWrappedBody(t("links_body"), bodyX, y);

    this._drawButtons(this.getButtons(GameState.ABOUT));
  }

  /**
   * @param {{
   *   score: number,
   *   survivalScore: number,
   *   itemBonus: number,
   *   highScore: number,
   *   isNewHighScore: boolean,
   *   labels: {
   *     score: string,
   *     hiScore: string,
   *     survival: string,
   *     items: string,
   *     total: string,
   *     newRecord: string,
   *   },
   * }} data
   */
  drawGameOver(data) {
    const { ctx, width, height, i18n } = this;

    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.textAlign = "center";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(i18n.t("game_over"), width / 2, height * 0.28);

    ctx.font = "bold 16px sans-serif";
    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.fillText(
      `${data.labels.survival}  ${data.survivalScore}`,
      width / 2,
      height * 0.36,
    );
    ctx.fillText(
      `${data.labels.items}  ${data.itemBonus}`,
      width / 2,
      height * 0.41,
    );

    ctx.font = "bold 22px sans-serif";
    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.fillText(
      `${data.labels.total}  ${data.score}`,
      width / 2,
      height * 0.48,
    );

    ctx.font = "bold 18px sans-serif";
    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.fillText(
      `${data.labels.hiScore}  ${data.highScore}`,
      width / 2,
      height * 0.55,
    );

    if (data.isNewHighScore) {
      ctx.font = "bold 16px sans-serif";
      ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
      ctx.fillText(data.labels.newRecord, width / 2, height * 0.61);
    }

    this._drawButtons(this.getButtons(GameState.GAME_OVER));
  }

  /**
   * @param {UiButton[]} buttons
   * @param {number} x
   * @param {number} y
   * @returns {string | null}
   */
  static hitTest(buttons, x, y) {
    for (const button of buttons) {
      if (
        x >= button.x &&
        x <= button.x + button.width &&
        y >= button.y &&
        y <= button.y + button.height
      ) {
        return button.action;
      }
    }

    return null;
  }

  /**
   * @returns {UiButton[]}
   * @private
   */
  _getOptionsButtons() {
    const buttons = [];
    const swatchSize = CONFIG.OPTIONS_COLOR_SWATCH_SIZE;
    const gap = CONFIG.OPTIONS_COLOR_SWATCH_GAP;
    const totalWidth =
      PLAYER_COLOR_OPTIONS.length * swatchSize +
      (PLAYER_COLOR_OPTIONS.length - 1) * gap;
    const startX = (this.width - totalWidth) / 2;
    const swatchY = this.height * CONFIG.OPTIONS_START_Y_RATIO + 18;
    const rowGap = CONFIG.OPTIONS_ROW_GAP;
    const toggleW = CONFIG.OPTIONS_TOGGLE_WIDTH;
    const toggleH = CONFIG.OPTIONS_TOGGLE_HEIGHT;
    const toggleX = this._getOptionsToggleX();
    const musicY =
      this.height * CONFIG.OPTIONS_START_Y_RATIO +
      rowGap +
      this.height * CONFIG.OPTIONS_MUSIC_EXTRA_Y_RATIO -
      14;
    const sfxY =
      this.height * CONFIG.OPTIONS_START_Y_RATIO +
      rowGap * 2 +
      this.height * CONFIG.OPTIONS_SFX_EXTRA_Y_RATIO -
      14;

    PLAYER_COLOR_OPTIONS.forEach((color, index) => {
      buttons.push({
        x: startX + index * (swatchSize + gap),
        y: swatchY,
        width: swatchSize,
        height: swatchSize,
        label: "",
        action: PLAYER_COLOR_UI_ACTIONS[color],
      });
    });

    buttons.push({
      x: toggleX,
      y: musicY,
      width: toggleW,
      height: toggleH,
      label: "",
      action: UiAction.TOGGLE_MUSIC,
    });

    buttons.push({
      x: toggleX,
      y: sfxY,
      width: toggleW,
      height: toggleH,
      label: "",
      action: UiAction.TOGGLE_SFX,
    });

    const layout = this._menuButtonLayout(CONFIG.UI_BUTTON_GAP_COMPACT);
    buttons.push(
      this._menuButton(
        layout,
        0,
        this.i18n.t("back_title"),
        UiAction.BACK_TITLE,
        this.height * CONFIG.OPTIONS_BACK_Y_RATIO,
      ),
    );

    return buttons;
  }

  /**
   * @returns {UiButton[]}
   * @private
   */
  _getAboutButtons() {
    const buttons = [];
    const linkHeight = CONFIG.ABOUT_LINK_ROW_HEIGHT;
    const linkWidth = CONFIG.ABOUT_BODY_MAX_WIDTH;
    const linkX = (this.width - linkWidth) / 2;
    let linkY = this.height * 0.72;

    const linkEntries = [
      { key: "note", label: this.i18n.t("link_note"), action: UiAction.OPEN_LINK_NOTE },
      { key: "x", label: this.i18n.t("link_x"), action: UiAction.OPEN_LINK_X },
      {
        key: "github",
        label: this.i18n.t("link_github"),
        action: UiAction.OPEN_LINK_GITHUB,
      },
    ];

    for (const entry of linkEntries) {
      const url = CONFIG.ABOUT_LINKS[entry.key];

      if (!url || url === "#") {
        continue;
      }

      buttons.push({
        x: linkX,
        y: linkY,
        width: linkWidth,
        height: linkHeight,
        label: entry.label,
        action: entry.action,
        style: UI_BUTTON_STYLE_BY_ACTION[UiAction.BACK_TITLE],
      });
      linkY += linkHeight + 6;
    }

    const layout = this._menuButtonLayout(CONFIG.UI_BUTTON_GAP_COMPACT);
    buttons.push(
      this._menuButton(
        layout,
        0,
        this.i18n.t("back_title"),
        UiAction.BACK_TITLE,
        this.height * CONFIG.ABOUT_BACK_Y_RATIO,
      ),
    );

    return buttons;
  }

  /**
   * オプション画面の ON/OFF トグル左端 X
   * @returns {number}
   * @private
   */
  _getOptionsToggleX() {
    const toggleW = CONFIG.OPTIONS_TOGGLE_WIDTH;
    return (
      this.width -
      24 -
      toggleW * (1 + CONFIG.OPTIONS_TOGGLE_SHIFT_LEFT_RATIO)
    );
  }

  /** @private */
  _drawMenuOverlay() {
    const { ctx, width, height } = this;
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * @param {string} selectedColor
   * @param {number} y
   * @private
   */
  _drawColorSwatches(selectedColor, y) {
    const { ctx } = this;
    const swatchSize = CONFIG.OPTIONS_COLOR_SWATCH_SIZE;
    const gap = CONFIG.OPTIONS_COLOR_SWATCH_GAP;
    const totalWidth =
      PLAYER_COLOR_OPTIONS.length * swatchSize +
      (PLAYER_COLOR_OPTIONS.length - 1) * gap;
    const startX = (this.width - totalWidth) / 2;

    for (let index = 0; index < PLAYER_COLOR_OPTIONS.length; index += 1) {
      const color = PLAYER_COLOR_OPTIONS[index];
      const x = startX + index * (swatchSize + gap);
      const spriteId = PLAYER_COLOR_TO_SPRITE[color];
      const image = this.assetLoader?.getImage(spriteId);

      if (image && image.naturalWidth > 0) {
        ctx.drawImage(image, x, y, swatchSize, swatchSize);
      } else {
        ctx.fillStyle = PLAYER_COLOR_SWATCH[color] ?? CONFIG.COLORS.UI_TEXT;
        ctx.fillRect(x, y, swatchSize, swatchSize);
      }

      if (color === selectedColor) {
        ctx.strokeStyle = CONFIG.COLORS.UI_BUTTON_GLOW;
        ctx.lineWidth = 3;
      } else {
        ctx.strokeStyle = CONFIG.COLORS.UI_TEXT;
        ctx.lineWidth = 1.5;
      }

      ctx.strokeRect(x + 0.5, y + 0.5, swatchSize - 1, swatchSize - 1);
    }
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {boolean} enabled
   * @private
   */
  _drawToggleValue(x, y, enabled) {
    const { ctx } = this;
    const w = CONFIG.OPTIONS_TOGGLE_WIDTH;
    const h = CONFIG.OPTIONS_TOGGLE_HEIGHT;
    const prevAlign = ctx.textAlign;
    const prevBaseline = ctx.textBaseline;

    ctx.fillStyle = enabled ? "rgba(76, 175, 80, 0.35)" : "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = CONFIG.COLORS.UI_TEXT;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      enabled ? this.i18n.t("on") : this.i18n.t("off"),
      x + w / 2,
      y + h / 2,
    );
    ctx.textAlign = prevAlign;
    ctx.textBaseline = prevBaseline;
  }

  /**
   * @param {string} title
   * @param {number} y
   * @returns {number}
   * @private
   */
  _drawSectionTitle(title, y) {
    const { ctx } = this;
    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(title, 24, y);
    return y + 20;
  }

  /**
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @returns {number}
   * @private
   */
  _drawWrappedBody(text, x, y) {
    const { ctx } = this;
    const maxWidth = CONFIG.ABOUT_BODY_MAX_WIDTH;
    const lineHeight = CONFIG.ABOUT_BODY_LINE_HEIGHT;
    const paragraphs = text.split("\n");

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.font = "12px sans-serif";
    ctx.textAlign = "left";

    let cursorY = y;

    for (const paragraph of paragraphs) {
      if (paragraph.length === 0) {
        cursorY += lineHeight;
        continue;
      }

      const lines = this._wrapText(paragraph, maxWidth);

      for (const line of lines) {
        ctx.fillText(line, x, cursorY);
        cursorY += lineHeight;
      }

      cursorY += 6;
    }

    return cursorY;
  }

  /**
   * @param {string} text
   * @param {number} maxWidth
   * @returns {string[]}
   * @private
   */
  _wrapText(text, maxWidth) {
    if (/\s/.test(text)) {
      return this._wrapTextByWords(text, maxWidth);
    }

    const { ctx } = this;
    const lines = [];
    let current = "";

    for (const char of text) {
      const next = current + char;
      const width = ctx.measureText(next).width;

      if (width > maxWidth && current.length > 0) {
        lines.push(current);
        current = char;
      } else {
        current = next;
      }
    }

    if (current.length > 0) {
      lines.push(current);
    }

    return lines;
  }

  /**
   * 英語など空白区切りテキストを単語単位で折り返す
   * @param {string} text
   * @param {number} maxWidth
   * @returns {string[]}
   * @private
   */
  _wrapTextByWords(text, maxWidth) {
    const { ctx } = this;
    const lines = [];
    const words = text.split(/\s+/);
    let current = "";

    for (const word of words) {
      const candidate = current.length === 0 ? word : `${current} ${word}`;

      if (ctx.measureText(candidate).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }

    if (current.length > 0) {
      lines.push(current);
    }

    return lines;
  }

  /** @private */
  _drawLanguageIndicator() {
    const { ctx, i18n } = this;
    const isJa = i18n.language === Language.JA;
    const layout = this._getLanguageToggleBounds();

    ctx.font = layout.font;
    ctx.textBaseline = "middle";

    let x = layout.startX;

    ctx.textAlign = "left";
    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.fillText(layout.globe, x, layout.centerY);
    x += layout.globeWidth + layout.gapAfterGlobe;

    x = this._drawLanguageSegment(
      ctx,
      layout.jaLabel,
      x,
      layout.centerY,
      layout.jaWidth,
      layout.paddingX,
      layout.boxHeight,
      isJa,
    );
    x += layout.gapAroundLabel;

    ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    ctx.fillText(layout.separator, x, layout.centerY);
    x += layout.sepWidth + layout.gapAroundLabel;

    this._drawLanguageSegment(
      ctx,
      layout.enLabel,
      x,
      layout.centerY,
      layout.enWidth,
      layout.paddingX,
      layout.boxHeight,
      !isJa,
    );
  }

  /**
   * 言語切替表示のレイアウト計算（描画・ヒットテスト共通）
   * @private
   */
  _getLanguageToggleBounds() {
    const jaLabel = CONFIG.LANGUAGE_SWITCH_LABEL_JA;
    const enLabel = CONFIG.LANGUAGE_SWITCH_LABEL_EN;
    const separator = CONFIG.LANGUAGE_SWITCH_SEPARATOR;
    const globe = CONFIG.LANGUAGE_SWITCH_GLOBE;
    const fontSize = CONFIG.LANGUAGE_SWITCH_FONT_SIZE;
    const font = `bold ${fontSize}px sans-serif`;
    const paddingX = 5;
    const boxHeight = 20;
    const centerY = 20;
    const rightMargin = 10;
    const gapAfterGlobe = CONFIG.LANGUAGE_SWITCH_GAP_AFTER_GLOBE;
    const gapAroundLabel = CONFIG.LANGUAGE_SWITCH_GAP_AROUND_LABEL;

    this.ctx.font = font;

    const globeWidth = this.ctx.measureText(globe).width;
    const jaWidth = this.ctx.measureText(jaLabel).width;
    const sepWidth = this.ctx.measureText(separator).width;
    const enWidth = this.ctx.measureText(enLabel).width;
    const totalWidth =
      globeWidth +
      gapAfterGlobe +
      jaWidth +
      gapAroundLabel +
      sepWidth +
      gapAroundLabel +
      enWidth;
    const startX = this.width - rightMargin - totalWidth;

    return {
      jaLabel,
      enLabel,
      separator,
      globe,
      jaWidth,
      enWidth,
      sepWidth,
      globeWidth,
      gapAfterGlobe,
      gapAroundLabel,
      startX,
      centerY,
      paddingX,
      boxHeight,
      font,
      hitArea: {
        x: startX - 4,
        y: centerY - boxHeight / 2 - 3,
        width: totalWidth + 8,
        height: boxHeight + 6,
      },
    };
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} label
   * @param {number} x
   * @param {number} y
   * @param {number} textWidth
   * @param {number} paddingX
   * @param {number} boxHeight
   * @param {boolean} selected
   * @returns {number} 次の描画開始 X
   * @private
   */
  _drawLanguageSegment(ctx, label, x, y, textWidth, paddingX, boxHeight, selected) {
    if (selected) {
      ctx.fillStyle = CONFIG.COLORS.LANGUAGE_SWITCH_BG_SELECTED;
      ctx.fillRect(
        x - paddingX,
        y - boxHeight / 2,
        textWidth + paddingX * 2,
        boxHeight,
      );
      ctx.fillStyle = CONFIG.COLORS.LANGUAGE_SWITCH_TEXT_SELECTED;
    } else {
      ctx.fillStyle = CONFIG.COLORS.UI_TEXT;
    }

    ctx.textAlign = "left";
    ctx.fillText(label, x, y);
    return x + textWidth;
  }

  /**
   * @returns {UiButton}
   * @private
   */
  _languageButton() {
    const bounds = this._getLanguageToggleBounds();

    return {
      x: bounds.hitArea.x,
      y: bounds.hitArea.y,
      width: bounds.hitArea.width,
      height: bounds.hitArea.height,
      label: "",
      action: UiAction.TOGGLE_LANGUAGE,
    };
  }

  /**
   * @returns {HTMLImageElement | null}
   * @private
   */
  _getTitleBackground() {
    return this.assetLoader?.getImage("title_background") ?? null;
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {string} label
   * @param {string} action
   * @param {boolean} [glow]
   * @private
   */
  _button(x, y, width, height, label, action, glow = false) {
    return {
      x,
      y,
      width,
      height,
      label,
      action,
      style: UI_BUTTON_STYLE_BY_ACTION[action],
      glow,
    };
  }

  /**
   * @param {number} [gap]
   * @returns {{ bw: number, bh: number, gap: number, cx: number }}
   * @private
   */
  _menuButtonLayout(gap = CONFIG.UI_BUTTON_GAP_TITLE) {
    const bw = CONFIG.UI_BUTTON_WIDTH;
    const bh = CONFIG.UI_BUTTON_HEIGHT;
    const cx = this.width / 2 - bw / 2;

    return { bw, bh, gap, cx };
  }

  /**
   * @param {{ bw: number, bh: number, gap: number, cx: number }} layout
   * @param {number} index
   * @param {string} label
   * @param {string} action
   * @param {number} [startY] 先頭ボタンの Y 座標（px）
   * @private
   */
  _menuButton(layout, index, label, action, startY = this.height * CONFIG.TITLE_MENU_START_Y_RATIO) {
    const y = startY + index * (layout.bh + layout.gap);

    return this._button(layout.cx, y, layout.bw, layout.bh, label, action);
  }

  /**
   * @param {number} highScore
   * @param {string} label
   * @private
   */
  _drawHiScorePanel(highScore, label) {
    const { ctx, width, height } = this;
    const panelW = CONFIG.TITLE_HI_SCORE_PANEL_WIDTH;
    const panelH = CONFIG.TITLE_HI_SCORE_PANEL_HEIGHT;
    const panelX = width / 2 - panelW / 2;
    const panelY = height * CONFIG.TITLE_HI_SCORE_Y_RATIO;

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(panelX, panelY, panelW, panelH);

    ctx.strokeStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW - 1, panelH - 1);

    ctx.fillStyle = CONFIG.COLORS.UI_ACCENT;
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${label}  ${highScore}`, width / 2, panelY + panelH / 2);
    ctx.textBaseline = "alphabetic";
  }

  /** @param {UiButton[]} buttons @private */
  _drawButtons(buttons) {
    for (const button of buttons) {
      if (button.action === UiAction.TOGGLE_LANGUAGE) {
        continue;
      }

      if (
        button.action === UiAction.TOGGLE_MUSIC ||
        button.action === UiAction.TOGGLE_SFX ||
        button.action.startsWith("set_color_")
      ) {
        continue;
      }

      if (!button.label) {
        continue;
      }

      const pressed = this.pressedAction === button.action;
      this.buttonRenderer.draw(this.ctx, button, pressed);
    }
  }
}
