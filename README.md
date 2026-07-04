# Lane Racer v2（開発中）

Ver.1 からコピーし、Ver.2 仕様に向けて拡張中です。

| 項目 | 内容 |
|------|------|
| Ver.1（公開版） | `../lane-racer` |
| Ver.1 仕様書 | `仕様書_Ver1.md` |
| 開発記録 | `開発記録.md` |

## フォルダ構成（Phase 1 以降）

```
lane-racer-v2/
├── assets/          # 画像・音声
├── css/
├── js/
│   ├── config.js    # バランス・定数
│   ├── i18n.js      # 多言語
│   ├── assetLoader.js
│   ├── audio.js
│   ├── storage.js
│   ├── game.js
│   ├── main.js
│   ├── input.js
│   ├── entities/    # プレイヤー・敵・アイテム
│   ├── systems/     # 衝突・スコア・難易度・スポーン
│   ├── world/       # 道路・レーン
│   ├── render/      # 描画
│   └── ui/          # 画面 UI
└── index.html
```

## ローカルで動かす

```powershell
cd C:\Users\miyak\Projects\lane-racer-v2
npx serve .
```

## 画像の配置

`assets/README.md` を参照し、用意した PNG を所定のフォルダへコピーしてください。
