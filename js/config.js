/**
 * ゲーム全体の数値・定数。
 * バランス調整は基本的にこのファイルだけを変更する。
 */

/** 対応言語 */
export const Language = {
  JA: "ja",
  EN: "en",
};

/** プレイヤーカラー（オプション画面で選択） */
export const PlayerColor = {
  RED: "red",
  BLUE: "blue",
  GREEN: "green",
  YELLOW: "yellow",
  WHITE: "white",
};

/** 敵車タイプ（Phase 2 で本格利用） */
export const EnemyType = {
  KEI: "kei",
  SEDAN: "sedan",
  TRUCK: "truck",
};

/** アイテムタイプ（Phase 3 で本格利用） */
export const ItemType = {
  COIN: "coin",
  DIAMOND: "diamond",
  HEART: "heart",
};

export const CONFIG = {
  // --- 画面 ---
  CANVAS_WIDTH: 360,
  CANVAS_HEIGHT: 640,
  DEBUG_MODE: false,

  // --- レーン ---
  LANE_COUNT: 5,
  PLAYER_START_LANE: 3,
  PLAYER_Y_RATIO: 0.85,

  // --- プレイヤー移動 ---
  LANE_CHANGE_DURATION: 0.15,
  PLAYER_WIDTH_RATIO: 0.72,
  PLAYER_HEIGHT: 58,
  /** スプライト描画のみ拡大（当たり判定は HITBOX 定数を使用） */
  PLAYER_SPRITE_SCALE: 1.122,
  /** 敵車スプライトの描画のみ拡大（当たり判定・height は変更しない） */
  ENEMY_SPRITE_SCALE: 1.30,
  /** プレイヤー当たり判定の幅（レーン幅に対する比率） */
  PLAYER_HITBOX_WIDTH_RATIO: 0.55,
  /** プレイヤー当たり判定の高さ（px） */
  PLAYER_HITBOX_HEIGHT: 48,
  /** 当たり判定を見た目より少し小さくする係数 */
  HITBOX_SCALE: 0.85,
  PLAYER_TOP_WIDTH_RATIO: 0.65,
  DEFAULT_PLAYER_COLOR: PlayerColor.RED,

  // --- ライフ ---
  INITIAL_LIVES: 1,
  INVINCIBILITY_DURATION: 1.0,
  /** 無敵中の点滅周期（秒） */
  INVINCIBILITY_BLINK_INTERVAL: 0.08,

  // --- プレイヤー追い抜き速度 ---
  /** 交通流より速い倍率（プレイヤーの論理前進速度） */
  PLAYER_OVERTAKE_SPEED_MULTIPLIER: 1.3,

  // --- 敵（相対速度モデル） ---
  ENEMY_INITIAL_SPEED: 200,
  ENEMY_INITIAL_SPAWN_INTERVAL: 0.8,
  ENEMY_MAX_ON_SCREEN: 0,
  SPAWN_ROW_Y_THRESHOLD: 50,

  // --- 敵タイプ別パラメータ ---
  ENEMY_TYPES: {
    [EnemyType.KEI]: {
      widthRatio: 0.45,
      height: 40,
      hitboxScale: 0.75,
      /** スプライト描画のみの拡大率（当たり判定には影響しない） */
      spriteDrawMultiplier: 1.392,
      /** 交通流に対する速度比（小さいほどプレイヤーに近づく） */
      roadSpeedRatio: 0.55,
    },
    [EnemyType.SEDAN]: {
      widthRatio: 0.55,
      height: 48,
      hitboxScale: 0.85,
      spriteDrawMultiplier: 1.265,
      roadSpeedRatio: 0.85,
    },
    [EnemyType.TRUCK]: {
      widthRatio: 0.72,
      height: 56,
      hitboxScale: 1.0,
      spriteDrawMultiplier: 1.518,
      roadSpeedRatio: 0.85,
    },
  },
  /** 敵タイプの出現重み [軽, 乗用, トラック] */
  ENEMY_TYPE_SPAWN_WEIGHTS: [30, 50, 20],

  // --- 難易度 ---
  DIFFICULTY_GRACE_PERIOD: 10,
  DIFFICULTY_STEP_INTERVAL: 10,
  DIFFICULTY_SPEED_MULTIPLIER_STEP: 0.2,
  DIFFICULTY_SPAWN_INTERVAL_STEP: 0.2,
  DIFFICULTY_MAX_SPEED_MULTIPLIER: 120,
  DIFFICULTY_MIN_SPAWN_INTERVAL_MULTIPLIER: 1,
  DIFFICULTY_LEVEL_UP_SPAWN_DELAY: 0.5,

  // --- 安全生成（仕様 §8） ---
  SPAWN_BLOCK_SAME_LANE: true,
  /** 同レーンへの出現時、既存車との最小縦距離（px） */
  SPAWN_SAME_LANE_MIN_GAP: 240,
  /** 走行中、同レーン内の車同士の最小縦間隔（px） */
  SAME_LANE_ENEMY_GAP: 32,
  /** 隣接レーンの車同士の最小縦間隔（px） */
  SPAWN_ADJACENT_LANE_MIN_GAP: 120,
  /** 安全生成の有効化 */
  SAFE_SPAWN_ENABLED: true,
  /**
   * 到達時刻のクラスタ幅（秒）。
   * この範囲内に到達する敵は同じ「危険ウィンドウ」として扱う。
   */
  SAFE_SPAWN_TIME_CLUSTER_WINDOW: 0.4,
  /**
   * 直前の通行可能レーンから、次に通行可能なレーンまでの最大距離（レーン数）。
   * 2 にすると「右端のみ → 左端のみ」（4レーン移動）を禁止できる。
   */
  SAFE_SPAWN_MAX_LANE_JUMP: 2,
  /** 極端なレーン移動の禁止（§8②） */
  SAFE_SPAWN_ENFORCE_LANE_CONTINUITY: true,
  SPAWN_MAX_PER_ROW: 4,
  SPAWN_COUNT_WEIGHTS: [15, 40, 30, 15],

  // --- アイテム出現率（合計は 1.0 未満推奨） ---
  ITEM_SPAWN_INTERVAL: 1.0,
  ITEM_SPAWN_COIN_RATE: 0.15,
  ITEM_SPAWN_DIAMOND_RATE: 0.05,
  ITEM_SPAWN_HEART_RATE: 0.02,
  ITEM_SCORE_COIN: 30,
  ITEM_SCORE_DIAMOND: 100,
  /** 画面上に同時に存在できるアイテムの上限（0 = 無制限） */
  ITEM_MAX_ON_SCREEN: 12,
  /** 同レーン内のアイテム同士の最小縦間隔（px） */
  ITEM_SAME_LANE_MIN_GAP: 100,
  ITEM_WIDTH_RATIO: 0.38,
  ITEM_HEIGHT: 34,
  ITEM_SPRITE_SCALE: 1.15,
  ITEM_HITBOX_SCALE: 0.8,
  /** 取得時フローティングテキストの表示時間（秒） */
  ITEM_PICKUP_TEXT_DURATION: 0.9,
  /** 取得テキストの上方向への移動速度（px/秒） */
  ITEM_PICKUP_TEXT_RISE_SPEED: 40,

  // --- スコア ---
  SCORE_PER_SECOND: 10,
  /** アイテム取得時にスコア表示を強調する時間（秒） */
  SCORE_PULSE_DURATION: 0.45,
  SCORE_HUD_HEIGHT: 32,
  SCORE_HUD_PADDING_X: 12,

  // --- ゲームオーバー ---
  GAME_OVER_DELAY_MS: 800,

  // --- 衝突演出 ---
  /** ゲームオーバー時の爆発スプライト表示サイズ（px） */
  COLLISION_GAME_OVER_EXPLOSION_SIZE: 112,
  /** ゲームオーバー時の爆発アニメーション時間（秒） */
  COLLISION_GAME_OVER_EXPLOSION_DURATION: 0.75,
  /** 被弾時の画面揺れ時間（秒） */
  COLLISION_HIT_SHAKE_DURATION: 0.22,
  /** 被弾時の画面揺れ強度（px） */
  COLLISION_HIT_SHAKE_INTENSITY: 5,
  /** ゲームオーバー時の画面揺れ時間（秒） */
  COLLISION_GAME_OVER_SHAKE_DURATION: 0.55,
  /** ゲームオーバー時の画面揺れ強度（px） */
  COLLISION_GAME_OVER_SHAKE_INTENSITY: 9,
  /** 被弾時の赤フラッシュ最大不透明度 */
  COLLISION_HIT_FLASH_MAX_ALPHA: 0.28,
  /** 被弾時の赤フラッシュ時間（秒） */
  COLLISION_HIT_FLASH_DURATION: 0.18,
  /** ゲームオーバー時の赤フラッシュ最大不透明度 */
  COLLISION_GAME_OVER_FLASH_MAX_ALPHA: 0.55,
  /** 画面揺れのランダム更新間隔（秒） */
  COLLISION_SHAKE_STEP_INTERVAL: 0.03,

  // --- カウントダウン ---
  COUNTDOWN_STEP_DURATION: 1,
  COUNTDOWN_GO_DURATION: 0.5,
  COUNTDOWN_FONT_SIZE: 72,
  COUNTDOWN_Y_RATIO: 0.42,

  // --- 背景スクロール ---
  ROAD_SCROLL_INITIAL_SPEED: 300,
  ROAD_SCROLL_MAX_SPEED: 5000,
  ROAD_MARKING_CYCLE: 60,
  ROAD_MARKING_LENGTH: 28,
  ROAD_MARKING_THICKNESS: 4,
  LANE_DASH_LENGTH: 20,
  LANE_DASH_GAP: 16,
  LANE_LINE_WIDTH: 2,
  ROAD_SHOULDER_WIDTH: 10,

  // --- 背景（パララックス） ---
  BG_FAR_SPEED_RATIO: 0.12,
  BG_NEAR_SPEED_RATIO: 0.28,
  BG_SIDE_SCENERY_SPEED_RATIO: 0.45,
  /** 遠景ビルの縦リピート周期（px） */
  BG_BUILDING_FAR_CYCLE: 200,
  /** 近景ビルの縦リピート周期（px） */
  BG_BUILDING_NEAR_CYCLE: 140,
  /** アスファルト縦筋の周期（px） */
  BG_ASPHALT_STRIPE_CYCLE: 10,
  BG_ASPHALT_STRIPE_ALPHA: 0.07,
  /** ガードレールの斜線周期（px） */
  ROAD_GUARDRAIL_STRIPE_CYCLE: 36,
  ROAD_GUARDRAIL_STRIPE_LENGTH: 10,

  // --- 色（画像未読み込み時のフォールバック描画用） ---
  COLORS: {
    ROAD: "#3a3a3a",
    ROAD_SHOULDER: "#2a2a2a",
    LANE_LINE: "#e8e8e8",
    ROAD_MARKING: "#6a6a6a",
    BG_SKY_TOP: "#1a237e",
    BG_SKY_BOTTOM: "#5c6bc0",
    BG_BUILDING_FAR: "#263238",
    BG_BUILDING_NEAR: "#37474f",
    BG_GRASS: "#2e7d32",
    BG_GUARDRAIL: "#b0bec5",
    BG_GUARDRAIL_STRIPE: "#ffeb3b",
    PLAYER: "#4caf50",
    ENEMY: "#e53935",
    UI_TEXT: "#ffffff",
    UI_ACCENT: "#ffeb3b",
    UI_HEART: "#e53935",
    UI_BUTTON_GLOW: "#ffeb3b",
    LANGUAGE_SWITCH_BG_SELECTED: "#ffffff",
    LANGUAGE_SWITCH_TEXT_SELECTED: "#000000",
  },

  // --- 言語切替（常にこの表記。多言語化しない） ---
  LANGUAGE_SWITCH_GLOBE: "🌐",
  LANGUAGE_SWITCH_LABEL_JA: "日本語",
  LANGUAGE_SWITCH_LABEL_EN: "English",
  LANGUAGE_SWITCH_SEPARATOR: "  /  ",
  LANGUAGE_SWITCH_FONT_SIZE: 13,
  LANGUAGE_SWITCH_GAP_AFTER_GLOBE: 10,
  LANGUAGE_SWITCH_GAP_AROUND_LABEL: 6,

  // --- UI ボタン（画像ボタン） ---
  UI_BUTTON_WIDTH: 260,
  UI_BUTTON_HEIGHT: 52,
  /** タイトル画面の4ボタン間隔（負の値で重なり気味に詰める） */
  UI_BUTTON_GAP_TITLE: -16,
  /** 操作説明・ゲームオーバー等のボタン間隔 */
  UI_BUTTON_GAP_COMPACT: 5,
  UI_BUTTON_FONT_SIZE: 14,
  /** 押下表示を維持する時間（秒） */
  UI_BUTTON_PRESS_DURATION: 0.2,
  /** 押下時に下へ沈む量（px） */
  UI_BUTTON_PRESS_OFFSET_Y: 4,
  /** 赤ボタン画像の描画倍率（青ボタンと見た目サイズを揃える） */
  UI_BUTTON_RED_DRAW_SCALE: 1.081,
  /** 赤ボタン画像の水平オフセット（ボタン幅に対する比率、負=左） */
  UI_BUTTON_RED_OFFSET_X_RATIO: -0.02,
  TITLE_HI_SCORE_PANEL_WIDTH: 220,
  TITLE_HI_SCORE_PANEL_HEIGHT: 30,
  /** タイトルロゴ直下（重ならない位置） */
  TITLE_HI_SCORE_Y_RATIO: 0.33,
  /** スタート〜開発者情報ボタン列の開始位置 */
  TITLE_MENU_START_Y_RATIO: 0.405,
  INSTRUCTIONS_BUTTON_START_Y_RATIO: 0.64,
  /** 操作説明画面のトップ見出し Y（画面高さに対する比率） */
  INSTRUCTIONS_TITLE_Y_RATIO: 0.13,
  /** 操作説明本文の開始 Y（画面高さに対する比率） */
  INSTRUCTIONS_CONTENT_START_Y_RATIO: 0.19,
  GAME_OVER_BUTTON_START_Y_RATIO: 0.68,
  PAUSE_BUTTON_START_Y_RATIO: 0.58,
  /** プレイ中のポーズボタン（画面右下） */
  PAUSE_BUTTON_SIZE: 36,
  PAUSE_BUTTON_MARGIN: 10,
  /** ポーズボタンを左へ寄せる追加オフセット（px） */
  PAUSE_BUTTON_EXTRA_LEFT_OFFSET: 12,

  // --- 永続化キー ---
  STORAGE_KEY_SETTINGS: "lane-racer-v2-settings",
  STORAGE_KEY_HIGH_SCORE: "lane-racer-v2-high-score",

  // --- デフォルト設定 ---
  DEFAULT_SETTINGS: {
    playerColor: PlayerColor.RED,
    musicEnabled: true,
    sfxEnabled: true,
    language: Language.JA,
  },

  // --- About リンク（URL 確定後に差し替え） ---
  ABOUT_LINKS: {
    note: "#",
    x: "#",
    github: "https://github.com/miyakono4-a11y/lane-racer",
  },

  // --- オプション / About 画面レイアウト ---
  OPTIONS_START_Y_RATIO: 0.22,
  OPTIONS_BACK_Y_RATIO: 0.84,
  OPTIONS_ROW_GAP: 52,
  /** BGM 行を下げる量（画面高さに対する比率） */
  OPTIONS_MUSIC_EXTRA_Y_RATIO: 0.1,
  /** 効果音行を下げる量（画面高さに対する比率） */
  OPTIONS_SFX_EXTRA_Y_RATIO: 0.1,
  /** ON/OFF トグルを左へずらす量（トグル幅に対する比率） */
  OPTIONS_TOGGLE_SHIFT_LEFT_RATIO: 1.5,
  OPTIONS_COLOR_SWATCH_SIZE: 40,
  OPTIONS_COLOR_SWATCH_GAP: 8,
  OPTIONS_TOGGLE_WIDTH: 72,
  OPTIONS_TOGGLE_HEIGHT: 32,
  ABOUT_SECTION_START_Y_RATIO: 0.3,
  /** About 画面上部見出しの Y 位置（画面高さに対する比率） */
  ABOUT_TITLE_Y_RATIO: 0.18,
  ABOUT_LINK_ROW_HEIGHT: 36,
  ABOUT_BACK_Y_RATIO: 0.84,
  ABOUT_BODY_MAX_WIDTH: 312,
  ABOUT_BODY_LINE_HEIGHT: 18,
};

