'use client';

// PROTOTYPE (not for main): the reading list as small multiples — one planting plot per genre, every book a tree
// seen from above (owner's Figma 860:2687: "genre ごとに small multiples、大小さまざまな rendering、
// ただの丸でなく樹冠を上から見て手描きした形").
//   genre  → its own plot, and the crown's shape and paint
//   time on the list → crown size (planted earlier, grown bigger; one scale for every plot so plots compare).
//            Not pages: Notion has a page count for only 12 of 313 books.
//   status → paint: read = a fully painted crown, reading = a young painted crown inside the outline it will fill,
//            want to read = pale tree-ring strokes (palette j; earlier a pencil sketch), paused = faded paint, let go = a stump
//   date   → planting order (completed date if read, else the date added): oldest top left, newest bottom right
//   several genres → the book is planted in each of its genres' plots, and its crown mixes their paints
// Painted by hand in code, as in BooksForest / the 点描 renderer: lumpy dots, paint that varies dab by dab, warm paper.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { useBodyFont, useHeadingFont } from '@/src/hooks/useFonts';
import { titleLines } from './data/books-en';
import { enAuthorFor } from './data/authors-en';
import { layer, isVectorMode, makeCanvas, makePath, VecCanvas } from './vectorCanvas';
import { BOOKS_ARE_SAMPLE, bookData, type Book, type BookData, type BookStatus, type Genre } from './data/books';
import { latinLang } from '@/src/lib/locale';

/* ------------------------------------------------------------------ vocabulary */

type HSL = [number, number, number];
type Crown = 'cluster' | 'needles' | 'burst' | 'blossom' | 'disc' | 'berry' | 'bush';
type Stage = 'tree' | 'young' | 'sketch' | 'stump';

export const GENRES: Record<Genre, { jp: string; en: string; crown: Crown; paint: HSL }> = {
  design: { jp: 'デザイン', en: 'Design', crown: 'cluster', paint: [78, 34, 42] },
  science: { jp: '科学', en: 'Science', crown: 'burst', paint: [174, 52, 40] },
  business: { jp: 'ビジネス', en: 'Business', crown: 'needles', paint: [152, 30, 31] },
  selfdev: { jp: '自己成長', en: 'Self development', crown: 'bush', paint: [92, 36, 56] },
  technology: { jp: 'テクノロジー', en: 'Technology', crown: 'burst', paint: [208, 42, 46] },
  psychology: { jp: '心理学', en: 'Psychology', crown: 'berry', paint: [318, 30, 40] },
  nature: { jp: '自然', en: 'Nature', crown: 'cluster', paint: [128, 38, 33] },
  productivity: { jp: '生産性', en: 'Productivity', crown: 'disc', paint: [43, 74, 54] },
  finance: { jp: 'お金', en: 'Finance', crown: 'disc', paint: [24, 58, 50] },
  language: { jp: '言語', en: 'Language', crown: 'blossom', paint: [258, 30, 62] },
  history: { jp: '歴史', en: 'History', crown: 'needles', paint: [28, 32, 38] },
  culture: { jp: '文化', en: 'Culture', crown: 'blossom', paint: [340, 50, 68] },
  society: { jp: '社会', en: 'Society', crown: 'berry', paint: [6, 50, 50] },
  philosophy: { jp: '哲学', en: 'Philosophy', crown: 'bush', paint: [205, 18, 52] },
  relationships: { jp: '人間関係', en: 'Relationships', crown: 'blossom', paint: [12, 62, 70] },
  fiction: { jp: '小説', en: 'Fiction', crown: 'blossom', paint: [296, 34, 62] },
  none: { jp: '未分類', en: 'No genre yet', crown: 'bush', paint: [38, 10, 58] },
};
export const ORDER = Object.keys(GENRES) as Genre[];

export const STATUS: Record<BookStatus, { jp: string; en: string; stage: Stage; muted?: boolean }> = {
  Read: { jp: '読了', en: 'Read', stage: 'tree' },
  Reading: { jp: '読書中', en: 'Reading', stage: 'young' },
  Paused: { jp: '中断中', en: 'Paused', stage: 'young', muted: true },
  'To Read': { jp: '読みたい', en: 'Want to read', stage: 'sketch' },
  Archived: { jp: 'アーカイブ', en: 'Archived', stage: 'stump' }, // owner 12-16: 手放したは違和感、アーカイブが自然
};

/** Colour trial (owner 12-16: 色を再考したい。もう少し expressive で lively に。genres の色は好き): ?palette=a|b|c on the prototype.
 *  The genre hues stay; what changes is how "want to read" (78% of the books) is drawn, the ground, and how strong the paint is.
 *  a = ink drawing (lines in the genre colour), b = watercolour garden (washes, tinted plots), c = bold poster (hatching, saturated),
 *  d = painted tiles: each plot an opaque block of its genre colour, like a gouache bingo card (owner's Pinterest, 12-16),
 *  e = fresh fields: d with fresher, stronger tile colours and a print grain (seasonal posters, Paper Routes guides),
 *  f = the owner's colour taste put into words (memory user_color_preferences, owner: これで作って): white paper, light flat tiles
 *      with grain, deep read trees, white "want to read" shapes with an ink edge, and a coral ring on the books being read now,
 *  g = today's colours with a thicker, darker outer line (owner: 外の線を少し太く), h = f toned down (owner: f は vivid すぎ),
 *  i = crisp: today's hues and ground, g's line, and each tree a little clearer — paint less see-through, a wider light-to-dark
 *      spread in the crown, the grey shadow lighter and tinted with the tree's colour (owner: foggy な感じ？木の contrast をわずかに),
 *  j = i, plus lightness set per role in OKLCH from the colour research (12-16): plots and want-to-read fills are solid light
 *      tints of the genre hue (a 7% wash loses blue and mauve), want-to-read gets a darker line of its own hue, reading = coral ring. */
export const PAL: '' | 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' = typeof window === 'undefined' ? 'j' : (({ old: '', a: 'a', b: 'b', c: 'c', d: 'd', e: 'e', f: 'f', g: 'g', h: 'h', i: 'i', j: 'j' } as const)[new URLSearchParams(window.location.search).get('palette') ?? ''] ?? 'j');
// 2026-12-16: the owner chose j (tree-ring strokes, edge from value) — it is now the default on server and client. ?palette=old shows the earlier look.
/** Colour concepts on top of j (owner 12-17: 色の探索はプロトで。複数案を見比べたい). ?colour=<key> keeps j's way of painting
 *  and changes only the hues, the light-to-dark spread, the paper and the plot wash. Compare them at /proto/interests/colours.
 *  dentou = Japanese traditional colours (伝統色) per genre, low chroma but deep; mori = greens and blues lead, warm only for
 *  three genres (the owner's taste: 自然の緑と青が主・暖色は少し); suri = a few print inks (risograph-like), tints of each;
 *  noutan = today's hues with a wide light-to-dark spread (notan: deep crowns on a quiet ground). */
type Concept = { paints?: Partial<Record<Genre, string>>; sat?: number; dl?: number; paper?: string; wash?: number;
  /** want-to-read paint: lightness shift and chroma factor; plot tint lightness and chroma (OKLCH) */ skL?: number; skC?: number; bedL?: number; bedC?: number };
