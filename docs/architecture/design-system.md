# Design System

> このドキュメントはポートフォリオサイトのデザインシステムの**唯一の真実**です。
> コードの現状を正確に反映します。理想や過去の計画は記載しません。
>
> **最終更新: 2026-12-20**（1. Typography を type system v2 に置き換え）

---

## 1. Typography

> **定義場所はひとつ**: [`src/design/type-scale.js`](../../src/design/type-scale.js)。
> Tailwind のプラグイン（`tailwind.config.js`）が、ここから `text-*` クラスと `--type-*` 変数を作る。
> Figma の文字スタイル（portfolio_v7、`<name>/en`・`<name>/jp`）も同じ値・同じ名前。
> 値を変えるときは type-scale.js を直し、v7 も合わせて直す。

### 1.1 考え方

- 文字の見た目は **8 つの名前つきスタイル**だけで決める。1 つの名前が、大きさ・行の高さ・字間・太さ・書体をまとめて決める。
- 大きさは **1 本の段（基準 17px、比 1.25）**から選ぶ: 14 · 17 · 21 · 27 · 33 · 42 · 52 · 65 · 81。
- 各スタイルは、スマホ（〜767px）と PC（768px〜）で段を 1 つずつ持つ。切り替えはスタイル自身がする（`md:text-*` は書かない）。
- **日本語は対になる値を持つ**。`:lang(ja)`（JP ページの `<html lang="ja">`）で自動的に切り替わる。漢字・かなは同じ px でも英字より大きく見えるので、見出し〜body-lg は EN×0.875 にし、行を広く・本文に 0.02em の字間をとる。
- **英字だけの文字（名前、"Timeline" などのラベル）は JP ページでも英語のスタイル**にする。要素に `lang="en"` を付ける（`latinLang()`、`src/lib/locale.ts`）。「Figmaで」のような混在はそのまま。

### 1.2 スタイル一覧

| 名前 | 用途 | EN SP / PC | 行 | 字間 | 太さ | JP SP / PC | 行 | 字間 | 太さ |
|---|---|---|---|---|---|---|---|---|---|
| `text-display` | ページの主題（ヒーローの名前、CV の名前） | 42 / 81 | 1.02 | -0.025em | 500 | 37 / 71 | 1.2 | 0 | 500 |
| `text-headline` | ページの見出し（h1） | 33 / 52 | 1.08 | -0.02em | 500 | 29 / 46 | 1.3 | 0 | 500 |
| `text-title` | 節の見出し（h2） | 27 / 33 | 1.15 | -0.012em | 600 | 24 / 29 | 1.4 | 0 | 500 |
| `text-subtitle` | 小見出し（h3）・カードの題 | 21 / 27 | 1.25 | -0.005em | 500 | 18 / 24 | 1.5 | 0 | 500 |
| `text-body-lg` | 導入文・メタ情報の値 | 17 / 21 | 1.55 | 0 | 300 | 17 / 18 | 1.9 | 0.02em | 300 |
| `text-body` | 本文 | 17 / 17 | 1.6 | 0 | 300 | 17 / 17 | 1.85 | 0.02em | 300 |
| `text-body-sm` | 図の説明・補足 | 14 / 14 | 1.5 | 0 | 400 | 14 / 14 | 1.75 | 0.02em | 400 |
| `text-label` | ラベル・日付・番号（Space Mono） | 14 / 14 | 1.4 | 0 | 400 | 14 / 14 | 1.5 | 0 | 400 |

body-lg / body は EN・JP とも 300（SF / Segoe UI / Roboto の Light、Noto Sans JP Light）で色は ink。灰色にしない（灰の地で薄れる）。400 は約 18px の濃い ink で重く見えた（2026-12-20 河野さん）。body-sm・label は 400。
書体: EN は端末の UI 書体（`-apple-system, 'Segoe UI', system-ui, …`）、JP は Noto Sans JP、`text-label` は Space Mono（日本語の字は Noto Sans JP にフォールバック）。
`body` には `text-body` が掛かっているので、スタイルを付けない文字も本文の見た目になる。

