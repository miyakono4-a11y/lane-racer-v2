import { CONFIG, GameState, ItemType } from "./config.js";
import { CollisionSystem } from "./systems/collision.js";
import { DifficultyManager } from "./systems/difficulty.js";
import { Player } from "./entities/player.js";
import { Road } from "./world/road.js";
import { Renderer } from "./render/renderer.js";
import { ScoreManager } from "./systems/score.js";
import { ScreenUI, UiAction } from "./ui/screens.js";
import { StorageService } from "./storage.js";
import { EnemySpawner } from "./systems/spawner.js";
import { ItemSpawner } from "./systems/itemSpawner.js";
import { PickupEffectManager } from "./systems/pickupEffects.js";
import { CollisionEffectManager } from "./systems/collisionEffects.js";
import { LifeManager } from "./systems/life.js";
import { CountdownController } from "./systems/countdown.js";
import { AudioManager } from "./audio.js";
import { I18n } from "./i18n.js";

/**
 * ゲーム全体を統括するクラス。
 */
export class Game {
  /**
   * @param {Renderer} renderer
   * @param {import("./input.js").InputManager} inputManager
   * @param {import("./assetLoader.js").AssetLoader} assetLoader
   */
  constructor(renderer, inputManager, assetLoader) {
    this.renderer = renderer;
    this.input = inputManager;
    this.assetLoader = assetLoader;
    this.road = new Road();
    this.player = new Player();
    this.spawner = new EnemySpawner();
    this.itemSpawner = new ItemSpawner();
    this.pickupEffects = new PickupEffectManager();
    this.collisionEffects = new CollisionEffectManager();
    this.score = new ScoreManager();
    this.difficulty = new DifficultyManager();
    this.life = new LifeManager();
    this.countdown = new CountdownController();
    this.storage = new StorageService();
    this.audio = new AudioManager();
    this.settings = this.storage.loadSettings();
    this.i18n = new I18n(this.settings.language);
    this.audio.setMusicEnabled(this.settings.musicEnabled);
    this.audio.setSfxEnabled(this.settings.sfxEnabled);
    this.highScore = this.storage.getHighScore();
    this.isNewHighScore = false;
    this.state = GameState.TITLE;
    this.fps = 0;
    this._fpsAccumulator = 0;
    this._fpsFrameCount = 0;
    this._collisionPending = false;
    this._gameOverTimerMs = 0;
    this._scorePulseTimer = 0;
    this._fanfarePlayed = false;
    this._pressedUiAction = null;
    this._pressedUiTimer = 0;
    this._pendingUiAction = null;

    this.input.setCallbacks({
      onMoveLeft: () => {
        this.audio.resumeBgmIfBlocked();
        this.player.moveLeft();
      },
      onMoveRight: () => {
        this.audio.resumeBgmIfBlocked();
        this.player.moveRight();
      },
    });
    this.input.setUiClickHandler((x, y) => this._handleUiClick(x, y));
    this.input.setPauseHandler(() => this.togglePause());
    this.input.setPauseHitTest((x, y) => this._isPauseButtonHit(x, y));
    this._syncInputEnabled();
  }

  /**
   * @param {number} deltaTime
   */
  update(deltaTime) {
    if (CONFIG.DEBUG_MODE) {
      this._updateFps(deltaTime);
    }

    this._updatePressedUi(deltaTime);

    if (this._shouldAnimateRoad()) {
      this.road.update(deltaTime);
    }

    switch (this.state) {
      case GameState.TITLE:
      case GameState.INSTRUCTIONS:
      case GameState.OPTIONS:
      case GameState.ABOUT:
      case GameState.PAUSED:
        break;
      case GameState.COUNTDOWN:
        this._updateCountdown(deltaTime);
        break;
      case GameState.PLAYING:
        this._updatePlaying(deltaTime);
        break;
      case GameState.GAME_OVER:
        break;
    }
  }