const hexHsl = (hex: string): HSL => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return [Math.round((h + 360) % 360), Math.round(s * 100), Math.round(l * 100)];
};
export const CONCEPTS: Record<string, Concept & { jp: string; en: string; note: string; noteEn: string }> = {
  j: { jp: '今の案（j）', en: 'Current (j)', note: '今の 16 色をそのまま。比べる基準。', noteEn: 'Today\'s 16 colours, as the baseline.' },
  dentou: {
    jp: '伝統色', en: 'Traditional colours', note: 'ジャンルごとに日本の伝統色を 1 つ。彩度は低く、色は深い。デザインはロゴの海松色。', noteEn: 'One Japanese traditional colour per genre: low chroma, deep. Design is the logo\'s miru green.',
    paints: { design: '#596327', science: '#478384', business: '#2f6e4f', selfdev: '#8fae62', technology: '#2a83a2', psychology: '#745399', nature: '#1e6a4f', productivity: '#d4a72c', finance: '#c96b3c', language: '#8f8fc4', history: '#917347', culture: '#d98ea6', society: '#a8423f', philosophy: '#6c848d', relationships: '#e59c84', fiction: '#b9729f', none: '#888e7e' },
    sat: 0.95, dl: -7, skL: -0.03, skC: 1.6, bedL: 0.91, bedC: 0.035, wash: 0, // no coloured ground (owner 12-17: 背景の ground 無しにして); the compare page showed 0.4
  },
  mori: {
    jp: '森（緑と青が主）', en: 'Forest (greens and blues lead)', note: '緑と青を主にして、暖色は 3 つ（お金・文化・人間関係）だけ。自然の中の花のように少しだけ。', noteEn: 'Greens and blues lead; only three genres (Finance, Culture, Relationships) are warm, like a few flowers in a wood.',
    paints: { design: '#596327', science: '#3f8a86', business: '#2f6e4f', selfdev: '#86ad5a', technology: '#2f7fa8', psychology: '#4f5f9a', nature: '#1e6a4f', productivity: '#a7a83c', finance: '#d0703c', language: '#6fa6b0', history: '#76733f', culture: '#e08fa8', society: '#4f8f86', philosophy: '#5e7480', relationships: '#ec9a7e', fiction: '#5654a2', none: '#888e7e' },
    sat: 1, dl: -5, skL: -0.03, skC: 1.6, bedC: 0.04, wash: 0.38,
  },
  suri: {
    jp: '刷りもの（インク 6 色）', en: 'Print inks (six inks)', note: 'リソグラフのようにインクを 6 色だけ（青緑・緑・黄・桃・青・朱）。ジャンルは同じインクの濃い・薄いで分ける。', noteEn: 'Only six inks, as in a risograph print (teal, green, yellow, pink, blue, vermilion); genres share an ink at different strengths.',
    paints: { design: '#3f8a4a', science: '#00838a', business: '#2b6a3a', selfdev: '#6fb26f', technology: '#0078bf', psychology: '#c2468f', nature: '#2f7f45', productivity: '#e8c02a', finance: '#e0603a', language: '#5b8fd0', history: '#c79a2a', culture: '#ef7bb5', society: '#d9502e', philosophy: '#3d6f9a', relationships: '#f0906a', fiction: '#d566a8', none: '#8a8f86' },
    sat: 1.05, dl: -4, wash: 0.5, skL: -0.06, skC: 2.5, bedL: 0.92, bedC: 0.06,
  },
  noutan: {
    jp: '濃淡（明暗の幅を大きく）', en: 'Notan (wide light to dark)', note: '色は今のまま。読んだ木を深く、地は静かに。明暗の差で見せる。', noteEn: 'Today\'s hues; read trees go deep and the ground stays quiet, so value carries the picture.',
    sat: 1.15, dl: -15, wash: 0.18, skL: 0.06, skC: 0.5, bedL: 0.945, bedC: 0.012,
  },
};
// 2026-12-17: the owner chose dentou (色：伝統色 がいいなあ) — the default on server and client; ?colour=j shows the earlier hues.
const CONCEPT_KEY = typeof window === 'undefined' ? 'dentou' : (new URLSearchParams(window.location.search).get('colour') ?? 'dentou');
const CONCEPT = PAL === 'j' ? CONCEPTS[CONCEPT_KEY] ?? CONCEPTS.j : CONCEPTS.j;
if (CONCEPT.paints) for (const [k, hex] of Object.entries(CONCEPT.paints)) GENRES[k as Genre].paint = hexHsl(hex);
/** how strong the plot wash is laid on the paper (BooksField). 0 = no coloured ground behind the plots
 *  (owner 12-17: 背景の ground 無しにして; before that 30%, set in Figma). A colour concept can still bring its own wash. */
export const WASH_ALPHA = CONCEPT.wash ?? 0;
const SK_L = CONCEPT.skL ?? 0, SK_C = CONCEPT.skC ?? 1;
const SAT = CONCEPT.sat ?? { '': 1, a: 1.15, b: 1.2, c: 1.35, d: 1.25, e: 1.4, f: 1.35, g: 1, h: 1.1, i: 1.05, j: 1.05 }[PAL], DL = CONCEPT.dl ?? { '': 0, a: 0, b: -4, c: -3, d: -10, e: -14, f: -18, g: 0, h: -8, i: -2, j: -2 }[PAL];
const CRISP = PAL === 'i' || PAL === 'j';
/** the OKLCH hue angle of a genre paint (HSL), so a role can get its own lightness and chroma with the hue kept */
export function okHue([h, s, l]: HSL) {
  const S = s / 100, L = l / 100, a = S * Math.min(L, 1 - L), f = (n: number) => { const k = (n + h / 30) % 12; return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), [R, G, B] = [f(0), f(8), f(4)].map(lin);
  const l_ = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m_ = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s_ = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_, Bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  return ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360;
}
/** an OKLCH colour written out as rgb(), so the vector (SVG → Figma) export reads it too (it does not understand oklch()) */
const ok = (L: number, C: number, base: HSL, a = 1) => {
  const h = (okHue(base) * Math.PI) / 180, A = C * Math.cos(h), B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, q = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const enc = (v: number) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
  const r = enc(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q), g = enc(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q), b = enc(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * q);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
export const BED_WASH = { '': 0.07, a: 0, b: 0.16, c: 0.1, d: 1, e: 1, f: 1, g: 0.07, h: 1, i: 0.07, j: 1 }[PAL];
export const TILES = PAL === 'd' || PAL === 'e' || PAL === 'f' || PAL === 'h';
export const GRAIN = PAL === 'e' || PAL === 'f' || PAL === 'h';
/** g, h: the outer line of a crown, thicker and a little darker (owner: 外の線を少し太く) */
const THICK = PAL === 'g' || PAL === 'h' || PAL === 'i' || PAL === 'j';
/** f: the one warm accent, coral, on the books being read now */
const CORAL: HSL = [8, 78, 58];
/** the ground of a plot: a faint wash of the genre colour, or (d) an opaque painted block of it */
export const bedFill = ([h, s, l]: HSL) => PAL === 'd' ? `hsl(${h} ${Math.min(68, s + 18)}% 76%)`
  : PAL === 'e' ? `hsl(${h} ${Math.min(78, s + 30)}% ${Math.max(58, Math.min(70, l + 16))}%)`
  : PAL === 'f' ? `hsl(${h} ${Math.min(62, s + 20)}% ${Math.max(72, Math.min(80, l + 26))}%)`
  : PAL === 'h' ? `hsl(${h} ${Math.min(36, s + 4)}% ${Math.max(85, Math.min(89, l + 36))}%)`
  : PAL === 'j' ? ok(CONCEPT.bedL ?? 0.915, CONCEPT.bedC ?? 0.03, [h, s, l]) : `hsla(${h} ${s}% 60% / ${BED_WASH})`;
export const PAPER = { '': '#f2efe8', a: '#f7f6f2', b: '#f2efe8', c: '#f6f5f1', d: '#f4f1ea', e: '#f7f6f1', f: '#fbfaf7', g: '#f2efe8', h: '#f8f7f3', i: '#f2efe8', j: CONCEPT.paper ?? '#eff1f1' }[PAL]; // j = the page's own grey (owner 12-17: 黄色ぽいベージュは幼稚に見える); paper, nudged a little toward the site's grey (was #f4eee2; owner: 少しだけ灰色に寄せて)
const BARK: HSL = [28, 26, 38];
const DAY = 86400000;
export const daysOn = (b: Book) => Math.max(0, (Date.parse(bookData().asOf) - Date.parse(b.added)) / DAY);
// derived from whichever data is current (snapshot or live Notion), worked out once per data set
const derived = new WeakMap<BookData, { maxDays: number; maxCols: number }>();
function derive() {
  const d = bookData();
  let v = derived.get(d);
  if (!v) {
    const keys = [...new Set(d.books.flatMap((b) => [b.category, ...b.also]))];
    v = {
      maxDays: Math.max(1, ...d.books.map(daysOn)),
      maxCols: Math.max(1, ...keys.map((k) => Math.ceil(Math.sqrt(d.books.filter((b) => b.category === k || b.also.includes(k)).length)))),
    };
    derived.set(d, v);
  }
  return v;
}
export const maxDays = () => derive().maxDays;

/* ------------------------------------------------------------------ hand-painting helpers */

export function mulberry(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type RNG = () => number;
export const jit = (r: RNG, a: number) => (r() - 0.5) * 2 * a;
const TAU = Math.PI * 2;

export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** paint colour: lightness shift, alpha, a fade toward the paper (paused books), a hue nudge */
function col([h, s, l]: HSL, dl = 0, a = 1, fade = 0, dh = 0) {
  const ll = Math.max(4, Math.min(97, l + dl + DL));
  const L = ll + (90 - ll) * fade, S = Math.min(100, s * SAT) * (1 - fade * 0.7);
  // i: paint that was half see-through becomes nearly solid, so a crown stops looking misted
  const A = CRISP && a >= 0.5 && a < 1 ? Math.min(1, a + 0.2) : a;
  return `hsla(${(h + dh).toFixed(1)} ${S.toFixed(1)}% ${L.toFixed(1)}% / ${A})`;
}

/** a slightly broken circle */
function lumpy(cx: number, cy: number, rx: number, ry: number, r: RNG, amp = 1, rot = 0) {
  const p = makePath();
  const n = 16, ph = [r() * TAU, r() * TAU, r() * TAU], cs = Math.cos(rot), sn = Math.sin(rot);
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU;
    const m = 1 + amp * (0.1 * Math.sin(2 * a + ph[0]) + 0.07 * Math.sin(3 * a + ph[1]) + 0.04 * Math.sin(5 * a + ph[2]));
    const x = Math.cos(a) * rx * m, y = Math.sin(a) * ry * m;
    pts.push([cx + x * cs - y * sn, cy + x * sn + y * cs]);
  }
  const mid = (i: number) => { const A = pts[i % n], B = pts[(i + 1) % n]; return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; };
  const m0 = mid(n - 1); p.moveTo(m0[0], m0[1]);
  for (let k = 0; k < n; k++) { const m = mid(k); p.quadraticCurveTo(pts[k][0], pts[k][1], m[0], m[1]); }
  p.closePath();
  return p;
}

/** one dab of paint */
export function dab(g: CanvasRenderingContext2D, x: number, y: number, d: number, r: RNG, fill: string) {
  g.fillStyle = fill;
  g.fill(lumpy(x, y, d * (0.75 + r() * 0.5), d * (0.6 + r() * 0.4), r, 1.5, r() * Math.PI));
}

/** a thin hand-drawn stroke from a to b, bending a little */
export function stroke(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, r: RNG, c: string) {
  const mx = (x0 + x1) / 2 + jit(r, Math.hypot(x1 - x0, y1 - y0) * 0.08), my = (y0 + y1) / 2 + jit(r, Math.hypot(x1 - x0, y1 - y0) * 0.08);
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1);
  g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = c; g.stroke();
}

