# D·Tr · 立体カメラ遷移

> カメラが現在画面を貫いて次画面へ潜り込む 3D ページ遷移。現在の画面は手前へ飛び抜け、次の画面が奥から迫り上がってくる。Pure CSS 3D（perspective + translateZ）、WebGL なし。画面には窓が開いていて、止まっているときも、奥で待つ次の画面が小さく見える。

**Live demo**: https://torifo.github.io/animation-camera-dive/

![動きの見本](./preview.gif)

## 概要

| 項目 | 内容 |
|---|---|
| ジャンル | D · 3D・空間 |
| 用途 | Tr · ページ遷移 |
| 主な参考 | Bruno Simon portfolio |
| 依存 | なし（Pure HTML + CSS + Vanilla JS） |
| 推奨配置 | フルスクリーンのセクション切り替え、ポートフォリオ、オンボーディング |


## スキルとして導入 / Install as a skill

このリポジトリは Claude Code / Codex CLI 共通の **`SKILL.md`**（オープン標準）を同梱しており、AI エージェントのスキルとして使えます。リポジトリ自体をスキルディレクトリへリンクするだけです。

This repo ships a cross-agent **`SKILL.md`** (open standard) usable by both Claude Code and Codex CLI. Just link the repo into the agent's skills directory.

```bash
# Claude Code
ln -s "$(pwd)" ~/.claude/skills/anim-camera-dive
# Codex CLI
ln -s "$(pwd)" ~/.codex/skills/anim-camera-dive
```

エージェントを再起動すると `description` に基づき自動でマッチします（スキル名: `anim-camera-dive`）。
Restart the agent; it is matched automatically by the skill's `description` (skill name: `anim-camera-dive`).

## 仕組み

`.deck` に `perspective` を掛け、`.screen` を奥へ等間隔に並べる。JS が書くのはカメラの位置 `--_at`（0 で 1 枚目の正面、1 で 2 枚目の正面）と `data-state` だけで、各画面の奥行きは CSS が `--_at` と自分の番号 `--_i` の差から決める。

| 状態 | transform | 見え方 | 意味 |
|---|---|---|---|
| `active` | `translateZ(0)` | 正面いっぱい | カメラ正面（表示中） |
| `next` | `translateZ(-depth)` | 手前の画面の窓から小さく見える | 奥に待機 → 迫ってくる |
| `prev` | `translateZ(+pass)` | 窓が枠の外まで広がり、見えなくなる | 手前へ通過 → 飛び抜けた |

進む：現在画面が `active → prev`（手前へ拡大し、窓が枠の外まで広がる＝カメラが貫通）、次画面が `next → active`（奥から原寸へ迫る）。戻る：対称に、現在画面が `active → next`（奥へ引く）、前画面が `prev → active`（手前から戻る）。

窓は `clip-path` で切り抜いた穴で、最後の画面には開けない。穴の中に見える通路（線と床）は `.deck` の背景で、カメラが向かう点（`--cam-x`・`--cam-y`）に集まる。

`transition` で transform を補間するだけなので、フレームループ不要・GPU 合成。払っている間は `pointermove` のたびに `--_at` へ途中の値を入れる。触れている間は `perspective` を少し伸ばし、窓の奥だけを近づける。初めて画面に入ったときに 1 回だけ、少し手前から最初の画面へ進んで見せる。

## 組み込み手順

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

## カスタマイズ可能な CSS 変数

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

## アクセシビリティ

- `prefers-reduced-motion: reduce` のとき、進む動きを出さず、その場で入れ替えて短くフェードする。止まった姿（窓の奥に次の画面が見える）は同じ
- 非アクティブ画面は `aria-hidden="true"` と `inert`。奥の画面のリンクに Tab で入らない
- 端のボタンは `disabled` でなく `aria-disabled`。押し続けてもフォーカスが外れず、`← / →` が効く
- 番号（`data-deck-count`）は `role="status"` で、替わるたびに読み上げられる

## 制約 / 既知の挙動

- 遷移中も押せる。続けて押すと、その位置から次の画面へ向かい直す（連打のロックは無い）
- `.deck` は `overflow:clip` で枠外を切る。`prev` 画面は `--cam-pass` まで来ると枠の外に出て、描かれなくなる
- 窓の所は切り抜かれる。`.screen` の余白が窓を避ける（広い枠は右、狭い枠は下）ので、余白を上書きするときは窓に文字を重ねない
- 画面数が非常に多い場合でも全 `.screen` が DOM に常駐する。描くのは今の画面と奥の 3 枚まで（重い中身なら遅延描画を別途検討）
- 払って動かせるように、`.deck` の中の文字は選択できない

## ライセンス

[MIT](LICENSE) © 2026 torifo

ANIMATION DESIGN STUDY の一部として公開（コピペ自由）。
