# Glassmorphism Generator

すりガラス効果（Glassmorphism）のCSSを、背景画像とスライダーでビジュアルに調整して、ワンクリックでコピーできるツール。

依存ライブラリゼロ。ブラウザでHTMLを開くだけで動きます。

## デモ

GitHub Pages で公開: `https://[your-username].github.io/glassmorphism-generator/`

## 使い方

1. 背景プリセット（5種）から選ぶか、画像をアップロード
2. スライダー5本でガラス効果を調整
   - Blur（ぼかし量）
   - Saturation（彩度）
   - Transparency（透明度）
   - Border Radius（角丸）
   - Border Opacity（縁の濃さ）
3. スタイルプリセット5種（iOS / Win11 / Music / Soft / Frosted）からワンクリック適用も可能
4. ガラスカード内のテキストは直接編集できます
5. `CSSをコピー` ボタンでクリップボードへ
6. `プレビューをPNGダウンロード` で完成形を画像として保存

## 技術構成

- HTML / CSS / JavaScript（バニラ）
- 外部ライブラリ・CDN なし
- PNGエクスポートは Canvas API + `ctx.filter` で実装

## ブラウザ対応

- Chrome / Edge: 完全対応
- Safari / iOS Safari: 対応（`-webkit-backdrop-filter` プレフィックス使用）
- Firefox: 対応

## ファイル構成

```
glassmorphism-generator/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── README.md
└── LICENSE
```

## ライセンス

MIT