/** a planting line as a straight dotted line (owner 12-17, Figma 966:35866: 畝を点線に（直線）が一番好き):
 *  round dots of width w every `gap` px, in the line colour at 60% (the owner's Figma: 1.8 / dash 0.1, 5 / 60%) */
export function dotted(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, c: string, w = 1.8, gap = 5) {
  g.save(); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1);
  g.setLineDash([0.1, gap]); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = c; g.stroke(); g.restore();
}
export const DOT_LINE = 'hsla(30 22% 45% / 0.6)';

/** a point in the crown, denser toward the middle */
function inside(r: RNG, R: number, bias = 0.75): [number, number] {
  const a = r() * TAU, d = R * Math.pow(r(), bias);
  return [Math.cos(a) * d, Math.sin(a) * d];
}

/* ------------------------------------------------------------------ crowns, seen from above */

/** paint one crown of radius R centred on (0,0). Paint from `also` genres is mixed into the dabs. */
function crown(g: CanvasRenderingContext2D, R: number, genre: Genre, also: Genre[], r: RNG, fade: number) {
  const G = GENRES[genre];
  const base = G.paint;
  const mix = (): HSL => (also.length && r() < 0.36 ? GENRES[also[Math.floor(r() * also.length)]].paint : base);
  // light from the top left: dabs up-left are lighter, down-right darker
  const shade = (x: number, y: number) => -((x + y) / R) * (CRISP ? 14 : 9) + jit(r, 8);
  const d = Math.max(1, R * 0.08);

  // its shadow on the ground, down and to the right
  const sparse = G.crown === 'burst' || G.crown === 'berry';
  g.fillStyle = CRISP ? col(base, -30, sparse ? 0.05 : 0.09) : `hsla(30 20% 30% / ${sparse ? 0.07 : 0.13})`;
  g.fill(lumpy(R * 0.12, R * 0.15, R * 0.95, R * 0.9, r, 1.1));

  switch (G.crown) {
    case 'cluster': { // a mossy round of small dots
      const n = Math.min(320, Math.round((R / d) ** 2 * 1.5));
      for (let i = 0; i < n; i++) { const [x, y] = inside(r, R, 0.62); dab(g, x, y, d * (0.55 + r() * 0.5), r, col(mix(), shade(x, y), 0.55 + r() * 0.35, fade, jit(r, 6))); }
      break;
    }
    case 'needles': { // a conifer from above: rings of short needles, dark outside, light toward the tip
      for (const L of [1, 0.74, 0.48, 0.24]) {
        const n = Math.round(14 + 46 * L * (R / 30));
        for (let i = 0; i < n; i++) {
          const a = r() * TAU, r0 = R * L * (0.25 + r() * 0.3), r1 = R * L * (0.82 + r() * 0.22);
          const c = mix();
          stroke(g, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a + jit(r, 0.12)) * r1, Math.sin(a + jit(r, 0.12)) * r1, Math.max(0.7, R * 0.045), r, col(c, -12 + (1 - L) * 26 + jit(r, 6), 0.7, fade));
        }
      }
      break;
    }
    case 'burst': { // a starburst: spokes from the middle, a knot of leaves at each tip
      const n = 9 + Math.floor(r() * 5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + jit(r, 0.18), len = R * (0.72 + r() * 0.28), c = mix();
        const tx = Math.cos(a) * len, ty = Math.sin(a) * len;
        stroke(g, 0, 0, tx, ty, Math.max(0.6, R * 0.04), r, col(c, -6, 0.75, fade));
        for (let k = 0; k < 4; k++) dab(g, tx + jit(r, R * 0.1), ty + jit(r, R * 0.1), d * (0.5 + r() * 0.5), r, col(c, shade(tx, ty), 0.75, fade));
        const mt = 0.45 + r() * 0.2;
        dab(g, tx * mt, ty * mt, d * 0.5, r, col(c, 6, 0.6, fade));
      }
      dab(g, 0, 0, d * 0.9, r, col(base, -14, 0.9, fade));
      break;
    }
    case 'blossom': { // a flowering crown: clumps of pink and white with a few leaves
      const clumps = 5 + Math.floor(r() * 3);
      for (let c = 0; c < clumps; c++) {
        const [cx, cy] = inside(r, R * 0.62, 0.6), n = Math.round((R / d) ** 2 * 0.35);
        for (let i = 0; i < n; i++) {
          const x = cx + jit(r, R * 0.38), y = cy + jit(r, R * 0.38);
          if (x * x + y * y > R * R) continue;
          const roll = r();
          const fill = roll < 0.18 ? col([110, 26, 52], 0, 0.6, fade) : roll < 0.38 ? col([base[0], 30, 94], 0, 0.85, fade) : col(mix(), shade(x, y), 0.6 + r() * 0.3, fade, jit(r, 8));
          dab(g, x, y, d * (0.6 + r() * 0.5), r, fill);
        }
      }
      break;
    }
    case 'disc': { // a full round crown with a petal-like rim
      const rim = Math.round(30 + R * 1.2);
      for (let i = 0; i < rim; i++) {
        const a = r() * TAU;
        stroke(g, Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, Math.cos(a) * R * (0.92 + r() * 0.12), Math.sin(a) * R * (0.92 + r() * 0.12), Math.max(0.8, R * 0.07), r, col(mix(), shade(Math.cos(a), Math.sin(a)) - 4, 0.7, fade));
      }
      g.fillStyle = col(base, 0, 0.92, fade); g.fill(lumpy(0, 0, R * 0.7, R * 0.68, r, 1));
      const n = Math.min(160, Math.round((R / d) ** 2 * 0.6));
      for (let i = 0; i < n; i++) { const [x, y] = inside(r, R * 0.66, 0.9); dab(g, x, y, d * 0.6, r, col(mix(), shade(x, y) - 6, 0.5, fade, jit(r, 6))); }
      dab(g, 0, 0, R * 0.16, r, col(base, -22, 0.7, fade));
      break;
    }
    case 'berry': { // a loose crown: twigs from the middle, berries of different sizes
      const twigs = 6 + Math.floor(r() * 4);
      for (let i = 0; i < twigs; i++) { const a = r() * TAU, l = R * (0.55 + r() * 0.35); stroke(g, 0, 0, Math.cos(a) * l, Math.sin(a) * l, Math.max(0.5, R * 0.025), r, col(BARK, 0, 0.5, fade)); }
      const n = Math.min(120, Math.round((R / d) ** 2 * 0.55));
      for (let i = 0; i < n; i++) { const [x, y] = inside(r, R, 0.85); dab(g, x, y, d * (0.45 + r() * 0.9), r, col(mix(), shade(x, y), 0.65 + r() * 0.3, fade, jit(r, 8))); }
      break;
    }
    case 'bush': { // soft overlapping puffs
      const puffs = 5 + Math.floor(r() * 3);
      for (let i = 0; i < puffs; i++) {
        const [x, y] = inside(r, R * 0.45, 0.8), pr = R * (0.42 + r() * 0.2);
        g.fillStyle = col(mix(), shade(x, y), 0.5, fade); g.fill(lumpy(x, y, pr, pr * 0.92, r, 1.2));
      }
      const n = Math.min(160, Math.round((R / d) ** 2 * 0.5));
      for (let i = 0; i < n; i++) { const [x, y] = inside(r, R * 0.9, 0.8); dab(g, x, y, d * 0.6, r, col(mix(), shade(x, y) + 4, 0.45, fade, jit(r, 6))); }
      break;
    }
  }

  // paint of a second genre also lands on crowns drawn with strokes or puffs
  if (also.length && (G.crown === 'needles' || G.crown === 'disc' || G.crown === 'bush')) {
    const n = Math.round((R / d) ** 2 * 0.22);
    for (let i = 0; i < n; i++) { const [x, y] = inside(r, R * 0.85, 0.8); const c = GENRES[also[Math.floor(r() * also.length)]].paint; dab(g, x, y, d * 0.7, r, col(c, shade(x, y), 0.85, fade)); }
  }
}

