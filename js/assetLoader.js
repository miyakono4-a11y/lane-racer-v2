import { ASSET_MANIFEST, ENEMY_SPRITE_IDS } from "./config.js";

/** 画像読み込みのタイムアウト（ミリ秒） */
const IMAGE_LOAD_TIMEOUT_MS = 8000;

/**
 * 画像アセットの一括読み込み。
 */
export class AssetLoader {
  constructor() {
    /** @type {Map<string, HTMLImageElement | null>} */
    this.images = new Map();
    this.isLoaded = false;
  }

  /**
   * @returns {Promise<void>}
   */
  async loadAll() {
    const entries = Object.entries(ASSET_MANIFEST);
    const results = await Promise.all(
      entries.map(([id, path]) => this._loadImage(id, path)),
    );

    for (const [id, image] of results) {
      this.images.set(id, image);
    }

    this.isLoaded = true;
  }

  /**
   * @param {string} id
   * @returns {HTMLImageElement | null}
   */
  getImage(id) {
    return this.images.get(id) ?? null;
  }

  /**
   * 敵車スプライトの読み込み漏れをコンソールにまとめて出す
   */
  logMissingEnemySprites() {
    const enemySpriteIds = Object.values(ENEMY_SPRITE_IDS).flat();
    const missing = enemySpriteIds.filter((id) => !this.getImage(id));

    if (missing.length === 0) {
      return;
    }

    console.warn(
      `[AssetLoader] Enemy sprites missing (${missing.length}/${enemySpriteIds.length}). ` +
        "Place PNG files under assets/images/enemies/ and match ASSET_MANIFEST:",
      missing.map((id) => ASSET_MANIFEST[id]),
    );
  }

  /**
   * @param {string} id
   * @returns {boolean}
   */
  hasImage(id) {
    const image = this.getImage(id);
    return Boolean(image && image.naturalWidth > 0 && image.naturalHeight > 0);
  }

  /**
   * @param {string} id
   * @param {string} path
   * @returns {Promise<[string, HTMLImageElement | null]>}
   * @private
   */
  _loadImage(id, path) {
    return new Promise((resolve) => {
      const image = new Image();
      let settled = false;

      const finish = (result) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timeoutId);
        resolve([id, result]);
      };

      const timeoutId = setTimeout(() => {
        console.warn(`[AssetLoader] Image load timeout: ${path} (id: ${id})`);
        finish(null);
      }, IMAGE_LOAD_TIMEOUT_MS);

      image.onload = () => {
        if (image.naturalWidth === 0 || image.naturalHeight === 0) {
          console.warn(`[AssetLoader] Image has zero size: ${path} (id: ${id})`);
          finish(null);
          return;
        }
        finish(image);
      };

      image.onerror = () => {
        console.warn(`[AssetLoader] Image not found: ${path} (id: ${id})`);
        finish(null);
      };

      image.src = path;
    });
  }
}
