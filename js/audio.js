import { AUDIO_MANIFEST } from "./config.js";

/** 音声プリロードのタイムアウト（ミリ秒）。未配置ファイルでハングしないため */
const AUDIO_PRELOAD_TIMEOUT_MS = 2000;

/**
 * BGM / 効果音の管理。
 */
export class AudioManager {
  constructor() {
    /** @type {Map<string, HTMLAudioElement>} */
    this._clips = new Map();
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this._currentBgmId = null;
    this._desiredBgmId = null;
    this._bgmPlayBlocked = false;
    this._bgmPausedForPauseMenu = false;
  }

  /**
   * 音声ファイルをプリロードする（バックグラウンドで呼ぶ想定）
   * @returns {Promise<void>}
   */
  async loadAll() {
    const entries = Object.entries(AUDIO_MANIFEST);

    await Promise.all(
      entries.map(([id, path]) => this._preloadClip(id, path)),
    );

    if (this._desiredBgmId !== null) {
      this.playBgm(this._desiredBgmId);
    }
  }

  /**
   * @param {boolean} enabled
   */
  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;

    if (!enabled) {
      this.stopBgm();
      this._desiredBgmId = null;
    }
  }

  /**
   * @param {boolean} enabled
   */
  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
  }

  /**
   * @param {string} id AUDIO_MANIFEST のキー
   */
  playBgm(id) {
    if (!this.musicEnabled) {
      return;
    }

    this._desiredBgmId = id;
    const clip = this._clips.get(id);

    if (!clip) {
      return;
    }

    if (this._currentBgmId === id && !clip.paused) {
      return;
    }

    this.stopBgm();
    this._currentBgmId = id;
    clip.loop = true;
    clip.currentTime = 0;
    clip
      .play()
      .then(() => {
        this._bgmPlayBlocked = false;
      })
      .catch(() => {
        this._bgmPlayBlocked = true;
      });
  }

  /** ブラウザの自動再生制限後、ユーザー操作で BGM を再開する */
  resumeBgmIfBlocked() {
    if (!this.musicEnabled || !this._bgmPlayBlocked || this._desiredBgmId === null) {
      return;
    }

    const clip = this._clips.get(this._desiredBgmId);

    if (!clip) {
      return;
    }

    clip
      .play()
      .then(() => {
        this._bgmPlayBlocked = false;
        this._currentBgmId = this._desiredBgmId;
      })
      .catch(() => {});
  }

  stopBgm() {
    if (this._currentBgmId === null) {
      return;
    }

    const clip = this._clips.get(this._currentBgmId);

    if (clip) {
      clip.pause();
      clip.currentTime = 0;
    }

    this._currentBgmId = null;
    this._bgmPausedForPauseMenu = false;
  }

  /** ポーズ画面用: BGM を一時停止（再生位置を保持） */
  pauseBgmPlayback() {
    if (!this.musicEnabled || this._currentBgmId === null) {
      return;
    }

    const clip = this._clips.get(this._currentBgmId);

    if (clip && !clip.paused) {
      clip.pause();
      this._bgmPausedForPauseMenu = true;
    }
  }

  /** ポーズ解除後に BGM を再開 */
  resumePausedBgmPlayback() {
    if (!this.musicEnabled || !this._bgmPausedForPauseMenu || this._currentBgmId === null) {
      return;
    }

    const clip = this._clips.get(this._currentBgmId);

    if (!clip) {
      this._bgmPausedForPauseMenu = false;
      return;
    }

    clip
      .play()
      .then(() => {
        this._bgmPausedForPauseMenu = false;
        this._bgmPlayBlocked = false;
      })
      .catch(() => {});
  }

  /**
   * @param {string} id
   */
  playSfx(id) {
    if (!this.sfxEnabled) {
      return;
    }

    const clip = this._clips.get(id);

    if (!clip) {
      return;
    }

    const instance = clip.cloneNode();
    instance.play().catch(() => {});
  }

  /**
   * @param {string} id
   * @param {string} path
   * @returns {Promise<void>}
   * @private
   */
  _preloadClip(id, path) {
    return new Promise((resolve) => {
      const audio = new Audio();
      let settled = false;

      const finish = () => {
        if (settled) {
          return;
        }
        settled = true;
        resolve();
      };

      const timeoutId = setTimeout(finish, AUDIO_PRELOAD_TIMEOUT_MS);

      audio.addEventListener(
        "loadeddata",
        () => {
          this._clips.set(id, audio);
        },
        { once: true },
      );

      audio.addEventListener(
        "canplaythrough",
        () => {
          clearTimeout(timeoutId);
          this._clips.set(id, audio);
          finish();
        },
        { once: true },
      );

      audio.addEventListener(
        "error",
        () => {
          clearTimeout(timeoutId);
          finish();
        },
        { once: true },
      );

      audio.preload = "auto";
      audio.src = path;
      audio.load();
    });
  }
}