/** the outline a crown will grow into (reading / want to read) */
function outline(g: CanvasRenderingContext2D, R: number, base: HSL, a: number, r: RNG, fade: number) {
  g.lineWidth = THICK ? Math.max(1.3, R * 0.058) : Math.max(0.8, R * 0.03); g.strokeStyle = THICK ? col(base, -20, Math.min(1, a + 0.25), fade) : col(base, -12, a, fade);
  g.stroke(lumpy(0, 0, R, R * 0.96, r, 0.8));
}

/** one book in one plot, centred on (0,0) */
/** how far through each book being read, for drawing: the book's own progress, or (preview ?progress=demo) a made-up
 *  one so the ring can be judged before Notion has a Progress column (owner 12-17: 途中のものは周りの円を ring として何%まで読んでいるか) */
const PROGRESS_DEMO = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('progress') === 'demo';
export const progressFor = (b: { title: string; status: BookStatus; progress: number | null }) =>
  b.status !== 'Reading' && b.status !== 'Paused' ? null : b.progress ?? (PROGRESS_DEMO ? 0.1 + (hash(b.title) % 85) / 100 : null);

/** reading / paused with a known progress: a faint full ring for the whole book, and over it the part read, drawn
 *  clockwise from the top like a progress ring (half read = half the ring) */
function progressRing(g: CanvasRenderingContext2D, R: number, p: number, w: number, c: string, faint: string) {
  g.save(); g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, R, R * 0.96, 0, 0, TAU); g.strokeStyle = faint; g.stroke();
  if (p > 0) { g.beginPath(); g.ellipse(0, 0, R, R * 0.96, 0, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p)); g.strokeStyle = c; g.stroke(); }
  g.restore();
}

export function drawBook(g: CanvasRenderingContext2D, genre: Genre, also: Genre[], status: BookStatus, R: number, seed: number, progress: number | null = null) {
  const r = mulberry(seed), S = STATUS[status], fade = S.muted ? 0.55 : 0, base = GENRES[genre].paint;
  // each part is a named layer when recorded as vectors (Figma): 樹冠 Crown, 輪郭 Outline, 下描き Sketch, 切り株 Stump
  if (S.stage === 'tree') layer(g, '樹冠 Crown', () => {
    crown(g, R, genre, also, r, fade);
    // j: a read crown gets a thin ink line of its own hue, so light crowns (yellow, coral, pink) don't float (colour report 12-16)
    if (PAL === 'j') { g.lineWidth = Math.max(0.9, R * 0.035); g.strokeStyle = ok(0.37, 0.04, base, 0.55); g.stroke(lumpy(0, 0, R * 0.98, R * 0.94, r, 1.1)); }
  });
  else if (S.stage === 'young') {
    layer(g, '輪郭 Outline (full size)', () => PAL === 'f' && status === 'Reading'
      ? (g.lineWidth = Math.max(1.2, R * 0.06), g.strokeStyle = col(CORAL, 0, 0.95), g.stroke(lumpy(0, 0, R, R * 0.96, r, 0.8)))
      : PAL === 'j' && progress !== null ? progressRing(g, R, progress, Math.max(1.3, R * 0.06), status === 'Reading' ? ok(0.42, 0.07, base, 0.95) : ok(0.6, 0.04, base, 0.8), ok(0.8, 0.03, base, status === 'Reading' ? 0.45 : 0.3))
      : PAL === 'j' && status === 'Reading' ? (g.lineWidth = Math.max(1.1, R * 0.045), g.strokeStyle = ok(0.42, 0.07, base, 0.9) /* own hue, not coral (owner: 赤は違和感) */, g.stroke(lumpy(0, 0, R, R * 0.96, r, 0.8)))
      : PAL === 'h' && status === 'Reading' ? (g.lineWidth = Math.max(1.3, R * 0.06), g.strokeStyle = col(CORAL, 6, 0.8), g.stroke(lumpy(0, 0, R, R * 0.96, r, 0.8)))
      : outline(g, R, base, 0.45, r, fade));
    layer(g, '樹冠 Crown (young)', () => crown(g, R * 0.56, genre, also, r, fade));
  } else if (S.stage === 'sketch' && PAL === 'j') layer(g, '下描き Sketch', () => { // solid light tint of its hue, a darker line of the same hue
    const shape = lumpy(0, 0, R * 0.92, R * 0.88, r, 1);
    // see-through, laid on like a glaze: where two crowns overlap the colour deepens a little and neither hides the other (owner: 本物の canopy は境がはっきりしていない)
    // painted, not flat, and no drawn outline: the edge comes from value — a glaze a step darker than the plot, then dry strokes
    // that go round and round like tree rings, darkest at the rim and lighter toward the middle; paper specks show through
    // (owner: 線ではなく塗りの差で境を / 筆跡はぐるぐる、年輪 inspiration)
    g.save(); g.clip(shape); g.globalCompositeOperation = 'multiply';
    g.fillStyle = ok(0.88 + SK_L, 0.04 * SK_C, base, 0.45); g.fill(shape);
    const rings = Math.max(3, Math.round(R / 5)), rot = r() * TAU;
    for (let k = 0; k < rings; k++) {
      const t = k / rings, rr = R * (0.9 - t * 0.78), L = 0.79 + SK_L + t * 0.09, w = Math.max(1, R * (0.14 - t * 0.05));
      for (let arcs = 2 + Math.round(r() * 2), j = 0; j < arcs; j++) {
        const a0 = r() * TAU, span = TAU * (0.35 + r() * 0.45), ry = rr * (0.92 + jit(r, 0.04));
        g.beginPath(); g.ellipse(jit(r, R * 0.04), jit(r, R * 0.04), rr, ry, rot, a0, a0 + span);
        g.lineWidth = w * (0.7 + r() * 0.6); g.lineCap = 'round'; g.strokeStyle = ok(L + jit(r, 0.02), (0.05 - t * 0.012) * SK_C, base, 0.22 + r() * 0.18); g.stroke();
      }
    }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0, nd = Math.round(R * R * 0.12); i < nd; i++) dab(g, jit(r, R), jit(r, R), Math.max(0.5, R * (0.012 + r() * 0.02)), r, ok(0.95, 0.012, base, 0.3 + r() * 0.3));
    g.restore();
    g.lineWidth = Math.max(1.2, R * 0.05); // no outline: the edge is made by the paint (owner: 周りの線ではなく塗りの差で境を)
    const papers = [base, ...also.map((k) => GENRES[k].paint)], n = Math.max(4, Math.round(R * 0.5));
    for (let i = 0; i < n; i++) { const [x, y] = inside(r, R * 0.7, 0.8); dab(g, x, y, Math.max(0.9, R * 0.06), r, col(papers[i % papers.length], 0, 0.6)); }
  });
  else if (S.stage === 'sketch' && PAL && PAL !== 'g' && PAL !== 'i') layer(g, '下描き Sketch', () => sketchTrial(g, R, base, [base, ...also.map((k) => GENRES[k].paint)], r));
  else if (S.stage === 'sketch') layer(g, '下描き Sketch', () => { // a pale pencil sketch of the crown it will become
    g.fillStyle = col(base, 18, 0.16); g.fill(lumpy(0, 0, R * 0.92, R * 0.88, r, 1));
    outline(g, R * 0.95, base, 0.4, r, 0.2);
    const papers = [base, ...also.map((k) => GENRES[k].paint)];
    const n = Math.max(4, Math.round(R * 0.5));
    for (let i = 0; i < n; i++) { const [x, y] = inside(r, R * 0.75, 0.8); dab(g, x, y, Math.max(0.9, R * 0.06), r, col(papers[i % papers.length], 4, 0.4)); }
  });
  else layer(g, '切り株 Stump', () => { // a cut trunk with its rings
    const sr = Math.max(1.5, R * 0.3); // in step with the trees, so it stays small when the garden gets dense
    g.fillStyle = col(BARK, 26, 0.9); g.fill(lumpy(0, 0, sr, sr * 0.92, r, 0.8));
    g.lineWidth = Math.max(0.6, sr * 0.08);
    for (const k of [1, 0.66, 0.34]) { g.strokeStyle = col(BARK, k === 1 ? -6 : 6, 0.75); g.stroke(lumpy(0, 0, sr * k, sr * k * 0.92, r, 0.7)); }
  });
}