/** ゲームの画面状態 */
export const GameState = {
  TITLE: "title",
  INSTRUCTIONS: "instructions",
  OPTIONS: "options",
  ABOUT: "about",
  COUNTDOWN: "countdown",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "game_over",
};

/** 画像ボタンの色バリエーション */
export const UiButtonStyle = {
  RED: "red",
  BLUE: "blue",
};

/**
 * アクションごとのボタン色。
 * 赤 = 主要アクション、青 = サブメニュー・戻る
 */
export const UI_BUTTON_STYLE_BY_ACTION = {
  start: UiButtonStyle.RED,
  retry: UiButtonStyle.RED,
  resume: UiButtonStyle.RED,
  instructions: UiButtonStyle.BLUE,
  options: UiButtonStyle.BLUE,
  about: UiButtonStyle.BLUE,
  back_title: UiButtonStyle.BLUE,
};

/**
 * 画像アセットのパス一覧。
 * assetLoader がこのリストを読み込む。存在しないファイルは警告のみ（フォールバック描画）。
 */
export const ASSET_MANIFEST = {
  title_background: "assets/images/ui/title_background.png",
  bg_sky: "assets/images/background/bg_sky.png",
  bg_parallax_far: "assets/images/background/bg_parallax_far.png",
  bg_parallax_near: "assets/images/background/bg_parallax_near.png",
  button_red_normal: "assets/images/ui/button_red_normal.png",
  button_red_pressed: "assets/images/ui/button_red_pressed.png",
  button_blue_normal: "assets/images/ui/button_blue_normal.png",
  button_blue_pressed: "assets/images/ui/button_blue_pressed.png",
  sports_red: "assets/images/player/sports_red.png",
  sports_blue: "assets/images/player/sports_blue.png",
  sports_green: "assets/images/player/sports_green.png",
  sports_yellow: "assets/images/player/sports_yellow.png",
  sports_white: "assets/images/player/sports_white.png",
  coin: "assets/images/items/coin.png",
  diamond: "assets/images/items/diamond.png",
  heart: "assets/images/items/heart.png",
  explosion: "assets/images/effects/explosion.png",
  kei_01: "assets/images/enemies/kei_01.png",
  kei_02: "assets/images/enemies/kei_02.png",
  kei_03: "assets/images/enemies/kei_03.png",
  sedan_01: "assets/images/enemies/sedan_01.png",
  sedan_02: "assets/images/enemies/sedan_02.png",
  sedan_03: "assets/images/enemies/sedan_03.png",
  sedan_04: "assets/images/enemies/sedan_04.png",
  truck_01: "assets/images/enemies/truck_01.png",
  truck_02: "assets/images/enemies/truck_02.png",
  truck_03: "assets/images/enemies/truck_03.png",
  truck_04: "assets/images/enemies/truck_04.png",
};

