# アセット配置ガイド

画像・音声ファイルはこのフォルダに配置してください。  
パスは `js/config.js` の `ASSET_MANIFEST` / `AUDIO_MANIFEST` と一致させます。

## フォルダ構成

```
assets/
├── images/
│   ├── ui/           # タイトル背景・ボタン
│   ├── background/   # プレイ中の空・遠近景（パララックス）
│   ├── player/       # スポーツカー（5色）
│   ├── enemies/      # 敵車
│   ├── items/        # コイン・ダイヤ・ハート
│   └── effects/      # 爆発など
└── audio/            # BGM・効果音
    ├── bgm/          # BGM（ループ再生）
    └── se/           # 効果音（短い SE）
```

## 画像ファイル一覧

### UI (`images/ui/`)

| ファイル名 | 説明 |
|-----------|------|
| `title_background.png` | タイトル画面背景 |
| `button_red_normal.png` | 赤ボタン（通常） |
| `button_red_pressed.png` | 赤ボタン（押下） |
| `button_blue_normal.png` | 青ボタン（通常） |
| `button_blue_pressed.png` | 青ボタン（押下） |

**使い分け:** スタート・リトライ = 赤 / サブメニュー・戻る = 青

### 背景（`images/background/`）

プレイ中の道路の外側に表示。未配置時は Canvas の図形でフォールバックします。

| ファイル名 | 説明 |
|-----------|------|
| `bg_sky.png` | 空（360×640 想定。無ければグラデーション） |
| `bg_parallax_far.png` | 遠景（縦タイル。遅くスクロール） |
| `bg_parallax_near.png` | 近景（縦タイル。やや速くスクロール） |

### プレイヤー (`images/player/`)

| ファイル名 |
|-----------|
| `sports_red.png` |
| `sports_blue.png` |
| `sports_green.png` |
| `sports_yellow.png` |
| `sports_white.png` |

### 敵車 (`images/enemies/`)

ファイル名が異なる場合は `js/config.js` の `ASSET_MANIFEST` を編集してください。

| 種類 | 想定ファイル名 |
|------|---------------|
| 軽自動車（3種） | `kei_01.png` 〜 `kei_03.png` |
| 乗用車（4種） | `sedan_01.png` 〜 `sedan_04.png` |
| トラック（4種） | `truck_01.png` 〜 `truck_04.png` |

### アイテム (`images/items/`)

| ファイル名 |
|-----------|
| `coin.png` |
| `diamond.png` |
| `heart.png` |

### エフェクト (`images/effects/`)

| ファイル名 |
|-----------|
| `explosion.png` |

## 音声ファイル一覧

### BGM（`audio/bgm/`）

| ファイル名 | 用途 | 再生タイミング（予定） |
|-----------|------|----------------------|
| `bgm_title.mp3` | タイトル画面 BGM | タイトル・操作説明・オプション・About |
| `bgm_game.mp3` | プレイ中 BGM | カウントダウン〜ゲームオーバーまで |

### 効果音（`audio/se/`）

| ファイル名 | 用途 | 再生タイミング（予定） |
|-----------|------|----------------------|
| `se_button.mp3` | ボタン押下 | メニューボタン・戻る・リトライなど |
| `se_coin.mp3` | コイン取得 | コインアイテム取得時 |
| `se_diamond.mp3` | ダイヤ取得 | ダイヤアイテム取得時 |
| `se_heart.mp3` | ハート取得 | ハートアイテム取得時 |
| `se_heart_consume.mp3` | ハート消費 | 被弾でライフが減ったとき |
| `se_hit.mp3` | 衝突 | 敵車との接触時 |
| `se_go.mp3` | GO!! | カウントダウン後の「GO!!」表示時 |
| `se_game_over.mp3` | ゲームオーバー | ゲームオーバー表示時 |
| `se_fanfare.mp3` | ファンファーレ | ハイスコア更新時 |

### 音声ファイルの形式

- **推奨形式:** MP3（`.mp3`）
- ファイル名が異なる場合は `js/config.js` の `AUDIO_MANIFEST` を編集してください。
- BGM はループ再生、効果音は1回再生されます。

## 注意

- ファイルが無い場合、コンソールに警告が出ますがゲームは起動します（Canvas の図形描画にフォールバック）。
- 画像・音声を配置したらブラウザを再読み込みしてください。