/** "want to read" in the colour trial (PAL): a = an ink drawing, b = a watercolour wash, c = hatching under a firm outline */
function sketchTrial(g: CanvasRenderingContext2D, R: number, base: HSL, papers: HSL[], r: RNG) {
  if (PAL === 'a') {
    g.lineWidth = Math.max(1, R * 0.05); g.strokeStyle = col(base, -10, 0.85); g.stroke(lumpy(0, 0, R * 0.92, R * 0.88, r, 1));
    const n = Math.max(5, Math.round(R * 0.4));
    for (let i = 0; i < n; i++) { const t = (i / n) * TAU + jit(r, 0.3), r0 = R * 0.15, r1 = R * (0.55 + r() * 0.25);
      stroke(g, Math.cos(t) * r0, Math.sin(t) * r0, Math.cos(t) * r1, Math.sin(t) * r1, Math.max(0.8, R * 0.035), r, col(papers[i % papers.length], -6, 0.8)); }
  } else if (PAL === 'b') {
    g.fillStyle = col(base, 14, 0.42); g.fill(lumpy(0, 0, R * 0.92, R * 0.88, r, 1));
    g.fillStyle = col(base, 4, 0.28); g.fill(lumpy(-R * 0.1, -R * 0.08, R * 0.6, R * 0.55, r, 1));
    const n = Math.max(5, Math.round(R * 0.6));
    for (let i = 0; i < n; i++) { const [x, y] = inside(r, R * 0.75, 0.8); dab(g, x, y, Math.max(0.9, R * 0.07), r, col(papers[i % papers.length], 0, 0.65)); }
  } else if (PAL === 'd' || PAL === 'e' || PAL === 'f' || PAL === 'h') { // a white shape with an ink edge on the painted ground
    const shape = lumpy(0, 0, R * 0.9, R * 0.86, r, 1); // one shape for the fill and its edge, so they line up
    g.fillStyle = 'hsla(40 30% 97% / 0.92)'; g.fill(shape);
    g.lineWidth = Math.max(PAL === 'h' ? 1.3 : 0.9, R * (PAL === 'h' ? 0.06 : 0.04)); g.strokeStyle = col(base, PAL === 'f' ? -34 : -24, PAL === 'f' ? 0.9 : PAL === 'h' ? 0.7 : 0.85); g.stroke(shape);
    const n = Math.max(3, Math.round(R * 0.35));
    for (let i = 0; i < n; i++) { const [x, y] = inside(r, R * 0.6, 0.8); dab(g, x, y, Math.max(0.9, R * 0.06), r, col(papers[i % papers.length], 0, 0.8)); }
  } else {
    g.lineWidth = Math.max(1, R * 0.045); g.strokeStyle = col(base, -10, 0.9); g.stroke(lumpy(0, 0, R * 0.92, R * 0.88, r, 1));
    const rr = R * 0.8, step = Math.max(2.2, R * 0.2), c = Math.SQRT1_2;
    for (let k = -rr + step / 2, i = 0; k < rr; k += step, i++) { const h = Math.sqrt(rr * rr - k * k);
      // a diagonal chord of the circle: (k, ±h) turned 45°
      stroke(g, (k - h) * c, (k + h) * c, (k + h) * c, (k - h) * c, Math.max(0.7, R * 0.03), r, col(papers[i % papers.length], -2, 0.75)); }
  }
}

/** crown radius for the days a book has been on the list: the longer, the bigger (never smaller than a third) */
export const radiusFor = (days: number, Rmax: number) => Rmax * (0.36 + 0.64 * Math.sqrt(days / maxDays()));

export function sprite(genre: Genre, also: Genre[], status: BookStatus, R: number, seed: number, dpr: number, progress: number | null = null) {
  const half = R * 1.3 + 3, S = Math.ceil(half * 2 * dpr);
  const c = makeCanvas(S, S);
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.translate(S / 2, S / 2); g.scale(dpr, dpr);
  drawBook(g, genre, also, status, R, seed, progress);
  return { c, half };
}

/* ------------------------------------------------------------------ one plot */

type Planted = { book: Book; R: number; x: number; y: number; spr: HTMLCanvasElement; half: number; delay: number };