/**
 * 音声アセットのパス一覧（Phase 10 で本格利用）。
 * ファイル未配置時は AudioManager が無音で動作する。
 */
export const AUDIO_MANIFEST = {
  bgm_title: "assets/audio/bgm/bgm_title.mp3",
  bgm_game: "assets/audio/bgm/bgm_game.mp3",
  se_button: "assets/audio/se/se_button.mp3",
  se_coin: "assets/audio/se/se_coin.mp3",
  se_diamond: "assets/audio/se/se_diamond.mp3",
  se_heart: "assets/audio/se/se_heart.mp3",
  se_heart_consume: "assets/audio/se/se_heart_consume.mp3",
  se_hit: "assets/audio/se/se_hit.mp3",
  se_go: "assets/audio/se/se_go.mp3",
  se_game_over: "assets/audio/se/se_game_over.mp3",
  se_fanfare: "assets/audio/se/se_fanfare.mp3",
};

/** 敵タイプ → スプライト ID 一覧 */
export const ENEMY_SPRITE_IDS = {
  [EnemyType.KEI]: ["kei_01", "kei_02", "kei_03"],
  [EnemyType.SEDAN]: ["sedan_01", "sedan_02", "sedan_03", "sedan_04"],
  [EnemyType.TRUCK]: ["truck_01", "truck_02", "truck_03", "truck_04"],
};