### 1.3 書いてよいこと・いけないこと（lint で止める）

`eslint.config.mjs` の `no-restricted-syntax` が、次を **error** にする。

- `text-[13px]` などの直書きの大きさ、`text-sm` など Tailwind 既定の大きさ
- `leading-*`（`leading-none` は、アイコンの中で 1 文字を中央に置くときだけ可）・`tracking-*`
- `font-medium` などの太さ、`font-sans` / `font-space-mono` などの書体
- `md:text-body` のような、スタイルへのブレークポイント指定
- 廃止した名前（`text-caption`、`text-heading-*` など。存在しないので何も効かない）
- `style={{ fontSize … }}` など、インライン style での文字の指定

太さを変えてよいのは、強調と「選択中」の印だけで、`font-semibold`（戻すときは `font-normal`）に限る。
`<strong>` / `<b>` は EN 600・JP 500。

**対象外**（理由つき）: `components/ui/`（shadcn。Tailwind の大きさのまま）、`app/print/`・`src/print/`（PDF。`text-pdf-*` を pt で持つ）、`app/preview/`・`app/[locale]/proto/`（試作ページ）、
他の画面やデータを縮小して描く図（`PluginCardDeckThumb`、`ColorAnalysisGrid`、`ColorSystemViz`、`TimelineShowcase`、`KushiDangoShowcase`、`GymSystemDiagram`）。
`src/components/proto/` は本番のヒーロー（読書の庭）が使っているので**対象**。

- 図は v2 以前の見た目のまま残す。旧クラスは当時の値を書き下ろした（例 `text-[length:var(--text-size-sm)] leading-[1.5]`）。
  `body` は `text-body`（17px / 1.6、JP は 1.85）を子に継がせるので、図の中で継承に頼る部分には `type-exempt`（`globals.css`。16px / 1.5 / システム書体 / 字間なし）を付ける。
- PDF も同じ理由で `.pdf-doc` が継承を 16px / 1.5 に戻し、見出し・強調の規則は `:not(:where(.pdf-doc *))` で PDF に掛けない。

### 1.4 PDF（レジュメ・ポートフォリオ）

PDF は印刷の単位（pt）で組むので、サイトのスタイルとは別に `text-pdf-display / headline / title / body / body-sm / label / caption` を持つ（`tailwind.config.js`。値は `src/print/print.css` の `--text-size-*`）。サイトのページに使わない。

### 1.5 廃止したもの（2026-12-20）

`text-heading-*`、`text-body-xs … body-4xl`、`text-caption-*`、`text-title-lg / title-sm`、`text-body-lg-jp`、`tracking-display / heading / label / caps`、
`useFonts` の `getBodyFontClass` / `getHeadingFontClass` / `jpFontSize`（JP の切り替えは `:lang(ja)` がする）。
いずれも 8 つのスタイルに置き換え済み。対応表は `scripts/design-audit/migrate-type-v2.mjs`。

---

## 2. Color

### 2.1 セマンティックカラートークン

**定義場所**: `app/globals.css` の `:root` + `tailwind.config.js`

| CSS 変数 | 値 | Tailwind クラス | 用途 |
|---|---|---|---|
| `--ink` | `#0A0A0A` | `text-ink` | 見出し、主要テキスト |
| `--ink-secondary` | `#333333` | `text-ink-secondary` | サブタイトル、副次テキスト |
| `--ink-tertiary` | `#71717a` | `text-ink-tertiary` | ラベル、キャプション |
| `--ink-muted` | `rgba(0,0,0,0.56)` | `text-ink-muted` | CTA ボタンテキスト等 |
| `--surface` | `#fcfbfc` | `bg-surface` | ページ背景 |
| `--surface-muted` | `#f5f5f7` | `bg-surface-muted` | タグ背景、TL;DR セクション |
| `--line-subtle` | `#e4e4e7` | `border-line-subtle` | コンテンツ内区切り |
| `--line-section` | `#d4d4d8` | `border-line-section` | セクション区切り |