function Plot({ genre, books, hover, setHover, en, unit }: {
  en: boolean;
  /** phones: the width the tree spacing is worked out from (the plots then flow, each as wide as its own square) */
  unit: number | null;
  genre: Genre;
  books: Book[];
  hover: string | null;
  setHover: (t: string | null) => void;
}) {
  const G = GENRES[genre];
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ bg: HTMLCanvasElement; trees: Planted[]; W: number; CW: number; H: number; dpr: number } | null>(null);
  const hoverRef = useRef(hover);
  const drawRef = useRef<() => void>(() => {});
  const [tip, setTip] = useState<{ p: Planted; lo: number; hi: number } | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  hoverRef.current = hover;

  useEffect(() => {
    const wrap = wrapRef.current, cv = cvRef.current;
    if (!wrap || !cv) return;
    const ctx = cv.getContext('2d') as CanvasRenderingContext2D;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, start = -1, visible = false, lastW = 0, timer = 0;

    const build = () => {
      const W = Math.round(unit ?? wrap.clientWidth);
      if (!W || W === lastW) return;
      lastW = W;
      const vec = isVectorMode();
      const dpr = vec ? 1 : Math.min(2, window.devicePixelRatio || 1);
      // as square as it can be: √n trees a side. One tree spacing for every plot (set by the biggest genre),
      // so a genre with more books is simply a bigger square
      const cols = Math.max(1, Math.ceil(Math.sqrt(books.length))), rows = Math.max(1, Math.ceil(books.length / cols));
      const sp = W / (derive().maxCols - 1 + 1.3), m = sp * 0.65;
      const H = Math.round(2 * m + (rows - 1) * sp), PW = Math.round(2 * m + (cols - 1) * sp);
      const Rmax = sp * 0.62;
      // the ground: paper, grain, and the planting grid drawn by hand
      const bg = makeCanvas(Math.round(PW * dpr), Math.round(H * dpr));
      const g = bg.getContext('2d') as CanvasRenderingContext2D;
      g.scale(dpr, dpr);
      g.fillStyle = PAPER; g.fillRect(0, 0, PW, H);
      const r = mulberry(hash(genre));
      if (!vec) for (let i = 0; i < PW * H * 0.012; i++) { g.fillStyle = `hsla(${PAL === "j" ? "180 6%" : "35 30%"} ${r() < 0.5 ? 72 : 99}% / ${0.25 + r() * 0.3})`; g.fillRect(r() * PW, r() * H, 1, 1); }
      const lineC = 'hsla(30 22% 45% / 0.22)';
      // planting lines: straight dotted lines (owner 12-17, Figma 966:35866); was a hand-drawn curve in lineC
      void lineC;
      for (let c = 0; c < cols; c++) { const x = m + c * sp; dotted(g, x, m * 0.45, x, H - m * 0.45, DOT_LINE); }
      for (let k = 0; k < rows; k++) { const y = m + k * sp; dotted(g, m * 0.45, y, PW - m * 0.45, y, DOT_LINE); }
      for (let c = 0; c < cols; c++) for (let k = 0; k < rows; k++) dab(g, m + c * sp, m + k * sp, 1.6, r, 'hsla(30 20% 40% / 0.45)');
      // plant the books, oldest first
      const step = Math.min(0.16, 3 / Math.max(1, books.length));
      const trees = books.map((b, i) => {
        const R = radiusFor(daysOn(b), Rmax);
        const s = sprite(genre, [b.category, ...b.also].filter((k) => k !== genre), b.status, R, hash(b.title + genre), dpr, progressFor(b));
        return { book: b, R, x: m + (i % cols) * sp, y: m + Math.floor(i / cols) * sp, spr: s.c, half: s.half, delay: 0.15 + i * step };
      });
      state.current = { bg, trees, W: PW, CW: W, H, dpr };
      if (vec) { // vectors for Figma: the finished plot, drawn once as SVG
        const v = new VecCanvas(PW, H), vg = v.getContext();
        vg.drawImage(bg, 0, 0, PW, H);
        for (const p of trees) vg.drawImage(p.spr, p.x - p.half, p.y - p.half, p.half * 2, p.half * 2);
        setSvg(v.ctx.svg(PW, H));
      }
      cv.width = bg.width; cv.height = bg.height; cv.style.height = `${H}px`; cv.style.width = `${PW}px`;
      setTip(null);
      draw(); kick();
    };

    const draw = (now = performance.now()) => {
      const S = state.current; if (!S || isVectorMode()) return;
      if (start < 0 && visible) start = now;
      const t = reduce.matches ? 1e9 : start < 0 ? 0 : (now - start) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.drawImage(S.bg, 0, 0);
      const hv = hoverRef.current;
      for (const p of S.trees) {
        const k = Math.max(0, Math.min(1, (t - p.delay) / 0.9));
        if (k <= 0) continue;
        const e = 1 - (1 - k) ** 3, rot = (1 - e) * -0.5, sc = 0.25 + 0.75 * e;
        ctx.globalAlpha = (hv && hv !== p.book.title ? 0.3 : 1) * Math.min(1, k * 2);
        const cs = Math.cos(rot) * sc * S.dpr, sn = Math.sin(rot) * sc * S.dpr;
        ctx.setTransform(cs, sn, -sn, cs, p.x * S.dpr, p.y * S.dpr);
        ctx.drawImage(p.spr, -p.half, -p.half, p.half * 2, p.half * 2);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    };
    drawRef.current = () => draw();

    const loop = (now: number) => {
      draw(now);
      const S = state.current;
      const growing = S && (start < 0 || (now - start) / 1000 < (S.trees.at(-1)?.delay ?? 0) + 1.2);
      raf = visible && !document.hidden && !reduce.matches && growing ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };

    build();
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(build, 120); });
    ro.observe(wrap);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }, { threshold: 0.2 });
    io.observe(cv);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(timer); };
  }, [books, genre, unit]);

  // a book hovered in another plot lights up here too
  useEffect(() => {
    drawRef.current();
    const S = state.current;
    if (!hover || !S) { setTip(null); return; }
    setTip((cur) => (cur && cur.p.book.title === hover ? cur : null));
  }, [hover]);

  const pick = useCallback((clientX: number, clientY: number, touch: boolean) => {
    const S = state.current, cv = cvRef.current; if (!S || !cv) return;
    const b = cv.getBoundingClientRect(), x = clientX - b.left, y = clientY - b.top;
    // the bubble may reach past a narrow plot, as far as the whole set of plots goes
    const box = (cv.closest('[data-plots]') ?? cv).getBoundingClientRect();
    let best: Planted | null = null, bd = Infinity;
    for (const p of S.trees) {
      const dd = Math.hypot(x - p.x, y - p.y), reach = Math.max(p.R, 8) + (touch ? 6 : 1);
      if (dd < reach && dd < bd) { bd = dd; best = p; }
    }
    setHover(best ? best.book.title : null);
    setTip(best ? { p: best, lo: box.left - b.left, hi: box.right - b.left } : null);
  }, [setHover]);


  return (
    <figure className={`grid min-w-0 content-start gap-2 ${unit ? 'w-fit max-w-full' : ''}`}>
      {/* one line: the genre and how many books it holds; read / reading show in the trees themselves (owner: 数字が多すぎ…冊数はジャンルの右横に) */}
      <figcaption className="flex min-w-0 items-baseline gap-2">
        {/* the name may wrap in a narrow column (e.g. "Relationships" at 320px), so the count never pushes the page sideways */}
        <span lang={latinLang(en ? G.en : G.jp)} className="min-w-0 break-words text-body text-ink">{en ? G.en : G.jp}</span>
        {/* on a phone the column is too narrow for the English name too: show the name and the count only */}
        {!en && <span className="hidden truncate text-body-sm text-ink-tertiary sm:inline">{G.en}</span>}
        <span className="shrink-0 text-body-sm tabular-nums text-ink-secondary">{/* the number alone reads as the count here (one tree per book); the unit stays for screen readers (owner: 数字だけでも伝わる) */}{books.length}<span className="sr-only">{en ? (books.length === 1 ? ' book' : ' books') : '冊'}</span></span>
      </figcaption>
      <div
        ref={wrapRef}
        className="relative min-w-0"
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') { setHover(null); setTip(null); } }}
      >
        {svg && <div className="w-fit max-w-full overflow-hidden rounded-[min(24px,22%)] [&>svg]:block [&>svg]:h-auto [&>svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} />}
        <canvas
          ref={cvRef}
          aria-hidden
          data-plot
          className={`${svg ? 'hidden' : 'block'} w-full touch-manipulation select-none rounded-[min(24px,22%)] [-webkit-tap-highlight-color:transparent]`}
          style={{ background: PAPER, height: 240 }}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') pick(e.clientX, e.clientY, false); }}
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') pick(e.clientX, e.clientY, true); }}
        />
        {tip && (() => {
          const { p, lo, hi } = tip, b = p.book, cw = Math.min(232, hi - lo - 8);
          const left = Math.max(lo + 4, Math.min(hi - cw - 4, p.x - cw / 2));
          const above = p.y - p.R > 90;
          const genres = [b.category, ...b.also].map((k) => (en ? GENRES[k].en : GENRES[k].jp)).join(' · ');
          return (
            <Bubble tipX={p.x} tipY={above ? p.y - p.R - 3 : p.y + p.R + 3} left={left} width={cw} above={above}>
              {(() => {
                const tl = titleLines(b, en);
                return (<>
                  <p lang={latinLang(tl.main)} className="text-body-sm">{tl.main}</p>
                  {tl.sub && <p className="text-body-sm text-white/80">{tl.label && <span className="text-white/60">{tl.label}: </span>}<i>{tl.sub}</i></p>}
                </>);
              })()}
              {b.author && <p lang={latinLang(en ? enAuthorFor(b.author) : b.author)} className="text-body-sm text-white/80">{en ? enAuthorFor(b.author) : b.author}</p>}
              <p className="mt-1 text-body-sm text-white/80">{genres}{b.pages ? (en ? ` · ${b.pages} pages` : ` · ${b.pages}ページ`) : ''} · {en ? STATUS[b.status].en : STATUS[b.status].jp}{progressFor(b) !== null && b.status !== 'Read' ? ` ${Math.round((progressFor(b) as number) * 100)}%` : ''}</p>
              <p className="text-body-sm text-white/60">{b.status === 'Read' && b.date !== b.added ? `${en ? 'Finished' : '読了'} ${b.date}` : `${en ? 'Added' : '追加'} ${b.added}`}</p>
            </Bubble>
          );
        })()}
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------------ legend */

export function Mini({ genre, also = [], status = 'Read', days: days0, Rmax = 20, size = 46, label, progress = null }: {
  genre: Genre; also?: Genre[]; status?: BookStatus; days?: number; Rmax?: number; size?: number; label: string; progress?: number | null;
}) {
  const days = days0 ?? maxDays() * 0.5;
  const ref = useRef<HTMLCanvasElement>(null);
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    if (isVectorMode()) {
      const v = new VecCanvas(size, size), vg = v.getContext();
      vg.translate(size / 2, size / 2);
      drawBook(vg, genre, also, status, radiusFor(days, Rmax), hash(label), progress);
      setSvg(v.ctx.svg()); return;
    }
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(size * dpr);
    const g = cv.getContext('2d') as CanvasRenderingContext2D;
    g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(dpr, 0, 0, dpr, size / 2 * dpr, size / 2 * dpr);
    drawBook(g, genre, also, status, radiusFor(days, Rmax), hash(label), progress);
  }, [genre, also, status, days, Rmax, size, label, progress]);
  if (svg) return <span role="img" aria-label={label} className="shrink-0 [&>svg]:block" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />;
  return <canvas ref={ref} role="img" aria-label={label} style={{ width: size, height: size }} className="shrink-0" />;
}

/** the genres, each as its crown and name. Shared by the home hero (BooksField) and the Reading Log.
 *  Every row holds the same number (16 → one row, 8 + 8, or 4 × 4), never 13 + 3 (owner 12-19: genre 下段3つだけなの見栄え悪い):
 *  measure each genre, see how many fit, then share them out evenly. */
