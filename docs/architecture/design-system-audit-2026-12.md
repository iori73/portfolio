# デザインシステム監査（段階 1）— 2026-12-19

デザインシステムを根本から作り直す前の基準値。段階 2 で各要素を移したら、同じスクリプトで測り直して比べる。
報告のページ（承認用）: Artifact「デザインシステム監査 2026-12」 https://claude.ai/artifact/Nq4V7FEBaKNJY8YKH9qQfx

対象: origin/main fda19d1（#328）。範囲: app・src・components（PDF 用も含む）。

## 再現の手順

```sh
node scripts/design-audit/count-classes.mjs . /tmp/classes.json          # コードの class を要素ごとに分類
node scripts/design-audit/measure-rendered.mjs /tmp/rendered.json         # 本番 9 ページ × PC1440/SP390 × en/jp
node scripts/design-audit/summarize-rendered.cjs /tmp/rendered.json 30    # 描かれた文字スタイルの組み合わせ
```

## 基準値

| 指標 | 値 |
|---|---|
| 本番で描かれた文字スタイルの種類（サイズ×行の高さ×字間×太さ×書体） | PC EN 71 / PC JP 82 / SP EN 68 / SP JP 77 |
| 本番の文字サイズの種類 | 13（PC: 7 8 9 13 14 15 16 18 21 24 32 48 56） |
| 文字サイズの指定 | 名前つき 715 / Tailwind 標準 127 / 古い段 114 / 直書き 36（9 ファイル）→ 外 28% |
| leading / tracking の上書き | leading-[..] 76・名前 45 / tracking-[..] 56・名前 21（定義済みトークンは caps 2 回のみ） |
| 太さ | medium 106 / semibold 66 / bold 14 / light 3（Space Mono に semibold 約 24） |
| 書体 | font-sans（ui-sans-serif）が 10 ファイルに残り、JP の本文がこれで描かれる。CV の JP 見出しが system のまま |
| 色の指定 | トークン 720 / Tailwind 標準 262 / 直書き 70（多くは浮世絵・Figma ブランド・グラフの内容の色） |
| コントラスト | 24px 未満の文字で 4.5:1 未満は 0（飾りの ◆ を除く） |
| 余白 | 1,767 が 4px 刻み、直書き 35。意味の名前なし。max-w-[896px] 15・[1028px] 5 |
| 角丸 | media 27・card 3・pill 3 / rounded-lg 66・full 58・[..] 23 |
| 影 | elevation-1〜3 は 0 回 / shadow-sm ほか 42 |
| 動き | duration-[数字] 117（900 が 61）。--duration-* はクラスから呼べない |

## 3 か所の食い違い（コード / Figma portfolio_v6 / docs）

- 書体の変数: Figma の family/heading-en = Switzer、family/label = Space Grotesk（#306 の前のまま）。docs も Switzer・Helvetica Neue・Space Grotesk・Merriweather
- caption（--text-size-xs）: コード 14px / Figma 13 / docs 13
- 色: 値はコードと Figma で一致、名前が違う（ink/surface/line ↔ text/surface/border）。docs の値は古い（surface #fcfbfc など）
- accent/live: Figma #30d158 / コードは海松色 #596327
- 文字スタイル: Figma 54 個（PC と SP で別名、nav・meta・section-label・sub-label・detail/jp・button/jp・micro はコードに無い）

## メモ

- 試作 draft PR #301 には text-[..] が 99（13 ファイル）と存在しない font-helvetica-neue がある。移さずに新しい段で組み直す。
- Figma の画面フレームがどの程度スタイルに結びついているかは未計測（大きなページで MCP が切れるおそれ）。