### 2.2 既存カラー（維持）

- **Tailwind gray scale** (gray-50 ~ gray-900): コンポーネント内で使用
- **shadcn/ui HSL tokens** (`--foreground`, `--muted`, `--primary` 等): UI コンポーネントで使用
- **accent**: `#007aff` (Apple Blue)

### 2.2.1 ロゴの色: 海松色（みるいろ）`#596327`

- 適用先: `public/icon.svg`（ヘッダーのロゴとファビコンが共有）。白地に海松色の線と「i」
- RGB 89 / 99 / 39。白地とのコントラスト約 6.6:1（48px でも判読十分）
- 選んだ理由（2026-11-12）: 「みる」は「見る」と同じ音で、視覚を扱うデザイナーに合う。
  海藻（ミル）由来の色で、海と植物の両方を含む。海藻は植物ではない不思議さ、地球のどこにでもあること、
  新しい素材として世界で注目されていることも含めて選んだ
- 出典: 伝統色のいろは「海松色」https://irocore.com/miruiro/

### 2.3 置換マッピング（段階的に適用）

| 旧（hardcoded） | 新（セマンティック） |
|---|---|
| `text-black`, `text-[#0A0A0A]`, `text-[#171717]`, `text-[#101828]` | `text-ink` |
| `text-[#333333]`, `text-[#002a38]` | `text-ink-secondary` |
| `text-gray-500`, `text-[#696969]`, `text-[#656d76]` | `text-ink-tertiary` |
| `text-[#0000008f]` | `text-ink-muted` |
| `bg-[#f5f5f7]`, `bg-[#eeedee]` | `bg-surface-muted` |
| `border-gray-400` | `border-line-section` |

---

## 3. Spacing

Tailwind デフォルトスペーシングを使用。カスタム変数は定義しない。

### 3.1 ページレベル

| 用途 | クラス | 値 |
|---|---|---|
| ページ上下余白 | `my-24 md:mt-28 md:mb-16` | 96px / md: 112px top, 64px bottom |
| ヒーローセクション後 | `mb-0 md:mb-8` | 0 / md: 32px |
| ヒーローのモバイル全幅 | `-mx-6 md:mx-0` | -24px / md: 0 |

### 3.2 セクションレベル

| 用途 | クラス | 値 |
|---|---|---|
| セクション間パディング | `py-8` | 32px top & bottom |
| プロジェクト情報セクション | `pt-4 pb-8` | 16px top, 32px bottom |

### 3.3 要素レベル

| 用途 | クラス | 値 |
|---|---|---|
| h2 下マージン | `mb-6` | 24px |
| h3 下マージン | `mb-4` | 16px |
| h3 下マージン（Reflection 等） | `mb-3` | 12px |
| 本文段落間 | `mb-4` | 16px |
| 本文段落間（長文・画像前後） | `mb-6` | 24px |
| サブセクション間 | `mb-8` | 32px |
| 大ブロック間 | `mb-12` | 48px |
| メタラベルとキャプション | `mb-2` | 8px |

### 3.4 コンポーネントレベル

| 用途 | クラス | 値 |
|---|---|---|
| タグピル | `px-3 py-1` | 12px / 4px |
| CTA ボタン | `px-6 py-3` | 24px / 12px |
| メタグリッド | `gap-6` | 24px |
| サイドバーナビ間隔 | `space-y-3` | 12px |

---

## 4. Layout

### 4.1 最大幅

| 用途 | クラス | 値 |
|---|---|---|
| メインレイアウト | `max-w-6xl mx-auto px-6` | 1152px |
| Work ページ本文 + サイドバー | `max-w-7xl` | 1280px |
| プロジェクト情報 | `max-w-[1028px]` | 1028px |
| Google UX ページ | `max-w-[896px]` | 896px |