  render() {
    const shake = this.collisionEffects.getScreenShakeOffset();
    const flashAlpha = this.collisionEffects.getFlashAlpha();

    this.renderer.beginScreenShake(shake.x, shake.y);
    this.renderer.drawRoad(this.road.scrollOffset);

    if (this.state === GameState.COUNTDOWN) {
      this.renderer.drawPlayer(
        this.player,
        this.settings.playerColor,
        this.life.isPlayerVisible,
      );
    } else if (
      this.state === GameState.PLAYING ||
      this.state === GameState.PAUSED ||
      this.state === GameState.GAME_OVER
    ) {
      this.renderer.drawEnemies(this.spawner.enemies);
      this.renderer.drawItems(this.itemSpawner.items);
      this.renderer.drawPlayer(
        this.player,
        this.settings.playerColor,
        this.life.isPlayerVisible,
      );
      this.renderer.drawPickupEffects(this.pickupEffects.effects);
      this.renderer.drawCollisionExplosions(this.collisionEffects.explosions);
    }

    this.renderer.endScreenShake();

    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED || this._collisionPending) {
      const displayScore = this.score.displayScore;
      const isBeatingHighScore = displayScore > this.highScore;

      this.renderer.drawScoreHud({
        score: displayScore,
        highScore: Math.max(this.highScore, displayScore),
        lives: this.life.lives,
        labels: {
          score: this.i18n.t("score_label"),
          hiScore: this.i18n.t("hi_score"),
          newBest: this.i18n.t("new_best"),
        },
        isBeatingHighScore,
        scorePulse: this._scorePulseTimer,
      });
    }

    if (this.state === GameState.PLAYING) {
      this.renderer.drawPauseButton();
    }

    if (flashAlpha > 0) {
      this.renderer.drawCollisionFlash(flashAlpha);
    }

    const screenUi = new ScreenUI(
      this.renderer.ctx,
      this.renderer.canvas.width,
      this.renderer.canvas.height,
      this.i18n,
      this.assetLoader,
      this._pressedUiAction,
      this.settings,
    );

    if (this.state === GameState.TITLE) {
      screenUi.drawTitle(this.highScore);
    }

    if (this.state === GameState.INSTRUCTIONS) {
      screenUi.drawInstructions();
    }

    if (this.state === GameState.OPTIONS) {
      screenUi.drawOptions(this.settings);
    }

    if (this.state === GameState.ABOUT) {
      screenUi.drawAbout();
    }

    if (this.state === GameState.COUNTDOWN) {
      const labelKey = this.countdown.currentLabelKey;

      if (labelKey !== null) {
        screenUi.drawCountdown(this.i18n.t(labelKey));
      }
    }

    if (this.state === GameState.PAUSED) {
      screenUi.drawPause();
    }

    if (this.state === GameState.GAME_OVER) {
      screenUi.drawGameOver({
        score: this.score.displayScore,
        survivalScore: this.score.displaySurvivalScore,
        itemBonus: this.score.displayItemBonus,
        highScore: this.highScore,
        isNewHighScore: this.isNewHighScore,
        labels: {
          score: this.i18n.t("score_label"),
          hiScore: this.i18n.t("hi_score"),
          survival: this.i18n.t("score_survival"),
          items: this.i18n.t("score_items"),
          total: this.i18n.t("score_total"),
          newRecord: this.i18n.t("new_record"),
        },
      });
    }

