---
name: anim-camera-dive
description: "3d / spatial page-transition animation (pure HTML/CSS/JS, no deps). Use when you need a page-transition effect with a 3D / spatial feel — e.g. フルスクリーンのセクション切り替え、ポートフォリオ、オンボーディング. カメラが現在画面を貫いて次画面へ潜り込む 3D ページ遷移。現在の画面は手前へ飛び抜け、次の画面が奥から迫り上がってくる。Pure CSS 3D（perspective + translateZ）、WebGL なし。"
---

# anim-camera-dive (D·Tr · 立体カメラ遷移)

Pure HTML + CSS + vanilla JS, **zero dependencies**. カメラが現在画面を貫いて次画面へ潜り込む 3D ページ遷移。現在の画面は手前へ飛び抜け、次の画面が奥から迫り上がってくる。Pure CSS 3D（perspective + translateZ）、WebGL なし。画面には窓が開いていて、止まっているときも、奥で待つ次の画面が小さく見える。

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

`style.css` の `COMPONENT` の印の中と、`script.js` を移植先へ。外部依存ゼロ。

### 2. マークアップ

```html
<link rel="stylesheet" href="./camera-dive.css">

<div class="camera" data-camera-deck>
  <div class="deck" role="group" aria-label="奥へ続く 3 つの画面">
    <section class="screen">
      <span class="screen-no">01</span>
      <h2 class="screen-title">WORK</h2>
      <p class="screen-text">文節の切れ目に<wbr>wbr を入れると、<wbr>そこで折り返す。</p>
    </section>
    <section class="screen">…画面2…</section>
    <section class="screen">…画面3…</section>
  </div>

  <!-- 任意のコントロール（あれば自動で配線される） -->
  <div class="deck-ui">
    <button class="deck-btn" type="button" data-deck-prev aria-label="前の画面">←</button>
    <div class="deck-dots" data-deck-dots></div>
    <button class="deck-btn" type="button" data-deck-next aria-label="次の画面">→</button>
  </div>
  <span class="deck-count" data-deck-count role="status"></span>
</div>

<script src="./camera-dive.js"></script>
```

- `.deck` の直下には `.screen` だけを置く。枚数と中身は自由で、中のリンクやボタンを押しても画面は進まない
- `data-deck-prev` / `data-deck-next` / `data-deck-dots` / `data-deck-count` は任意。置けば JS が自動配線
- ドットは JS が `.screen` の数だけ自動生成
- 奥へ並ぶのは、JS が `.camera` に `camera--on` を付けてから。JS が動かないときは、画面が縦に並んで全部読める

操作は、指もマウスも同じ。

| 操作 | 動き |
|---|---|
| 画面を押す | 次へ。最後の画面では最初まで引き返す |
| 左へ払う／右へ払う | 次へ／前へ。払っている間はカメラが付いてきて、足りなければ戻る |
| `← / →` キー | 前へ／次へ（`.camera` の中にフォーカスがあるとき） |
| Tab で画面を選んで Enter・Space | 画面を押すのと同じ |
| prev / next ボタン、ドット | 前へ／次へ、その画面へ |

### 3. 画面ごとの背景

デモでは `.screen--a … --d` のクラスで背景色を差し替えている。任意のクラス／インラインスタイルで自由に。

## Customize / カスタマイズ
### カスタマイズ可能な CSS 変数
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--cam-perspective` | 遠近の強さ（小さいほど誇張される） | `1200px` |
| `--cam-depth` | `next` 画面が待機する奥行き | `2400px` |
| `--cam-pass` | `prev` 画面が手前へ飛ぶ距離。`--cam-perspective` より小さく | `1100px` |
| `--cam-window` | 窓の大きさ（画面に対する割合） | `.42`（狭い枠 `.5`） |
| `--cam-x` / `--cam-y` | 窓の位置。カメラが向かう点（0〜1） | `.8` / `.5`（狭い枠 `.5` / `.82`） |
| `--cam-wall` | 画面と画面の間の通路の色 | `#d8d6cc` |
| `--cam-dur` | 遷移時間 | `900ms` |
| `--cam-ease` | イージング | `cubic-bezier(.7,0,.2,1)` |
| `--cam-stage` | ステージ（カメラ枠）の高さ。文字が多ければ伸びる | `clamp(20rem,72svh,680px)` |

> 狭い枠は、`.camera` の中身の幅が 560px 未満のとき（画面の幅ではない）。

### よくある調整例

```css
/* 誇張を強く（突き抜け感アップ） */
.camera{ --cam-perspective:800px; --cam-pass:760px; }

/* フルビューポートのステージに */
.camera{ --cam-stage:100svh; max-width:none; margin:0; padding:0; }
```

## 流用するときの決まり / Rules when reusing
- **使う所 / Where:** 順に見せたい 3〜6 枚の切り替え（ポートフォリオ、オンボーディング、章の頭）。1 枚ずつしか見えないので、見比べる一覧・何度も行き来する作業画面・長い文章には使わない。 / For 3–6 panels seen in order. Not for lists people compare, task screens, or long reading.
- **文字と枚数 / Text & count:** 窓の分だけ文字の場所が狭い。題は 1 語（英字 7 字まで）、本文は 50 字ほどまで。長いと枠ごと縦に伸びる。ドットは幅 360px で 4 つまで 1 段。 / One-word titles, about 50 Japanese characters of body. Longer text makes the whole stage taller.
- **指 / Touch:** 横に払うとカメラが指に付いてきて、離すと進むか戻る。縦の流しと拡大は止めないので、`touch-action:pan-y pinch-zoom` を消さない。`.deck` の中の文字は選択できなくなる。 / The camera follows a sideways swipe. Keep `touch-action`; text inside `.deck` is not selectable.
- **動きを減らす設定 / Reduced motion:** 奥行きのある姿は同じまま、進む動きを出さず、その場で入れ替えて短くフェードする。足した動きは `@media(prefers-reduced-motion:no-preference)` の中に書く。 / Same resting view, no travel: panels swap in place with a short fade.
- **軽さ / Cost:** 毎コマ動く JS は無く、潜る動きは `transform` だけ。描くのは今の画面と奥の 3 枚まで。画面の中に置く動画や回り続ける動きは、`.screen[data-state="active"]` の間だけ動かす。 / No per-frame JS. Run video or loops only while the panel is `active`.
- **やってはいけないこと / Don't:** `--cam-pass` を `--cam-perspective` 以上にしない（カメラの後ろへ回る）。`--cam-window` を、奥の画面の見かけの大きさ「perspective ÷（perspective＋depth）」（既定で .33）より小さくしない（通路が隠れて奥行きが消える）。窓の所に文字やボタンを置かない（切り抜かれて見えない）。 / Keep `--cam-pass` below `--cam-perspective`, keep the window larger than the panel behind it, and keep content out of the window.

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