### 4.2 Work ページレイアウト

```
┌──────────────────────────────────────────┐
│ Hero (max-w-7xl or full-width)           │
├──────────────────────────────────────────┤
│ Project Info (max-w-[1028px])            │
├──────────────────────────────────────────┤
│ Main Content (80%)  │ Sidebar (20%)      │
│ (max-w-7xl)         │ sticky top-24      │
└──────────────────────────────────────────┘
```

### 4.3 レスポンシブブレークポイント

- **Mobile**: default (< 768px)
- **Desktop**: `md:` prefix (>= 768px)

---

## 5. Components

### 5.1 タグ

```tsx
<span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
  Tag Name
</span>
```

### 5.2 メタラベル（Timeline, My Skills 等）

```tsx
// WorkMetaGrid を使う。ラベルは英字だけなら lang="en"（latinLang）
<span lang="en" className="text-label font-semibold text-ink-tertiary mb-2 block">
  Label
</span>
<p className="text-body-lg">
  Value
</p>
```

### 5.3 CTA ボタン（サイトを見る）

```tsx
<a className="relative flex items-center justify-center px-6 py-3 rounded-[100px] text-ink-muted hover:text-white cursor-pointer transition-[color] duration-300 whitespace-nowrap overflow-hidden group">
  <span className="relative z-10 text-body-lg font-semibold">
    {t('common.goToSite')}
  </span>
</a>
```

### 5.3.1 矢印リンク（ArrowLink）— 別のページへ移る「… →」

`src/components/ArrowLink.tsx`。本文の中の「〜を見る →」は全てこれを使う（2026-12-20）。

```tsx
<p className="text-body">
  1本の木が1冊の本。<ArrowLink href={href}>読書リストの278冊をすべて見る</ArrowLink>
</p>
<ArrowLink href={url} external>{t('viewProject')}</ArrowLink>
```

- 細い灰色の下線（`decoration-line-section`、文字から 4px 下）。hover で下線が ink になる。スマホには hover が無いので、下線で「押せる」と分かるようにする
- 矢印は下線の外、読み上げでは読まない
- 押せるのは動作（「〜を見る」）だけ。説明文はリンクの外に普通の文字で置く
- `external` で新しいタブ（他のサイト）。サイト内は next/link
- 文字の大きさと色は外側の文字スタイルに従う（既定 `text-body`、`text-ink`）

### 5.4 GitHub リポジトリリンク

```tsx
<a className="inline-flex items-center gap-2">
  {/* GitHub SVG icon */}
  <span className="text-body-lg text-ink-tertiary">owner</span>
  <span className="text-body-lg text-ink-tertiary">/</span>
  <span className="text-body-lg font-semibold text-ink">repo</span>
</a>
```

### 5.5 サイドバーナビ

```tsx
// WorkSidebar に1つだけ持つ。節は text-body、小見出しは text-body-sm。
// 現在の節は濃さ（opacity）と 3px の横移動で示し、大きさ・太さは変えない。
className={`text-left text-body text-ink transition-[opacity,transform] duration-300 ${active ? 'translate-x-[3px] opacity-100' : 'opacity-50'}`}
```

### 5.6 画像スタイル

角丸は**トークン `rounded-media`**（`--radius-media` = 8px）。影は付けない（河野さんの美意識で、ドロップシャドウの多用は NG）。
`rounded-lg` や `style={{ borderRadius }}` を直書きしない。

```tsx
<Image className="w-full h-auto rounded-media" />
```

### 5.7 Work カード（トップ）

**3枚とも `src/components/work/WorkCard.tsx` を通す。** 個別に JSX を書かない。
`scripts/verify-work-cards.mjs` が 1440 / 768 / 390px で全カードの数値を比べ、1つでも違えば失敗する。