/** プレイヤーカラー → スプライト ID */
export const PLAYER_COLOR_TO_SPRITE = {
  [PlayerColor.RED]: "sports_red",
  [PlayerColor.BLUE]: "sports_blue",
  [PlayerColor.GREEN]: "sports_green",
  [PlayerColor.YELLOW]: "sports_yellow",
  [PlayerColor.WHITE]: "sports_white",
};

/** プレイヤーカラー選択肢（表示順） */
export const PLAYER_COLOR_OPTIONS = [
  PlayerColor.RED,
  PlayerColor.BLUE,
  PlayerColor.GREEN,
  PlayerColor.YELLOW,
  PlayerColor.WHITE,
];

/** カラースウォッチのフォールバック色 */
export const PLAYER_COLOR_SWATCH = {
  [PlayerColor.RED]: "#e53935",
  [PlayerColor.BLUE]: "#1e88e5",
  [PlayerColor.GREEN]: "#43a047",
  [PlayerColor.YELLOW]: "#fdd835",
  [PlayerColor.WHITE]: "#eeeeee",
};

/** プレイヤーカラー → UiAction */
export const PLAYER_COLOR_UI_ACTIONS = {
  [PlayerColor.RED]: "set_color_red",
  [PlayerColor.BLUE]: "set_color_blue",
  [PlayerColor.GREEN]: "set_color_green",
  [PlayerColor.YELLOW]: "set_color_yellow",
  [PlayerColor.WHITE]: "set_color_white",
};

/** アイテムタイプ → スプライト ID */
export const ITEM_SPRITE_IDS = {
  [ItemType.COIN]: "coin",
  [ItemType.DIAMOND]: "diamond",
  [ItemType.HEART]: "heart",
};
