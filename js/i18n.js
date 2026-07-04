import { Language } from "./config.js";

/**
 * 多言語対応（Localization）。
 *
 * 文言はすべてここに集約する。画面側は t("menu_start") のようにキーで参照する。
 * 将来の言語追加も、このテーブルに列を足すだけで対応できる。
 */
const MESSAGES = {
  [Language.JA]: {
    menu_start: "スタート",
    menu_how_to_play: "操作説明・ルール",
    menu_options: "オプション",
    menu_about: "開発者情報",
    language: "言語",
    language_ja: "日本語",
    language_en: "英語",
    controls: "操作方法",
    items: "アイテム",
    score: "スコア",
    rules: "ルール",
    tap_left: "画面左半分をタップ",
    move_left: "左へ1レーン移動",
    tap_right: "画面右半分をタップ",
    move_right: "右へ1レーン移動",
    keyboard: "PC：← →でレーン移動",
    coin: "コイン",
    diamond: "ダイヤ",
    heart: "ハート",
    coin_desc: "+30点",
    diamond_desc: "+100点",
    heart_desc: "ライフ+1",
    score_desc: "生存時間ポイント ＋ アイテムポイントの合計",
    rule_hit: "障害物に衝突するとライフ−1",
    rule_gameover: "ライフが0の状態で衝突するとゲームオーバー",
    player_color: "プレイヤーカラー",
    music: "BGM",
    sound_effect: "効果音",
    developer: "開発者",
    about_project: "紹介",
    links: "リンク",
    developer_name: "THash @ 未経験×AI×ゲーム開発の実験室",
    about_project_body:
      "AIをパートナーとしてゼロ知識の未経験者がゲーム開発に挑戦する実験プロジェクト。\nこのゲームは開発実験第1号の作品です。",
    links_body:
      "開発実験の経過や成果はこちらで公開しております。\nあなたの「いいね！」が開発実験の促進剤です！",
    link_note: "note",
    link_x: "X",
    link_github: "GitHub",
    resume: "ゲームに戻る",
    return_title: "タイトルに戻る",
    back_title: "戻る",
    game_over: "GAME OVER",
    pause: "停止中",
    ready: "GO!!",
    countdown_3: "3",
    countdown_2: "2",
    countdown_1: "1",
    hi_score: "HI SCORE",
    score_label: "SCORE",
    score_survival: "生存時間スコア",
    score_items: "アイテムスコア",
    score_total: "合計",
    new_best: "更新中!",
    new_record: "NEW RECORD!",
    retry: "リトライ",
    on: "ON",
    off: "OFF",
    coming_soon: "この画面は今後の Phase で実装します",
    loading: "読み込み中...",
  },
  [Language.EN]: {
    menu_start: "START",
    menu_how_to_play: "HOW TO PLAY",
    menu_options: "OPTIONS",
    menu_about: "ABOUT",
    language: "Language",
    language_ja: "Japanese",
    language_en: "English",
    controls: "Controls",
    items: "Items",
    score: "Score",
    rules: "Rules",
    tap_left: "Tap the left side of the screen",
    move_left: "Move left by one lane",
    tap_right: "Tap the right side of the screen",
    move_right: "Move right by one lane",
    keyboard: "PC: Move with ← → keys",
    coin: "Coin",
    diamond: "Diamond",
    heart: "Heart",
    coin_desc: "+30 Points",
    diamond_desc: "+100 Points",
    heart_desc: "+1 Life",
    score_desc: "Survival Score + Item Score combined",
    rule_hit: "Hit an obstacle: Lose 1 Life",
    rule_gameover: "If you hit an obstacle with 0 Life, it's Game Over.",
    player_color: "Car Color",
    music: "Music",
    sound_effect: "Sound Effects",
    developer: "Developer",
    about_project: "About This Project",
    links: "Links",
    developer_name: "THash @ Beginner's AI Game Dev Lab",
    about_project_body:
      "An experimental project where a complete beginner learns game development with AI as a partner.\nThis game is the very first project in the experiment.",
    links_body:
      "Follow the development journey and project updates here.\nYour support and likes help keep this project moving forward!",
    link_note: "note",
    link_x: "X",
    link_github: "GitHub",
    resume: "Resume",
    return_title: "Return to Title",
    back_title: "Back",
    game_over: "GAME OVER",
    pause: "Pause",
    ready: "GO!!",
    countdown_3: "3",
    countdown_2: "2",
    countdown_1: "1",
    hi_score: "HI SCORE",
    score_label: "SCORE",
    score_survival: "Survival Time Score",
    score_items: "Items Score",
    score_total: "Total",
    new_best: "NEW BEST!",
    new_record: "NEW RECORD!",
    retry: "RETRY",
    on: "ON",
    off: "OFF",
    coming_soon: "This screen will be implemented in a later phase",
    loading: "Loading...",
  },
};

export class I18n {
  constructor(initialLanguage = Language.JA) {
    this._language = initialLanguage;
  }

  /** @returns {string} */
  get language() {
    return this._language;
  }

  /**
   * @param {string} language Language.JA | Language.EN
   */
  setLanguage(language) {
    if (MESSAGES[language]) {
      this._language = language;
    }
  }

  /** 日本語 ⇔ 英語 を切り替える */
  toggleLanguage() {
    this._language =
      this._language === Language.JA ? Language.EN : Language.JA;
    return this._language;
  }

  /**
   * 翻訳文字列を取得する
   * @param {string} key
   * @returns {string}
   */
  t(key) {
    const table = MESSAGES[this._language];
    return table[key] ?? MESSAGES[Language.JA][key] ?? key;
  }
}