| 項目 | 値 | トークン / 根拠 |
|---|---|---|
| サムネの比率 | **8:5** | 詳細ページのヒーロー `aspect-[8/5]`、`TransitionOverlay.tsx` の `heightRatio = 5/8` と同じ。3か所一緒に変える |
| 外枠 | `p-2 rounded-card bg-surface-muted` | 絵の地色がページの地に近くても縁が読める（2026-09-23 河野の決定） |
| 画像の角丸 | `rounded-media`（8px） | |
| タグ | `text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary` | `md:` でサイズを変えない（`text-label` が自動でレスポンシブ） |
| ノード型のサムネ | `thumbClassName="bg-surface-raised"` | 図版を組むもの（figma-plugins のデッキ）だけ |
| 年と役割の1行 | `meta` に `projects.<key>.meta`。`text-body-sm text-ink-secondary`、タイトル行の下（`mb-2`）、説明の上（`mb-4`） | 書類選考で、一覧だけで時期と担当が分かるように（2026-12-04 河野の決定）。3枚とも必ず渡す |

出典: NN/g「Consistency and Standards」（https://www.nngroup.com/articles/ten-usability-heuristics/）、NN/g「Cards」の
"using a consistent visual treatment of items that will be compared"（https://www.nngroup.com/articles/cards-component/）。
**8:5 を選んだ理由（行き先のヒーローと同じ比率にして、カードが行き先を予告する）は出典のない推論。**

### 5.8 ケーススタディの図版とヒーロー

- ヒーロー: 全幅、`aspect-[8/5]`、地色は `bg-surface-muted` か `bg-surface-raised`（任意の16進数を書かない）
- 本文の図版: **16:9（1200×675）**。縦長にしたいときは、別の図に分けるか、並べて16:9に収める
- 図版の角丸: `rounded-media`。キャプションは `figcaption`（`text-label`）
- 画像の中に文字を焼き込まない（言語で読めなくなる）。必要なら `-en` / `-jp` を別ファイルにする
- 情報カード（`p-5 md:p-6 rounded-xl bg-surface-muted`）は ukiyoe と同じ寸法
- 区切り線は `border-line-section`（`border-black/10` を使わない）

---

## 6. Base Styles

**定義場所**: `app/globals.css`

```css
body { @apply text-body; }               /* スタイルのない文字も本文の見た目 */
h1, h2, h3, h4, h5, h6 { font-weight: 600; }
:where(h1, h2, h3, h4, h5, h6):lang(ja) { font-weight: 500; }
strong, b { font-weight: 600; }
:where(strong, b):lang(ja) { font-weight: 500; }
```

---

## 7. Dead Code（削除候補）

以下のファイルはどこからも import されておらず、削除可能:

- `src/lib/fonts.tsx` — `src/hooks/useFonts.ts` と重複する未使用ファイル
- `styles/globals.css` — 全行コメントアウト済み。8pt スペーシングスケールの残骸

---

## 8. Migration Notes

### hardcoded hex → セマンティックトークンへの移行

各ページで段階的に以下を置換する:

1. `text-black` / `text-[#0A0A0A]` / `text-[#171717]` → `text-ink`
2. `text-[#333333]` / `text-[#002a38]` → `text-ink-secondary`
3. `text-gray-500` / `text-[#696969]` → `text-ink-tertiary`
4. `text-[#0000008f]` → `text-ink-muted`
5. `bg-[#f5f5f7]` / `bg-[#eeedee]` → `bg-surface-muted`
6. `border-gray-400` → `border-line-section`

### インライン style の排除

全ての heading で `style={{ fontFamily: '...', fontWeight: 500 }}` を削除し、`getHeadingFontClass()` を className に追加する。

---

## 関連ファイル

| ファイル | 内容 |
|---|---|
| `tailwind.config.js` | フォントサイズ、カラー、フォントファミリーの定義 |
| `app/globals.css` | CSS 変数、base layer、フォント読み込み |
| `src/hooks/useFonts.ts` | 言語別フォント適用フック |
