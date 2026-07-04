import { CONFIG, PlayerColor, Language } from "./config.js";

/**
 * @typedef {Object} GameSettings
 * @property {string} playerColor
 * @property {boolean} musicEnabled
 * @property {boolean} sfxEnabled
 * @property {string} language
 */

/**
 * ブラウザの localStorage による永続化。
 *
 * 将来 Firebase 等に差し替える場合は、このクラスの中身だけ変更すればよい。
 * ランキング送信は tryUpdateHighScore の後にフックを足す想定。
 */
export class StorageService {
  /**
   * 設定を読み込む（不正値はデフォルトにフォールバック）
   * @returns {GameSettings}
   */
  loadSettings() {
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY_SETTINGS);

      if (raw === null) {
        return { ...CONFIG.DEFAULT_SETTINGS };
      }

      const parsed = JSON.parse(raw);
      return this._normalizeSettings(parsed);
    } catch {
      return { ...CONFIG.DEFAULT_SETTINGS };
    }
  }

  /**
   * @param {GameSettings} settings
   */
  saveSettings(settings) {
    try {
      localStorage.setItem(
        CONFIG.STORAGE_KEY_SETTINGS,
        JSON.stringify(this._normalizeSettings(settings)),
      );
    } catch {
      // private モード等で保存できない場合は無視
    }
  }

  /**
   * @returns {number}
   */
  getHighScore() {
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY_HIGH_SCORE);

      if (raw === null) {
        return 0;
      }

      const value = Number.parseInt(raw, 10);
      return Number.isFinite(value) ? Math.max(0, value) : 0;
    } catch {
      return 0;
    }
  }

  /**
   * @param {number} score
   * @returns {{ highScore: number, isNew: boolean }}
   */
  tryUpdateHighScore(score) {
    const currentHighScore = this.getHighScore();

    if (score <= currentHighScore) {
      return { highScore: currentHighScore, isNew: false };
    }

    try {
      localStorage.setItem(CONFIG.STORAGE_KEY_HIGH_SCORE, String(score));
    } catch {
      return { highScore: currentHighScore, isNew: false };
    }

    return { highScore: score, isNew: true };
  }

  /**
   * @param {Partial<GameSettings>} raw
   * @returns {GameSettings}
   * @private
   */
  _normalizeSettings(raw) {
    const defaults = CONFIG.DEFAULT_SETTINGS;
    const allowedColors = Object.values(PlayerColor);
    const allowedLanguages = Object.values(Language);

    return {
      playerColor: allowedColors.includes(raw.playerColor)
        ? raw.playerColor
        : defaults.playerColor,
      musicEnabled:
        typeof raw.musicEnabled === "boolean"
          ? raw.musicEnabled
          : defaults.musicEnabled,
      sfxEnabled:
        typeof raw.sfxEnabled === "boolean"
          ? raw.sfxEnabled
          : defaults.sfxEnabled,
      language: allowedLanguages.includes(raw.language)
        ? raw.language
        : defaults.language,
    };
  }
}