    if (CONFIG.DEBUG_MODE) {
      this.renderer.drawDebugInfo({
        fps: this.fps,
        scrollSpeed: this.road.scrollSpeed,
        lane: this.player.lane,
        enemyCount: this.spawner.enemies.length,
        itemCount: this.itemSpawner.items.length,
        status: this._getStatusLabel(),
        difficultyStep: this.difficulty.step,
      });
    }
  }

  startNewGame() {
    this.player.reset();
    this.spawner.reset();
    this.itemSpawner.reset();
    this.pickupEffects.reset();
    this.collisionEffects.reset();
    this.road.reset();
    this.score.reset();
    this.difficulty.reset();
    this.life.reset();
    this._collisionPending = false;
    this._gameOverTimerMs = 0;
    this._scorePulseTimer = 0;
    this._fanfarePlayed = false;
    this.isNewHighScore = false;
    this.countdown.reset();
    this._applyDifficulty();
    this.setState(GameState.COUNTDOWN);
    this.audio.playSfx("se_go");
  }

  goToTitle() {
    this.player.reset();
    this.spawner.reset();
    this.itemSpawner.reset();
    this.pickupEffects.reset();
    this.collisionEffects.reset();
    this.road.reset();
    this.score.reset();
    this.difficulty.reset();
    this.life.reset();
    this._collisionPending = false;
    this._gameOverTimerMs = 0;
    this._scorePulseTimer = 0;
    this._fanfarePlayed = false;
    this.countdown.reset();
    this.setState(GameState.TITLE);
  }

  /**
   * @param {string} state
   */
  setState(state) {
    const prevState = this.state;
    this.state = state;
    this._syncInputEnabled();
    this._syncBgm(prevState, state);
  }

  togglePause() {
    if (this.state === GameState.PLAYING && !this._collisionPending) {
      this.setState(GameState.PAUSED);
      return;
    }

    if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
    }
  }

  /**
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   * @private
   */
  _isPauseButtonHit(x, y) {
    const bounds = Renderer.getPauseButtonBounds(
      this.renderer.canvas.width,
      this.renderer.canvas.height,
    );

    return (
      x >= bounds.x &&
      x <= bounds.x + bounds.width &&
      y >= bounds.y &&
      y <= bounds.y + bounds.height
    );
  }

  /**
   * @param {string} prevState
   * @param {string} nextState
   * @private
   */
  _syncBgm(prevState, nextState) {
    if (!this.settings.musicEnabled) {
      this.audio.stopBgm();
      return;
    }

    if (nextState === GameState.PAUSED) {
      this.audio.pauseBgmPlayback();
      return;
    }

    if (prevState === GameState.PAUSED && nextState === GameState.PLAYING) {
      this.audio.resumePausedBgmPlayback();
      return;
    }

    switch (nextState) {
      case GameState.TITLE:
      case GameState.INSTRUCTIONS:
      case GameState.OPTIONS:
      case GameState.ABOUT:
        this.audio.playBgm("bgm_title");
        break;
      case GameState.COUNTDOWN:
      case GameState.PLAYING:
      case GameState.GAME_OVER:
        this.audio.playBgm("bgm_game");
        break;
      default:
        break;
    }
  }

  /** 音声プリロード完了後に main.js から呼ぶ */
  onAudioReady() {
    this._syncBgm(this.state, this.state);
  }

  /**
   * @param {number} x
   * @param {number} y
   * @private
   */
  _handleUiClick(x, y) {
    this.audio.resumeBgmIfBlocked();

    const screenUi = new ScreenUI(
      this.renderer.ctx,
      this.renderer.canvas.width,
      this.renderer.canvas.height,
      this.i18n,
      this.assetLoader,
      null,
      this.settings,
    );
    const action = ScreenUI.hitTest(screenUi.getButtons(this.state), x, y);

    if (action === null) {
      return;
    }

    if (this._pendingUiAction !== null) {
      return;
    }

    this._pressedUiAction = action;
    this._pressedUiTimer = CONFIG.UI_BUTTON_PRESS_DURATION;
    this._pendingUiAction = action;
    this.audio.playSfx("se_button");
  }

  /**
   * @param {string} action
   * @private
   */
  _executeUiAction(action) {
    switch (action) {
      case UiAction.START:
        this.startNewGame();
        break;
      case UiAction.INSTRUCTIONS:
        this.setState(GameState.INSTRUCTIONS);
        break;
      case UiAction.OPTIONS:
        this.setState(GameState.OPTIONS);
        break;
      case UiAction.ABOUT:
        this.setState(GameState.ABOUT);
        break;
      case UiAction.RETRY:
        this.startNewGame();
        break;
      case UiAction.RESUME:
        this.setState(GameState.PLAYING);
        break;
      case UiAction.BACK_TITLE:
        this.goToTitle();
        break;
      case UiAction.TOGGLE_LANGUAGE:
        this._toggleLanguage();
        break;
      case UiAction.SET_COLOR_RED:
        this._setPlayerColor("red");
        break;
      case UiAction.SET_COLOR_BLUE:
        this._setPlayerColor("blue");
        break;
      case UiAction.SET_COLOR_GREEN:
        this._setPlayerColor("green");
        break;
      case UiAction.SET_COLOR_YELLOW:
        this._setPlayerColor("yellow");
        break;
      case UiAction.SET_COLOR_WHITE:
        this._setPlayerColor("white");
        break;
      case UiAction.TOGGLE_MUSIC:
        this._toggleMusic();
        break;
      case UiAction.TOGGLE_SFX:
        this._toggleSfx();
        break;
      case UiAction.OPEN_LINK_NOTE:
        this._openAboutLink("note");
        break;
      case UiAction.OPEN_LINK_X:
        this._openAboutLink("x");
        break;
      case UiAction.OPEN_LINK_GITHUB:
        this._openAboutLink("github");
        break;
    }
  }

  /**
   * @param {string} color
   * @private
   */
  _setPlayerColor(color) {
    this.settings.playerColor = color;
    this.storage.saveSettings(this.settings);
  }

  /** @private */
  _toggleMusic() {
    this.settings.musicEnabled = !this.settings.musicEnabled;
    this.audio.setMusicEnabled(this.settings.musicEnabled);

    if (this.settings.musicEnabled) {
      this._syncBgm(this.state, this.state);
    }

    this.storage.saveSettings(this.settings);
  }

  /** @private */
  _toggleSfx() {
    this.settings.sfxEnabled = !this.settings.sfxEnabled;
    this.audio.setSfxEnabled(this.settings.sfxEnabled);
    this.storage.saveSettings(this.settings);
  }

  /**
   * @param {"note" | "x" | "github"} key
   * @private
   */
  _openAboutLink(key) {
    const url = CONFIG.ABOUT_LINKS[key];

    if (!url || url === "#") {
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  }

  /** @private */
  _toggleLanguage() {
    this.i18n.toggleLanguage();
    this.settings.language = this.i18n.language;
    this.storage.saveSettings(this.settings);
  }

  /**
   * @param {number} deltaTime
   * @private
   */
  _updateCountdown(deltaTime) {
    this.player.update(deltaTime);
    this.countdown.update(deltaTime);

    if (this.countdown.finished) {
      this.setState(GameState.PLAYING);
    }
  }

  /**
   * @param {number} deltaTime
   * @private
   */
  _updatePlaying(deltaTime) {
    this.collisionEffects.update(deltaTime);

    if (this._collisionPending) {
      this._gameOverTimerMs += deltaTime * 1000;

      if (this._gameOverTimerMs >= CONFIG.GAME_OVER_DELAY_MS) {
        this._collisionPending = false;
        this._enterGameOver();
      }

      return;
    }

    this.player.update(deltaTime);
    this.difficulty.update(deltaTime);
    this.life.update(deltaTime);

    if (this.difficulty.justLeveledUp) {
      this.spawner.resetSpawnTimer();
    }

    this._applyDifficulty();
    this.spawner.update(
      deltaTime,
      this.difficulty.isSpawnDelayed,
      this.itemSpawner.items,
    );
    this.itemSpawner.update(
      deltaTime,
      this.difficulty.isSpawnDelayed,
      this.spawner.enemies,
    );
    this.pickupEffects.update(deltaTime);
    this.score.update(deltaTime);
    this._checkHighScoreFanfare();

    if (this._scorePulseTimer > 0) {
      this._scorePulseTimer = Math.max(0, this._scorePulseTimer - deltaTime);
    }

    this._collectItems();

    if (!this.life.isInvincible) {
      const collidingEnemy = CollisionSystem.findCollidingEnemy(
        this.player,
        this.spawner.enemies,
        this.renderer.canvas.width,
        this.renderer.canvas.height,
      );

      if (collidingEnemy !== null) {
        this._triggerCollision(collidingEnemy);
      }
    }
  }

  /** @private */
  _applyDifficulty() {
    this.spawner.setDifficulty(
      this.difficulty.trafficBaseSpeed,
      this.difficulty.spawnInterval,
      this.difficulty.playerForwardSpeed,
    );
    this.itemSpawner.setDifficulty(
      this.difficulty.trafficBaseSpeed,
      this.difficulty.playerForwardSpeed,
    );
    this.road.setScrollSpeed(this.difficulty.roadScrollSpeed);
  }

  /** @private */
  _collectItems() {
    const indices = CollisionSystem.findCollectedItemIndices(
      this.player,
      this.itemSpawner.items,
    );

    if (indices.length === 0) {
      return;
    }

    indices.sort((a, b) => b - a);

    for (const index of indices) {
      const item = this.itemSpawner.items[index];
      this._applyItemPickup(item);
      this.itemSpawner.removeAt(index);
    }
  }

  /**
   * @param {import("./entities/item.js").Item} item
   * @private
   */
  _applyItemPickup(item) {
    const centerX = item.getCenterX(this.renderer.canvas.width);
    const pickupY = item.y;

    switch (item.type) {
      case ItemType.COIN:
        this.score.addBonus(CONFIG.ITEM_SCORE_COIN);
        this._scorePulseTimer = CONFIG.SCORE_PULSE_DURATION;
        this.pickupEffects.spawn(
          centerX,
          pickupY,
          `+${CONFIG.ITEM_SCORE_COIN}`,
          CONFIG.COLORS.UI_ACCENT,
        );
        this.audio.playSfx("se_coin");
        break;
      case ItemType.DIAMOND:
        this.score.addBonus(CONFIG.ITEM_SCORE_DIAMOND);
        this._scorePulseTimer = CONFIG.SCORE_PULSE_DURATION;
        this.pickupEffects.spawn(
          centerX,
          pickupY,
          `+${CONFIG.ITEM_SCORE_DIAMOND}`,
          "#4fc3f7",
        );
        this.audio.playSfx("se_diamond");
        break;
      case ItemType.HEART:
        this.life.addLife(1);
        this.pickupEffects.spawn(
          centerX,
          pickupY,
          "❤+1",
          CONFIG.COLORS.UI_HEART,
        );
        this.audio.playSfx("se_heart");
        break;
      default:
        break;
    }

    this._checkHighScoreFanfare();
  }

  /** @private */
  _checkHighScoreFanfare() {
    if (this._fanfarePlayed || this.score.isFinalized) {
      return;
    }

    if (this.score.displayScore > this.highScore) {
      this._fanfarePlayed = true;
      this.audio.playSfx("se_fanfare");
    }
  }

  /** @private */
  _enterGameOver() {
    const result = this.storage.tryUpdateHighScore(this.score.displayScore);
    this.highScore = result.highScore;
    this.isNewHighScore = result.isNew;

    this.audio.playSfx("se_game_over");

    this.setState(GameState.GAME_OVER);
  }

  /**
   * @param {import("./entities/enemy.js").Enemy} collidingEnemy
   * @private
   */
  _triggerCollision(collidingEnemy) {
    if (this.life.isInvincible) {
      return;
    }

    const { width, height } = this.renderer.canvas;
    const impact = CollisionSystem.getCollisionCenter(
      this.player,
      collidingEnemy,
      width,
      height,
    );

    const isGameOver = this.life.handleCollision();

    if (isGameOver) {
      this.audio.playSfx("se_hit");
      this.score.finalize();
      this.collisionEffects.triggerGameOver(impact.x, impact.y);
      this._collisionPending = true;
      this._gameOverTimerMs = 0;
      this._syncInputEnabled();
      return;
    }

    this.collisionEffects.triggerHit();
    this.audio.playSfx("se_heart_consume");
  }

  _shouldAnimateRoad() {
    if (
      this.state === GameState.TITLE ||
      this.state === GameState.INSTRUCTIONS ||
      this.state === GameState.OPTIONS ||
      this.state === GameState.ABOUT ||
      this.state === GameState.COUNTDOWN
    ) {
      return true;
    }

    return !this._isGameplayFrozen();
  }

  /** @private */
  _isGameplayFrozen() {
    return (
      this._collisionPending ||
      this.state === GameState.GAME_OVER ||
      this.state === GameState.PAUSED
    );
  }

  /** @private */
  _syncInputEnabled() {
    const isPlaying =
      (this.state === GameState.PLAYING && !this._collisionPending) ||
      this.state === GameState.COUNTDOWN;
    const isUiScreen =
      this.state === GameState.TITLE ||
      this.state === GameState.INSTRUCTIONS ||
      this.state === GameState.OPTIONS ||
      this.state === GameState.ABOUT ||
      this.state === GameState.PAUSED ||
      this.state === GameState.GAME_OVER;

    this.input.setEnabled(isPlaying);
    this.input.setUiMode(isUiScreen);
  }

  /** @private */
  _getStatusLabel() {
    if (this._collisionPending) {
      return "crash";
    }

    return this.state;
  }

  /** @private */
  _updatePressedUi(deltaTime) {
    if (this._pressedUiTimer <= 0) {
      return;
    }

    this._pressedUiTimer -= deltaTime;

    if (this._pressedUiTimer > 0) {
      return;
    }

    const action = this._pendingUiAction;
    this._pressedUiAction = null;
    this._pendingUiAction = null;

    if (action !== null) {
      this._executeUiAction(action);
    }
  }

  /** @private */
  _updateFps(deltaTime) {
    this._fpsAccumulator += deltaTime;
    this._fpsFrameCount += 1;

    if (this._fpsAccumulator >= 1) {
      this.fps = this._fpsFrameCount / this._fpsAccumulator;
      this._fpsAccumulator = 0;
      this._fpsFrameCount = 0;
    }
  }
}