export function GenreKey({ en, view = null }: {
  en: boolean;
  /** the home strip: only the genres that show, each with how strongly it shows (it fades as the garden does), and on phones
   *  as many columns as the strip (0 = work it out as usual) */
  view?: { items: { genre: Genre; opacity: number }[]; cols: number } | null;
}) {
  const all = useMemo(() => ORDER.filter((k) => bookData().books.some((b) => b.category === k || b.also.includes(k)))
    .sort((a, b) => bookData().books.filter((x) => x.category === b || x.also.includes(b)).length - bookData().books.filter((x) => x.category === a || x.also.includes(a)).length), []);
  const legend = view ? view.items.map((v) => v.genre) : all;
  const fade = new Map(view?.items.map((v) => [v.genre, v.opacity]) ?? []);
  const legendRef = useRef<HTMLUListElement>(null);
  const [legendCols, setLegendCols] = useState<{ cols: number; phone: boolean; even?: boolean } | null>(null);
  useEffect(() => {
    const ul = legendRef.current, box = ul?.parentElement;
    if (!ul || !box) return;
    const n = legend.length, GAP = 16;
    const fit = () => {
      const W = box.clientWidth;
      if (W < 640 && view?.cols) { setLegendCols({ cols: view.cols, phone: true, even: true }); return; }
      // the home strip on PC: the key may run on to the screen's right edge, as the garden does
      const room = view && !view.cols && W >= 640 ? window.innerWidth - box.getBoundingClientRect().left : W;
      if (W < 640) {
        // phones: 4 or 3 columns, whichever leaves fewer empty places on the last row (16 → 4 × 4), but only if the columns
        // fit: each as wide as its longest name. On a narrow phone (320–360px) 4 columns of names did not fit and the page
        // scrolled sideways (DS session 12-20), so drop to 3, then 2
        const nat = Array.from(ul.children).map((li) => Math.max(...Array.from(li.children).map((c) => {
          // a name may wrap between words ("Self / development"), so a column needs its longest word
          const el = c as HTMLElement, w0 = el.style.width, d0 = el.style.display; el.style.width = 'min-content'; el.style.display = 'inline-block';
          const w = el.getBoundingClientRect().width; el.style.width = w0; el.style.display = d0; return w;
        })));
        const need = (c: number) => { let s = (c - 1) * 8; for (let j = 0; j < c; j++) { let m = 0; for (let i = j; i < n; i += c) m = Math.max(m, nat[i]); s += m; } return s; };
        const empty = (c: number) => (c - (n % c)) % c;
        // rows all full first (16 → 4 × 4 or 2 × 8, never 3 + 1 at the end; owner 12-19: 下段3つだけ見栄え悪い), then more columns
        const order = [4, 3, 2].sort((a, b) => empty(a) - empty(b) || b - a);
        setLegendCols({ cols: order.find((c) => need(c) <= W + 0.5) ?? 2, phone: true });
        return;
      }
      const nat = Array.from(ul.children).map((li) => Math.max(68, ...Array.from(li.children).map((c) => Math.ceil(c.getBoundingClientRect().width))));
      for (let rows = 1; rows <= n; rows++) {
        const cols = Math.ceil(n / rows);
        let need = (cols - 1) * GAP;
        for (let j = 0; j < cols; j++) { let m = 0; for (let i = j; i < n; i += cols) m = Math.max(m, nat[i]); need += m; }
        if (need <= room || cols === 1) { setLegendCols({ cols, phone: false }); return; }
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [legend.length, view?.cols]);
  // the fade is a mask over the whole key, like the garden's own fade (a gradient, not each item made paler), so every label keeps
  // its full contrast for anyone who reads it (Lighthouse: faded labels failed colour contrast). PC: the row fades over its last
  // genre at the screen edge; phones: full to the last clear row, then down to very faint over the rows in and past the fade
  const [mask, setMask] = useState<string | undefined>(undefined);
  useEffect(() => {
    const ul = legendRef.current;
    if (!ul || !view || !legendCols) { setMask(undefined); return; }
    const lis = Array.from(ul.children) as HTMLElement[], u = ul.getBoundingClientRect();
    const first = lis.findIndex((li, i) => (view.items[i]?.opacity ?? 1) < 1);
    if (first < 0) { setMask(undefined); return; }
    const f = lis[first].getBoundingClientRect();
    if (legendCols.phone) {
      const top = f.top - u.top, rowH = f.height;
      setMask(`linear-gradient(to bottom, #000 ${Math.round(top - 4)}px, rgb(0 0 0 / 0.5) ${Math.round(top + rowH * 0.55)}px, rgb(0 0 0 / 0.14) ${Math.round(top + rowH * 1.5)}px, rgb(0 0 0 / 0.08) 100%)`);
    } else {
      const left = f.left - u.left;
      setMask(`linear-gradient(to right, #000 ${Math.round(left)}px, rgb(0 0 0 / 0.35) ${Math.round(left + f.width)}px)`);
    }
  }, [view, legendCols]);
  return (
    // each genre is as wide as its label (at least 68px), so English names never run into each other (owner 12-16: enでかぶってる)
    <ul ref={legendRef} className={`grid min-w-0 gap-y-3 sm:gap-x-4 sm:gap-y-2 ${legendCols ? '' : 'grid-cols-3 sm:flex sm:flex-wrap'} ${view && !view.cols ? 'sm:mr-[calc(50%-50vw)]' : ''}`} style={legendCols ? { ...(legendCols.phone
      // phones: each column as wide as its own words, the spare room shared out between them (Philosophy and Relationships touched in equal columns)
      // the home strip on phones: equal columns, one under each column of tiles (owner 12-19 19:48: 右が他より幅がある…違和感); a long name wraps
      ? legendCols.even ? { gridTemplateColumns: `repeat(${legendCols.cols}, minmax(0, 1fr))`, width: '100%', columnGap: 8 }
      : { gridTemplateColumns: `repeat(${legendCols.cols}, auto)`, justifyContent: 'space-between', width: '100%', columnGap: 8 }
      : { gridTemplateColumns: `repeat(${legendCols.cols}, auto)` }), ...(mask ? { maskImage: mask, WebkitMaskImage: mask } : {}) } : undefined} aria-label={en ? 'Genres' : 'ジャンル'}>
      {legend.map((k) => (
        <li key={k} className="grid justify-items-center gap-0.5 text-center sm:min-w-[68px]" aria-hidden={(fade.get(k) ?? 1) < 0.3 || undefined}>
          <Mini genre={k} days={maxDays()} Rmax={18} size={40} label={GENRES[k].en} />
          <span lang={latinLang(en ? GENRES[k].en : GENRES[k].jp)} className="text-body-sm text-ink-secondary sm:whitespace-nowrap">{en ? GENRES[k].en : GENRES[k].jp}</span>
        </li>
      ))}
    </ul>
  );
}

function Legend({ en }: { en: boolean }) {
  // the progress ring only once some book has a progress (or in the ?progress=demo preview), so the key never shows what the garden doesn't
  // the demo flag is read after hydration, so the server and the first client render agree
  const [demo, setDemo] = useState(false);
  useEffect(() => { if (PROGRESS_DEMO) setDemo(true); }, []);
  const ring = demo || bookData().books.some((b) => b.progress !== null);
  const oldest = maxDays(), years = Math.round((oldest / 365) * 2) / 2; // the biggest tree on the scale: the book on the list longest
  return (
    // no card: it read as an indent, narrower than the text above. Each part is its own block under a hairline, with room between,
    // so the key reads as separate parts (owner 12-19, iPhone: それぞれの間にスペースが十分無いため、全て繋がって見えてしまう / legend の幅を上のテキストと同じに)
    // each part's heading is the same size as a plot's name (text-body, medium), so it reads as a heading (owner 12-19: heading 感無い)
    <div className="grid min-w-0 items-start gap-x-8 gap-y-8 text-body-sm text-ink md:grid-cols-3 [&>div]:border-t [&>div]:border-line-subtle [&>div]:pt-4">
      {/* the first thing the text explains is the crown: shape and colour = genre, so the same genre key as the home hero leads (owner 12-19) */}
      <div className="grid gap-3 md:col-span-3">
        <p className="text-body font-semibold">{en ? 'Crown shape and colour = genre' : <>樹冠の形と色＝ジャンル<span lang="en" className="block text-body-sm font-normal text-ink-tertiary">Crown shape and colour = genre</span></>}</p>
        <GenreKey en={en} />
      </div>
      <div className="grid gap-1.5">
        <p className="text-body font-semibold">{en ? 'Size = time since it joined the list' : <>大きさ＝リストに加えてからの年月<span lang="en" className="block text-body-sm font-normal text-ink-tertiary">Size = time since it joined the list</span></>}</p>
        {/* full width of its column, like the Painting key below (owner 12-20: sizeの幅が中途半端なので、painting=...のように幅いっぱいにして) */}
        {/* three trees growing, and one arrow from the youngest to the oldest under them: the scale reads at a glance
            (owner 12-19: → で直感的にわかりやすい). The last tree is the oldest book, so the key ends where the garden does */}
        <div className="grid w-full grid-cols-3 items-end justify-items-center gap-y-1">
          {([30, 365, oldest] as const).map((d) => <Mini key={d} genre="design" days={Math.min(d, oldest)} label={d === 30 ? '1 month' : d === 365 ? '1 year' : `about ${years} years`} />)}
          <span className="text-center text-ink-secondary">{en ? '1 month' : '1か月'}</span>
          <svg aria-hidden viewBox="0 0 100 10" preserveAspectRatio="none" className="h-2.5 w-full self-center overflow-visible text-ink-secondary">
            <path d="M1 5 H99 M6 1 L1 5 L6 9 M94 1 L99 5 L94 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="text-center text-ink-secondary">{en ? `about ${years} years` : `約${years}年`}</span>
        </div>
      </div>
      <div className="grid gap-1.5">
        <p className="text-body font-semibold">{en ? 'Painting = status' : <>塗り方＝状態<span lang="en" className="block text-body-sm font-normal text-ink-tertiary">Painting = status</span></>}</p>
        {ring && <p className="text-ink-secondary">{en ? 'For a book in progress, the ring shows how far I have read: half a ring = halfway.' : '読書中の本は、周りの輪が読んだところまでを表す（半分の輪＝半分まで）'}</p>}
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
          {(['Read', 'Reading', 'To Read', 'Paused', 'Archived'] as BookStatus[]).map((s) => (
            <li key={s} className="flex items-center gap-1"><Mini genre="design" status={s} size={38} Rmax={16} label={STATUS[s].en} progress={ring && (s === 'Reading' || s === 'Paused') ? 0.5 : null} /><span>{en ? STATUS[s].en : <>{STATUS[s].jp}<br /><span className="text-ink-tertiary">{STATUS[s].en}</span></>}</span></li>
          ))}
        </ul>
      </div>
      {/* three equal columns, each a heading and then its key, all aligned to the top (owner: 3つ目だけtop alignedじゃない / 幅がそれぞれ異なる) */}
      <div className="grid gap-1.5">
        <p className="text-body font-semibold">{en ? 'Mixed paint = more than one genre' : <>絵の具が混ざる＝2つ以上のジャンル<span lang="en" className="block text-body-sm font-normal text-ink-tertiary">Mixed paint = more than one genre</span></>}</p>
        <div className="flex items-center gap-2">
          <Mini genre="design" also={['psychology']} label="Two genres" />
          <p className="text-ink-secondary">{en ? 'A book in several genres is planted in each of their plots.' : <>複数のジャンルにまたがる本はそれぞれの区画に植えてある</>}</p>
        </div>
      </div>
    </div>
  );
}


/** A tooltip as one speech bubble: box and pointed tail are a single shape, cut from the box's measured size, so there is
 *  no seam between them (owner 12-16: 形だけ吹き出しの modern な感じに / 三角形の境目が見えてて sloppy). Colour as before.
 *  tip = where the tail's point is (x, y in the parent); above = the bubble sits above that point. */
export function Bubble({ tipX, tipY, left, width, above, onHeight, children }: { tipX: number; tipY: number; left: number; width: number; above: boolean; onHeight?: (h: number) => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  useLayoutEffect(() => { const n = ref.current?.offsetHeight ?? 0; if (n !== h) { setH(n); onHeight?.(n); } });
  const T = 8, r = 12, W = width, tx = Math.max(r + T, Math.min(W - r - T, tipX - left));
  const y0 = above ? 0 : T, y1 = above ? h - T : h; // the box part, without the tail
  const d = above
    ? `M${r},0 H${W - r} A${r},${r} 0 0 1 ${W},${r} V${y1 - r} A${r},${r} 0 0 1 ${W - r},${y1} H${tx + T} L${tx},${h} L${tx - T},${y1} H${r} A${r},${r} 0 0 1 0,${y1 - r} V${r} A${r},${r} 0 0 1 ${r},0 Z`
    : `M${r},${y0} H${tx - T} L${tx},0 L${tx + T},${y0} H${W - r} A${r},${r} 0 0 1 ${W},${y0 + r} V${y1 - r} A${r},${r} 0 0 1 ${W - r},${y1} H${r} A${r},${r} 0 0 1 0,${y1 - r} V${y0 + r} A${r},${r} 0 0 1 ${r},${y0} Z`;
  return (
    <div ref={ref} role="status"
      className={`pointer-events-none absolute z-10 bg-black/50 px-3 text-white backdrop-blur-md ${above ? 'pb-5 pt-3' : 'pb-3 pt-5'}`}
      style={{ left, top: tipY, width, transform: above ? 'translateY(-100%)' : 'none', clipPath: h ? `path('${d}')` : undefined, visibility: h ? 'visible' : 'hidden' }}>
      {children}
    </div>
  );
}

/** Shows the words that fit the device: hover wording with a mouse, tap wording on a touch screen (owner: デバイスを考慮した表現に) */
export function ByPointer({ mouse, touch }: { mouse: React.ReactNode; touch: React.ReactNode }) {
  return (<><span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline">{mouse}</span><span className="[@media(hover:hover)_and_(pointer:fine)]:hidden">{touch}</span></>);
}

/* ------------------------------------------------------------------ component */

export default function BooksPlots() {
  const { getHeadingFontClass } = useHeadingFont();
  const { getBodyFontClass } = useBodyFont();
  const [hover, setHover] = useState<string | null>(null);
  const en = useLocale() === 'en';
  // a tap anywhere but a plot closes the tooltip (owner 12-19, iPhone: ここでもツールチップ閉じれない)
  useEffect(() => {
    if (!hover) return;
    const close = (e: PointerEvent) => { if (!(e.target as Element | null)?.closest?.('[data-plot]')) setHover(null); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [hover]);
  // phones: the trees were too small in two equal columns (owner 12-19: 全体的に少しスケールアップしたい). The tree spacing is
  // worked out from 72% of the width (about 1.5× before), and the plots flow: a big genre takes a row, small ones sit side by side
  const plotsRef = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState<number | null>(null);
  useEffect(() => {
    const el = plotsRef.current; if (!el) return;
    const fit = () => { const W = el.clientWidth; setUnit(W && W < 640 ? Math.round(W * 0.72) : null); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { books: BOOKS, asOf: BOOKS_SNAPSHOT } = bookData();

  const plots = useMemo(() => ORDER.map((k) => ({
    genre: k,
    books: BOOKS.filter((b) => b.category === k || b.also.includes(k)).sort((a, b) => a.date.localeCompare(b.date)),
  })).filter((p) => p.books.length).sort((a, b) => (a.genre === 'none' ? 1 : b.genre === 'none' ? -1 : b.books.length - a.books.length)), []);
  const counts = useMemo(() => {
    const c = { read: 0, reading: 0, want: 0 };
    BOOKS.forEach((b) => { if (b.status === 'Read') c.read++; else if (b.status === 'Reading') c.reading++; else if (b.status === 'To Read') c.want++; });
    return c;
  }, []);
  const multi = BOOKS.filter((b) => b.also.length).length;

  return (
    <section className="grid min-w-0 gap-6" aria-labelledby="books-plots-title">
      {/* JP page: English stays only beside headings and labels; body text is Japanese only (owner: 本文の英語は冗長なので削除) */}
      <header className="grid gap-3">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 lang="en" id="books-plots-title" className={`text-headline ${getHeadingFontClass()}`}>Reading Log</h1>
          {BOOKS_ARE_SAMPLE && (
            <span className="rounded-pill border border-[#d9a441] bg-[#fff6df] px-2.5 py-0.5 text-body-sm text-[#7a5413]">サンプルデータ · Sample data</span>
          )}
        </div>
        {en ? (
          <p lang="en" className="text-body text-ink">An experiment in data visualisation that treats reading as a forest. My Notion reading list, one plot per genre, one tree per book, seen from above. Crown shape and colour show the genre, size the time since the book joined the list, and the painting its status: a finished book is a crown of layered paint, a book I want to read only faint rings of colour, like growth rings. Oldest first, from the top left.</p>
        ) : (
          <p className={`text-body text-ink ${getBodyFontClass()}`}>
            読書を森として捉えたデータ可視化の実験です。Notionに記録している読書リストを、ジャンルごとの区画に1冊1本の木として植えました。上から見た樹冠の形と色がジャンル、大きさはリストに加えてからの年月、塗り方が読書の状態です。読み終えた本は絵の具を塗り重ねた樹冠、読みたい本は年輪のように薄い色を輪に重ねただけの樹冠になります。<span className="inline-block">左上から古い順。</span>
          </p>
        )}
      </header>

      {/* how to read it comes first, then the genres to wander through (owner: レジェンドはページの上のほうに) */}
      <Legend en={en} />

      {/* the plots are a new section: more room above them than inside the key (owner 12-19 19:50: 近接の原則) */}
      <div ref={plotsRef} data-plots className={`mt-10 md:mt-14 ${unit ? 'flex flex-wrap items-start gap-x-5 gap-y-7' : 'grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4'}`}>
        {plots.map((p) => <Plot key={p.genre} genre={p.genre} books={p.books} hover={hover} setHover={setHover} en={en} unit={unit} />)}
      </div>

      <p className={`text-body-sm text-ink-secondary ${getBodyFontClass()}`}>
        {en
          ? <>{BOOKS.length} books · {counts.read} read · {counts.reading} reading · {counts.want} want to read ({multi} in two or more genres; as of {BOOKS_SNAPSHOT}). <span className="block text-ink-tertiary"><ByPointer mouse="Hover over a tree to see the book; the same book lights up in its other plots." touch="Tap a tree to see the book; the same book lights up in its other plots." /></span></>
          : <>{BOOKS.length}冊 · 読了 {counts.read} · 読書中 {counts.reading} · 読みたい {counts.want}（うち {multi}冊は2つ以上のジャンル。{BOOKS_SNAPSHOT} 時点）<span className="block text-ink-tertiary"><ByPointer mouse="木にカーソルを当てると本の名前が出て、同じ本が他の区画でも光ります" touch="木をタップすると本の名前が出て、同じ本が他の区画でも光ります" /></span></>}
      </p>

      <ul className="sr-only">
        {BOOKS.map((b) => (
          <li key={b.title}>{titleLines(b, en).main}{titleLines(b, en).sub ? ` (${titleLines(b, en).sub})` : ''}{b.author ? ` — ${en ? enAuthorFor(b.author) : b.author}` : ''}. {[b.category, ...b.also].map((k) => GENRES[k].en).join(', ')}, {STATUS[b.status].en}, {b.date}.</li>
        ))}
      </ul>
    </section>
  );
}
