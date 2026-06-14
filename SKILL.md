---
name: anim-camera-dive
description: "3d / spatial page-transition animation (pure HTML/CSS/JS, no deps). Use when you need a page-transition effect with a 3D / spatial feel — e.g. フルスクリーンのセクション切り替え、ポートフォリオ、オンボーディング. カメラが現在画面を貫いて次画面へ潜り込む 3D ページ遷移。現在の画面は手前へ飛び抜け、次の画面が奥から迫り上がってくる。Pure CSS 3D（perspective + translateZ）、WebGL なし。"
---

# anim-camera-dive (D·Tr · 立体カメラ遷移)

Pure HTML + CSS + vanilla JS, **zero dependencies**. カメラが現在画面を貫いて次画面へ潜り込む 3D ページ遷移。現在の画面は手前へ飛び抜け、次の画面が奥から迫り上がってくる。Pure CSS 3D（perspective + translateZ）、WebGL なし。

## When to use / 使いどころ
- **EN:** a *page-transition* effect with a *3D / spatial* feel.
- **JP:** 3D・空間 × ページ遷移。推奨配置: フルスクリーンのセクション切り替え、ポートフォリオ、オンボーディング

## Bundled assets / 同梱アセット
This skill folder is the reference implementation — copy from these files:
- `index.html` — full working demo (open to preview)
- `style.css` — component styles
- `script.js` — the self-contained logic
- `README.md` — full human-facing doc (JP): mechanism, accessibility, constraints

## How to apply / 組み込み手順
Copy the component CSS block from `style.css` and the script from `script.js` (no build step), then follow the markup/parameters below.

### 1. 2 ファイルをコピー

`style.css` と `script.js` を移植先へ。外部依存ゼロ。

### 2. マークアップ

```html
<link rel="stylesheet" href="./camera-dive.css">

<div class="camera" data-camera-deck>
  <div class="deck">
    <section class="screen">…画面1…</section>
    <section class="screen">…画面2…</section>
    <section class="screen">…画面3…</section>
  </div>

  <!-- 任意のコントロール（あれば自動で配線される） -->
  <div class="deck-ui">
    <button class="deck-btn" data-deck-prev aria-label="前">←</button>
    <div class="deck-dots" data-deck-dots></div>
    <button class="deck-btn" data-deck-next aria-label="次">→</button>
  </div>
  <span class="deck-count" data-deck-count></span>
</div>

<script src="./camera-dive.js"></script>
```

- `.screen` は何枚でも可。中身は自由
- `data-deck-prev` / `data-deck-next` / `data-deck-dots` / `data-deck-count` は任意。置けば JS が自動配線
- ドットは JS が `.screen` の数だけ自動生成
- `← / →` キーでも移動（`.camera` にフォーカス／ホバー中）

### 3. 画面ごとの背景

デモでは `.screen--a … --d` のクラスで背景色を差し替えている。任意のクラス／インラインスタイルで自由に。

## Customize / カスタマイズ
### カスタマイズ可能な CSS 変数
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--cam-perspective` | 遠近の強さ（小さいほど誇張される） | `1200px` |
| `--cam-depth` | `next` 画面が待機する奥行き | `1500px` |
| `--cam-pass` | `prev` 画面が手前へ飛ぶ距離 | `800px` |
| `--cam-dur` | 遷移時間 | `900ms` |
| `--cam-ease` | イージング | `cubic-bezier(.7,0,.2,1)` |
| `--cam-stage` | ステージ（カメラ枠）の高さ | `min(80vh,680px)` |

> `--cam-dur` を変えたら、`script.js` の連打ロック時間（既定 700ms）も合わせて調整すると気持ちよい。

### よくある調整例

```css
/* 誇張を強く（突き抜け感アップ） */
.camera{ --cam-perspective:800px; --cam-pass:1100px; }

/* フルビューポートのステージに */
.camera{ --cam-stage:100vh; }
```

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
