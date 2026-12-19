'use client';

// PROTOTYPE (not for main): 読書は森 as a hero teaser (owner's Figma 861:4170, 2026-12-15).
// The hero canvas (16:6.5 on PC, square on phones) holds one square plot per genre (17), packed like beds in a
// garden: one tree spacing for every plot, so a genre with more books is a bigger square. Under it, a legend of each
// genre's crown in full growth, and a small link to the full explanation (an Experiment entry, like the podcast DB).
// Hover or tap a tree for the book; the same book lights up in its other plots. Painting is shared with BooksPlots.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { useBodyFont } from '@/src/hooks/useFonts';
import { bookData, type Book, type BookData, type Genre } from './data/books';
import { titleLines } from './data/books-en';
import { enAuthorFor } from './data/authors-en';
import { GENRES, ORDER, STATUS, PAPER, maxDays, daysOn, mulberry, jit, hash, dab, stroke, radiusFor, sprite, Bubble, GenreKey, bedFill, GRAIN, WASH_ALPHA, dotted, DOT_LINE, progressFor } from './BooksPlots';
import { escAttr, isVectorMode, layer, makeCanvas, VecCanvas } from './vectorCanvas';
import { latinLang } from '@/src/lib/locale';

type Bed = { genre: Genre; books: Book[]; cols: number; rows: number };
type Placed = Bed & { x: number; y: number; w: number; h: number; sx: number; sy: number; ix: number; iy: number };
type Tree = { bed: Genre; book: Book; R: number; x: number; y: number; spr: HTMLCanvasElement; half: number; delay: number; dur: number; ph: number; lobes: number; clip?: [number, number, number, number] };

const bedCache = new WeakMap<BookData, Bed[]>();
/** the genre beds for whichever data is current (snapshot or live Notion) */
function currentBeds(): Bed[] {
  const d = bookData(), hit = bedCache.get(d);
  if (hit) return hit;
  const v = makeBeds(d.books);
  bedCache.set(d, v);
  return v;
}
const makeBeds = (BOOKS: Book[]): Bed[] => ORDER.map((k) => {
  const books = BOOKS.filter((b) => b.category === k || b.also.includes(k)).sort((a, b) => a.date.localeCompare(b.date));
  return { genre: k, books, cols: 0, rows: 0 };
}).filter((b) => b.books.length).sort((a, b) => b.books.length - a.books.length);

type Cell = { bed: Bed; x: number; y: number; w: number; h: number };

/** squarified treemap: rectangles with area ∝ book count, as close to square as the canvas allows */
function squarify(beds: Bed[], x: number, y: number, w: number, h: number): Cell[] {
  // a bed is given at least 2% of the garden (and 4 books' room), so a small genre is a small bed, not a sliver,
  // however long the list grows
  const all = beds.reduce((a, b) => a + b.books.length, 0);
  const weight = (b: Bed) => Math.max(4, all * 0.02, b.books.length);
  const total = beds.reduce((a, b) => a + weight(b), 0), k = (w * h) / total;
  let rest = beds.map((bed) => ({ bed, a: weight(bed) * k }));
  const out: Cell[] = [];
  while (rest.length) {
    const side = Math.min(w, h);
    const worst = (row: typeof rest) => {
      const s = row.reduce((t, q) => t + q.a, 0), mx = Math.max(...row.map((q) => q.a)), mn = Math.min(...row.map((q) => q.a));
      return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn));
    };
    let n = 1;
    while (n < rest.length && worst(rest.slice(0, n + 1)) <= worst(rest.slice(0, n))) n++;
    const row = rest.slice(0, n), s = row.reduce((t, q) => t + q.a, 0);
    if (w >= h) { const cw = s / h; let yy = y; for (const q of row) { const ch = q.a / cw; out.push({ bed: q.bed, x, y: yy, w: cw, h: ch }); yy += ch; } x += cw; w -= cw; }
    else { const ch = s / w; let xx = x; for (const q of row) { const cw = q.a / ch; out.push({ bed: q.bed, x: xx, y, w: cw, h: ch }); xx += cw; } y += ch; h -= ch; }
    rest = rest.slice(n);
  }
  return out;
}

/** lay the beds out as one garden plan: a treemap with even paths between beds, one tree spacing for all */
function pack(W: number, H: number) {
  const pad = Math.max(20, Math.min(W, H) * 0.045) /* more room around the garden (owner: もっとパディングが欲しい) */, gap = Math.max(8, Math.min(W, H) * 0.03);
  const cells = squarify(currentBeds(), pad - gap / 2, pad - gap / 2, W - 2 * pad + gap, H - 2 * pad + gap)
    .map((c) => ({ ...c, x: c.x + gap / 2, y: c.y + gap / 2, w: c.w - gap, h: c.h - gap }));
  // area ∝ book count, so every bed has the same room per book: that is the one tree spacing.
  // Each bed takes the lattice (cols × rows) closest to it, stretched a little to fill the bed edge to edge.
  const all = cells.reduce((t, c) => t + c.bed.books.length, 0);
  const sp = Math.sqrt(cells.reduce((t, c) => t + c.w * c.h, 0) / cells.reduce((t, c) => t + Math.max(4, all * 0.02, c.bed.books.length), 0));
  const inset = sp * 0.3; // a margin inside each bed, so the trees do not touch its edge
  const beds: Placed[] = cells.map((c) => {
    const n = c.bed.books.length;
    let best = { c: 1, r: n, e: Infinity };
    for (let cc = 1; cc <= n; cc++) {
      const r = Math.ceil(n / cc), sx = (c.w - 2 * inset) / cc, sy = (c.h - 2 * inset) / r;
      const e = Math.abs(Math.log(sx / sp)) + Math.abs(Math.log(sy / sp)) + 0.15 * (cc * r - n) / n;
      if (e < best.e) best = { c: cc, r, e };
    }
    return { ...c.bed, cols: best.c, rows: best.r, x: c.x, y: c.y, w: c.w, h: c.h, sx: (c.w - 2 * inset) / best.c, sy: (c.h - 2 * inset) / best.r, ix: c.x + inset, iy: c.y + inset };
  });
  return { beds, sp };
}

/* ------------------------------------------------------------------ other ways to plant (owner 12-18: 格子で整然と並ぶのは自然の並び方なのか…フックがない)
   ?layout=grove — 林: trees as in a wild wood. Spacing is even but on no lattice (Poisson disk: trees compete for light,
                   so none grow too close), each genre is one grove (seeds fall near the parent), its oldest book in the
                   middle and the newest at the edge (a wood spreads outward). Leftover spots stay as clearings.
   ?layout=circle — 円: every tree in one round form, packed like sunflower seeds (golden angle). The oldest book is
                   in the centre and the newest at the rim, so the years read as tree rings; each genre keeps a sector. */
export type Layout = 'grid' | 'grove' | 'circle' | 'tiles' | 'strip';
type Spot = { genre: Genre; book: Book; x: number; y: number; cx: number; cy: number; reach: number; R?: number; clip?: [number, number, number, number]; order?: number };
type Plan = { spots: Spot[]; sp: number; bottom?: number; rings: { r: number; label: string }[]; centre: [number, number, number] | null };

/** Bridson's Poisson-disk sampling: points at least r apart, filling the rectangle */
function poisson(x0: number, y0: number, w: number, h: number, r: number, rnd: () => number): [number, number][] {
  const cs = r / Math.SQRT2, gw = Math.ceil(w / cs), gh = Math.ceil(h / cs), grid = new Int32Array(gw * gh).fill(-1);
  const pts: [number, number][] = [], active: number[] = [];
  const add = (x: number, y: number) => { pts.push([x, y]); active.push(pts.length - 1); grid[Math.floor((y - y0) / cs) * gw + Math.floor((x - x0) / cs)] = pts.length - 1; };
  add(x0 + rnd() * w, y0 + rnd() * h);
  while (active.length) {
    const ai = Math.floor(rnd() * active.length), [px, py] = pts[active[ai]];
    let found = false;
    for (let k = 0; k < 30 && !found; k++) {
      const a = rnd() * Math.PI * 2, d = r * (1 + rnd());
      const x = px + Math.cos(a) * d, y = py + Math.sin(a) * d;
      if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) continue;
      const gx = Math.floor((x - x0) / cs), gy = Math.floor((y - y0) / cs);
      let ok = true;
      for (let yy = Math.max(0, gy - 2); yy <= Math.min(gh - 1, gy + 2) && ok; yy++)
        for (let xx = Math.max(0, gx - 2); xx <= Math.min(gw - 1, gx + 2) && ok; xx++) {
          const q = grid[yy * gw + xx];
          if (q >= 0 && Math.hypot(pts[q][0] - x, pts[q][1] - y) < r) ok = false;
        }
      if (ok) { add(x, y); found = true; }
    }
    if (!found) active.splice(ai, 1);
  }
  return pts;
}

/** 林: Poisson-disk spots over the whole garden, gathered into one grove per genre, oldest book in the middle */
function grovePlan(W: number, H: number): Plan {
  const beds = currentBeds(), T = beds.reduce((t, b) => t + b.books.length, 0);
  const pad = Math.max(20, Math.min(W, H) * 0.045), w = W - 2 * pad, h = H - 2 * pad;
  // twice as many spots as trees: the rest are clearings, and they fall between the groves (each grove takes its
  // nearest spots first), so the groves read apart. Poisson-disk density is about 0.7 points per r².
  const EXTRA = 2; // twice the spots: each grove stays a compact round wood with open ground around it (owner's Figma: circles on a zigzag)
  let r = Math.sqrt((0.7 * w * h) / (T * EXTRA)), pts = poisson(pad, pad, w, h, r, mulberry(11));
  for (let k = 0; k < 3 && (pts.length < T * (EXTRA - 0.08) || pts.length > T * (EXTRA + 0.1)); k++) { r *= Math.sqrt(pts.length / (T * EXTRA)); pts = poisson(pad, pad, w, h, r, mulberry(11 + k)); }
  // the groves stand on a zigzag (owner 12-18, Figma: 上・下・上・下に互い違い), most books first from the left: top, bottom,
  // top… Each is sized by its books (√n); neighbours sit on opposite rows, so they can overlap in x. The first grove
  // starts near the left edge and is cut by it a little.
  const sz = beds.map((b) => Math.sqrt(b.books.length)), n = beds.length;
  let span = 0.2 * sz[0] + 0.5 * sz[n - 1];
  for (let i = 0; i < n - 1; i++) span += 0.36 * (sz[i] + sz[i + 1]);
  const k = w / span;
  let xx = pad + 0.2 * sz[0] * k;
  const anchors = beds.map((bed, i) => {
    if (i) xx += 0.36 * (sz[i - 1] + sz[i]) * k;
    return { bed, x: xx, y: pad + h * (i % 2 ? 0.7 : 0.3), s: sz[i] * k };
  });
  let seeds = anchors.map((a) => ({ ...a }));
  let owner = new Int32Array(pts.length);
  for (let it = 0; it < 3; it++) {
    // capacity-limited nearest: distance measured in each grove's own size, so a big grove reaches further
    const pairs: [number, number, number][] = [];
    pts.forEach(([x, y], i) => seeds.forEach((s, j) => pairs.push([Math.hypot(x - s.x, y - s.y) / s.s, i, j])));
    pairs.sort((a, b) => a[0] - b[0]);
    owner = new Int32Array(pts.length).fill(-1);
    const left = seeds.map((s) => s.bed.books.length);
    for (const [, i, j] of pairs) if (owner[i] < 0 && left[j] > 0) { owner[i] = j; left[j]--; }
    seeds = seeds.map((s, j) => {
      const mine = pts.filter((_, i) => owner[i] === j);
      // move toward the middle of what it got, but stay near its place on the zigzag
      const mx = mine.reduce((t, p) => t + p[0], 0) / mine.length, my = mine.reduce((t, p) => t + p[1], 0) / mine.length;
      return { ...s, x: 0.8 * anchors[j].x + 0.2 * mx, y: 0.8 * anchors[j].y + 0.2 * my };
    });
  }
  const spots: Spot[] = [];
  seeds.forEach((s, j) => {
    const mine = pts.filter((_, i) => owner[i] === j).sort((a, b) => Math.hypot(a[0] - s.x, a[1] - s.y) - Math.hypot(b[0] - s.x, b[1] - s.y));
    const reach = Math.max(1, ...mine.map((p) => Math.hypot(p[0] - s.x, p[1] - s.y)));
    s.bed.books.forEach((book, i) => spots.push({ genre: s.bed.genre, book, x: mine[i][0], y: mine[i][1], cx: s.x, cy: s.y, reach })); // books are oldest first
  });
  return { spots, sp: r * 1.3, rings: [], centre: null }; // r is the closest two trees may be; neighbours sit ~1.3r apart
}

/** 円: one round form in the visible window (VW × VH), golden-angle spots, oldest in the centre, a sector per genre */
function circlePlan(VW: number, VH: number, wide: boolean): Plan {
  const beds = currentBeds();
  const all = beds.flatMap((b) => b.books.map((book, i) => ({ genre: b.genre, book, i }))), N = all.length;
  const Rc = Math.min(VH, VW) * (wide ? 0.47 : 0.45), cx = wide ? VW * 0.6 : VW / 2, cy = VH / 2;
  const GA = Math.PI * (3 - Math.sqrt(5));
  const pts = Array.from({ length: N }, (_, k) => { const rr = Rc * Math.sqrt((k + 0.5) / N), a = k * GA; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as [number, number]; });
  // where each tree would like to be: its radius from the date it was added (over all trees), its angle inside its genre's sector
  const order = all.map((_, k) => k).sort((a, b) => all[a].book.date.localeCompare(all[b].book.date) || all[a].book.title.localeCompare(all[b].book.title));
  const rank = new Int32Array(N); order.forEach((k, r) => { rank[k] = r; });
  const sector = new Map<Genre, [number, number]>(); let a0 = -Math.PI / 2;
  for (const b of beds) { const a1 = a0 + (b.books.length / N) * Math.PI * 2; sector.set(b.genre, [a0, a1]); a0 = a1; }
  const want = all.map((t, k) => {
    const [s0, s1] = sector.get(t.genre)!, a = s0 + (s1 - s0) * (0.1 + 0.8 * ((t.i * 0.6180339887) % 1)), rr = Rc * Math.sqrt((rank[k] + 0.5) / N);
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
  // match trees to spots, nearest pairs first
  const pairs: [number, number, number][] = [];
  for (let t = 0; t < N; t++) for (let p = 0; p < N; p++) pairs.push([Math.hypot(want[t][0] - pts[p][0], want[t][1] - pts[p][1]), t, p]);
  pairs.sort((x, y) => x[0] - y[0]);
  const tookT = new Uint8Array(N), tookP = new Uint8Array(N), spots: Spot[] = [];
  for (const [, t, p] of pairs) if (!tookT[t] && !tookP[p]) { tookT[t] = tookP[p] = 1; spots.push({ genre: all[t].genre, book: all[t].book, x: pts[p][0], y: pts[p][1], cx, cy, reach: Rc }); }
  // tree rings: where each new year begins
  const years = [...new Set(all.map((t) => t.book.date.slice(0, 4)))].sort().slice(1);
  const rings = years.map((y) => ({ label: y, r: Rc * Math.sqrt(all.filter((t) => t.book.date < `${y}-01-01`).length / N) }));
  return { spots, sp: Math.sqrt((Math.PI * Rc * Rc) / N), rings, centre: [cx, cy, Rc] };
}

/** タイル (owner 12-18, a sheet of cut-paper flower tiles): an invisible frame made by what is inside it. Every genre
 *  gets the same square, 4 × 4 like the reference; no line, no ground. Its trees are packed edge to edge and the outer
 *  ones are cut by the square, so the crowns themselves draw the frame. A genre with many books is many small trees, a
 *  genre with few is a few big ones filling the same square; older books are bigger, oldest at the top left. */
/** strip (owner's Figma Frame 100, 12-18): the same tiles as a band across the whole screen, edge to edge, most books
 *  first; about 5.6 tiles to a row on PC (2.6 on phones), so the last one is cut by the screen edge and the lower rows
 *  run into the fade: there is more than you see. */
function tilesPlan(VW: number, VH: number, wide: boolean, strip = false): Plan {
  const beds = strip ? currentBeds() : [...currentBeds()].sort((a, b) => ORDER.indexOf(a.genre) - ORDER.indexOf(b.genre));
  const n = beds.length;
  let cols: number, tile: number, gap: number, x0: number, y0: number;
  if (strip) {
    gap = VW * (wide ? 0.018 : 0.03); tile = (VW - gap * (wide ? 5 : 2)) / (wide ? 5.6 : 2.6);
    // branches and progress rings reach a little past a crown, and the outer crowns touch the tile's edge: start the band
    // a little in from the canvas's top and left, so nothing is cut flat there (owner 12-19: 切れているように見えている)
    const edge = Math.max(14, tile * 0.07);
    cols = Math.ceil((VW - edge) / (tile + gap)); x0 = edge; y0 = edge;
  } else {
    cols = Math.ceil(Math.sqrt(n)); const rows = Math.ceil(n / cols);
    const side = Math.min(VH, VW) * (wide ? 0.86 : 0.92); gap = side * 0.03; tile = (side - gap * (cols - 1)) / Math.max(cols, rows);
    const bw = cols * tile + (cols - 1) * gap, bh = rows * tile + (rows - 1) * gap;
    x0 = (wide ? VW * 0.6 : VW / 2) - bw / 2; y0 = (wide ? VH * 0.46 : VH / 2) - bh / 2; // clear of the fade at the window's foot
  }
  const md = Math.max(1, ...beds.flatMap((b) => b.books.map(daysOn)));
  const spots: Spot[] = [];
  beds.forEach((b, t) => {
    const tx = x0 + (t % cols) * (tile + gap), ty = y0 + Math.floor(t / cols) * (tile + gap), N = b.books.length;
    // rows as even as possible (10 books → 3, 3, 4), and every row spans the whole width, so the outer crowns line all four edges
    const r = Math.max(1, Math.round(Math.sqrt(N))), per = Array.from({ length: r }, (_, k) => Math.floor(N / r) + (k >= r - (N % r) ? 1 : 0));
    let i = 0;
    per.forEach((inRow, ri) => {
      for (let ci = 0; ci < inRow; ci++, i++) {
        const book = b.books[i];
        // no cut (owner 12-19: 切れるのは戻してほしくなかった; Pinterest cut-paper tiles): the crowns themselves make the
        // square. They overlap a little inside, and the outer ones just touch its edge, so the edge is a row of crowns,
        // not a straight line; smaller crowns sit a little inside, which keeps it soft
        const cell = Math.min(tile / inRow, tile / r), Rm = N === 1 ? tile / 2 : cell * 0.74;
        const px = inRow === 1 ? 0.5 : ci / (inRow - 1), py = r === 1 ? 0.5 : ri / (r - 1);
        const R = Rm * (0.86 + 0.14 * Math.sqrt(daysOn(book) / md));
        spots.push({ genre: b.genre, book, x: tx + Rm + px * (tile - 2 * Rm), y: ty + Rm + py * (tile - 2 * Rm), cx: tx + tile / 2, cy: ty + tile / 2, reach: tile * 0.75, R, order: t });
      }
    });

  });
  const rows = Math.ceil(n / cols);
  return { spots, sp: tile / 4, rings: [], centre: null, bottom: y0 + rows * tile + (rows - 1) * gap };
}

/** bleed: the garden runs the full width of the screen, edge to edge (owner: もっとboldに…device幅いっぱいに) */
/** zoom: draw the garden this many times larger and show only its top-left part, so a few beds read as trees and the rest invites a click (owner: 全てを見せないことで好奇心を) */
/** thumb: a square crop with no legend or link, for the /experiment list (owner: 一覧のサムネイルは正方形) */
/** layout: grid (the treemap beds, as on the live site), grove (林) or circle (円); see grovePlan / circlePlan */
export default function BooksField({ href, bleed = false, zoom = 1, thumb = false, layout = 'grid' }: { href: string; bleed?: boolean; zoom?: number; thumb?: boolean; layout?: Layout }) {
  const en = useLocale() === 'en';
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ bg: HTMLCanvasElement; trees: Tree[]; W: number; H: number; dpr: number } | null>(null);
  const hoverRef = useRef<string | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const [tip, setTip] = useState<{ t: Tree; W: number; H: number } | null>(null);
  const [keyView, setKeyView] = useState<{ items: { genre: Genre; opacity: number }[]; cols: number } | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [cardH, setCardH] = useState(150); // the tooltip's height as last measured

  useEffect(() => {
    const wrap = wrapRef.current, cv = cvRef.current;
    if (!wrap || !cv) return;
    const ctx = cv.getContext('2d') as CanvasRenderingContext2D;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, start = -1, visible = false, lastKey = '', timer = 0;

    const build = () => {
      const W = Math.round(wrap.clientWidth), H = Math.round(wrap.clientHeight);
      if (!W || !H || `${W}x${H}` === lastKey) return;
      lastKey = `${W}x${H}`;
      const vec = isVectorMode();
      const dpr = vec ? 1 : Math.min(2, window.devicePixelRatio || 1);
      // the part of the garden that shows: a zoomed garden is cropped to its top-left (16:9 on PC, square on phones)
      const wide = layout === 'strip' ? W / zoom >= 768 : W / H > 1.2, VW = W / zoom, VH = wide ? Math.min(H, (VW * 9) / 16) : Math.min(H, VW);
      const plan = layout === 'grove' ? grovePlan(W, H) : layout === 'circle' ? circlePlan(VW, VH, wide) : layout === 'tiles' ? tilesPlan(VW, VH, wide) : layout === 'strip' ? tilesPlan(VW, VH, wide, true) : null;
      const { beds, sp } = plan ? { beds: [] as Placed[], sp: plan.sp } : pack(W, H);
      const Rmax = sp * 0.47; // a little room between crowns
      const bg = makeCanvas(Math.round(W * dpr), Math.round(H * dpr));
      const g = bg.getContext('2d') as CanvasRenderingContext2D;
      g.scale(dpr, dpr);
      g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
      const r = mulberry(7);
      if (!vec) for (let i = 0; i < W * H * 0.01; i++) { g.fillStyle = `hsla(180 6% ${r() < 0.5 ? 72 : 99}% / ${0.25 + r() * 0.3})` /* neutral specks on the grey ground (were warm, hue 35) */; g.fillRect(r() * W, r() * H, 1, 1); }
      const lineC = 'hsla(30 22% 45% / 0.16)', dotC = 'hsla(30 20% 40% / 0.38)';
      // each bed: a faint wash of its genre colour, a hand-drawn edge, its planting lines
      const ground = (g: CanvasRenderingContext2D, b: Placed) => {
        const [hh, ss] = GENRES[b.genre].paint;
        const x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
        if (WASH_ALPHA > 0) layer(g, '色 Wash', () => {
          // square corners (owner 12-17: ここ角0にして; was 24, and 12 on the thumbnail)
          const rr = 0, X0 = b.x, Y0 = b.y, X1 = b.x + b.w, Y1 = b.y + b.h;
          g.beginPath();
          g.moveTo(X0 + rr, Y0); g.lineTo(X1 - rr, Y0); g.quadraticCurveTo(X1, Y0, X1, Y0 + rr);
          g.lineTo(X1, Y1 - rr); g.quadraticCurveTo(X1, Y1, X1 - rr, Y1);
          g.lineTo(X0 + rr, Y1); g.quadraticCurveTo(X0, Y1, X0, Y1 - rr);
          g.lineTo(X0, Y0 + rr); g.quadraticCurveTo(X0, Y0, X0 + rr, Y0); g.closePath();
          // a thin wash: 30% (owner 12-17 in Figma: 地面はもっとこんな感じで薄くていいかも)
          g.save(); g.globalAlpha = WASH_ALPHA; g.fillStyle = bedFill(GENRES[b.genre].paint); g.fill(); g.restore();
          if (GRAIN) { // a fine print grain on the painted plot (seasonal posters)
            g.save(); g.clip();
            for (let i = 0; i < b.w * b.h * 0.05; i++) { g.fillStyle = r() < 0.5 ? 'hsla(0 0% 100% / 0.14)' : 'hsla(0 0% 0% / 0.07)'; g.fillRect(b.x + r() * b.w, b.y + r() * b.h, 1.2, 1.2); }
            g.restore();
          }
        });
        // no edge line: a bed is told apart by its wash of colour and the paths around it (owner: 外枠無くしてみて)
        layer(g, '畝 Planting lines', () => {
          // straight dotted lines (owner 12-17, Figma 966:35866: 畝を点線に（直線）が一番好き); were hand-drawn curves in lineC
          void lineC;
          for (let c = 0; c < b.cols; c++) { const x = b.ix + (c + 0.5) * b.sx; dotted(g, x, y0 + b.sy * 0.25, x, y1 - b.sy * 0.25, DOT_LINE); }
          for (let k = 0; k < b.rows; k++) { const y = b.iy + (k + 0.5) * b.sy; dotted(g, x0 + b.sx * 0.25, y, x1 - b.sx * 0.25, y, DOT_LINE); }
        });
        layer(g, '植え穴 Planting spots', () => {
          for (let c = 0; c < b.cols; c++) for (let k = 0; k < b.rows; k++) dab(g, b.ix + (c + 0.5) * b.sx, b.iy + (k + 0.5) * b.sy, Math.max(0.8, sp * 0.045), r, dotC);
        });
      };
      if (!vec) for (const b of beds) ground(g, b);
      // the circle's ground: a dotted rim, and a dotted ring where each new year begins (tree rings), its year at the top
      const altGround = (g: CanvasRenderingContext2D) => {
        if (!plan?.centre) return;
        const [cx, cy, Rc] = plan.centre;
        const ring = (rad: number, c: string) => { g.save(); g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.setLineDash([0.1, 5]); g.lineWidth = 1.8; g.lineCap = 'round'; g.strokeStyle = c; g.stroke(); g.restore(); };
        layer(g, '縁 Rim', () => ring(Rc + sp * 0.6, DOT_LINE));
        layer(g, '年輪 Year rings', () => {
          plan.rings.forEach((k, i) => {
            ring(k.r, 'hsla(30 22% 45% / 0.45)');
            // each year's label at its own angle, so rings close together do not stack their labels
            const a = -Math.PI / 2 + i * 0.55, lx = cx + k.r * Math.cos(a), ly = cy + k.r * Math.sin(a);
            g.save(); g.font = '12px ui-monospace, Menlo, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
            const tw = g.measureText(k.label).width + 8;
            g.fillStyle = PAPER; g.fillRect(lx - tw / 2, ly - 8, tw, 16);
            g.fillStyle = 'hsla(30 20% 35% / 0.8)'; g.fillText(k.label, lx, ly);
            g.restore();
          });
        });
      };
      if (!vec) altGround(g);
      // growth order (research 12-17, 木の成長とアニメーション): the plots first, then a front that spreads from one seed point
      // across the garden in ~1.1s; trees in a plot within ±60ms of each other; ~3% sprout early (seeds that fly far);
      // stumps a little later. Each tree grows for 0.5–0.9s, bigger crowns longer. All jitter is seeded by the title.
      const sx0 = W * 0.12, sy0 = H * 0.3, far = Math.hypot(Math.max(sx0, W - sx0), Math.max(sy0, H - sy0));
      const trees: Tree[] = [];
      for (const b of beds) b.books.forEach((book, i) => {
        const R = radiusFor(daysOn(book), Rmax);
        const s = sprite(b.genre, [book.category, ...book.also].filter((k) => k !== b.genre), book.status, R, hash(book.title + b.genre), dpr, progressFor(book));
        const x = b.ix + ((i % b.cols) + 0.5) * b.sx, y = b.iy + (Math.floor(i / b.cols) + 0.5) * b.sy;
        const rr = mulberry(hash(book.title + 'grow'));
        let delay = 0.3 + (Math.hypot(x - sx0, y - sy0) / far) * 1.1 + (rr() - 0.5) * 0.12;
        if (rr() < 0.03) delay -= 0.15 + rr() * 0.1; // a seed that flew ahead of the front
        if (book.status === 'Archived') delay += 0.15; // a cut stump shows late, as a ring face
        trees.push({ bed: b.genre, book, R, x, y, spr: s.c, half: s.half, delay: Math.max(0.3, delay), dur: 0.5 + 0.4 * (R / Rmax), ph: rr() * Math.PI * 2, lobes: 5 + Math.floor(rr() * 3) });
      });
      // 林 and 円 grow from the middle outward: a grove from its oldest tree, the circle from its centre
      if (plan) for (const p of plan.spots) {
        const { book, genre, x, y } = p;
        const R = p.R ?? radiusFor(daysOn(book), Rmax);
        const s = sprite(genre, [book.category, ...book.also].filter((k) => k !== genre), book.status, R, hash(book.title + genre), dpr, progressFor(book));
        const rr = mulberry(hash(book.title + 'grow'));
        const out = Math.hypot(x - p.cx, y - p.cy) / p.reach;
        let delay = layout === 'circle' ? 0.3 + out * 1.3 + (rr() - 0.5) * 0.1
          : layout === 'tiles' || layout === 'strip' ? 0.3 + (p.order ?? 0) * 0.07 + out * 0.5 + (rr() - 0.5) * 0.08 // tile after tile, each from its middle
          : 0.3 + (Math.hypot(p.cx - sx0, p.cy - sy0) / far) * 0.6 + out * 0.7 + (rr() - 0.5) * 0.12;
        if (book.status === 'Archived') delay += 0.15;
        trees.push({ bed: genre, book, R, x, y, spr: s.c, half: s.half, delay: Math.max(0.3, delay), dur: 0.5 + 0.4 * Math.min(1, R / Rmax), ph: rr() * Math.PI * 2, lobes: 5 + Math.floor(rr() * 3), clip: p.clip });
      }
      state.current = { bg, trees, W, H, dpr };
      // the strip's key holds only the genres that show, and fades as the garden does (owner 12-19, Figma: legend を canvas 同様に、
      // 見えている genres だけにして fadeout): on PC, a tile cut by the screen's right edge fades in the key; on phones, the key has
      // as many columns as the strip and its rows fade like the strip's rows into the fade at the foot (one more row, very faint)
      if (layout === 'strip' && !thumb) {
        const win = wrap.parentElement, W0 = VW, H0 = win ? (win.clientHeight * VW) / win.clientWidth : VH, clear = H0 - (zoom > 1 ? 160 : 0);
        const box = new Map<Genre, { x0: number; x1: number; y0: number; y1: number }>();
        for (const t of trees) {
          const b = box.get(t.bed) ?? { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
          box.set(t.bed, { x0: Math.min(b.x0, t.x - t.R), x1: Math.max(b.x1, t.x + t.R), y0: Math.min(b.y0, t.y - t.R), y1: Math.max(b.y1, t.y + t.R) });
        }
        const order = currentBeds().map((b) => b.genre).filter((g) => box.has(g));
        const tops = [...new Set(order.map((g) => Math.round((box.get(g) as { y0: number }).y0 / 20)))].sort((a, b) => a - b);
        const rowOf = (g: Genre) => tops.indexOf(Math.round((box.get(g) as { y0: number }).y0 / 20));
        const cols = order.filter((g) => rowOf(g) === 0).length;
        const keyItems: { genre: Genre; opacity: number }[] = [];
        let lastShown = -1;
        for (const g of order) {
          const b = box.get(g) as { x0: number; x1: number; y0: number; y1: number };
          if (wide) {
            if (b.y0 >= H0 || b.x0 >= W0) continue;
            keyItems.push({ genre: g, opacity: 1 });
          } else {
            const r = rowOf(g);
            // a row counts as clear when at least a third of it is above the fade (the eye reads it as a whole row)
            if ((clear - b.y0) / (b.y1 - b.y0) >= 0.35) { keyItems.push({ genre: g, opacity: 1 }); lastShown = Math.max(lastShown, r); }
            else if (b.y0 < H0) { keyItems.push({ genre: g, opacity: 0.5 }); lastShown = Math.max(lastShown, r); }
          }
        }
        // PC: the row runs to the screen edge, and its last genre fades there, as the band does (owner's Figma 12-19)
        if (wide && keyItems.length) keyItems[keyItems.length - 1].opacity = 0.4;
        if (!wide) { // one more row, very faint: there is more than you see
          const next = lastShown + 1;
          for (const g of order) if (rowOf(g) === next) keyItems.push({ genre: g, opacity: 0.16 });
        }
        setKeyView({ items: keyItems, cols: wide ? 0 : cols });
      }
      if (vec) {
        // vectors for Figma, as named layers: Paper, then one group per bed (its ground, then its trees by title)
        const v = new VecCanvas(W, H), vg = v.getContext(), sv = v.ctx;
        sv.beginGroup('紙 Paper'); vg.drawImage(bg, 0, 0, W, H); sv.endGroup();
        for (const b of beds) {
          sv.beginGroup(`花壇 ${GENRES[b.genre].jp} ${GENRES[b.genre].en} — ${b.books.length}`);
          sv.beginGroup('地面 Ground'); ground(vg, b); sv.endGroup();
          sv.beginGroup('木 Trees');
          for (const t of trees) if (t.bed === b.genre) {
            (t.spr as unknown as VecCanvas).name = `${t.book.title} — ${STATUS[t.book.status].jp}`;
            (t.spr as unknown as VecCanvas).attrs = ` class="tree" data-title="${escAttr(t.book.title)}"`;
            vg.drawImage(t.spr, t.x - t.half, t.y - t.half, t.half * 2, t.half * 2);
          }
          sv.endGroup(); sv.endGroup();
        }
        if (plan) {
          sv.beginGroup('地面 Ground'); altGround(vg); sv.endGroup();
          for (const b of currentBeds()) {
            sv.beginGroup(`${layout === 'circle' ? '扇' : layout === 'tiles' || layout === 'strip' ? 'タイル' : '林'} ${GENRES[b.genre].jp} ${GENRES[b.genre].en} — ${b.books.length}`);
            const clip = trees.find((t) => t.bed === b.genre)?.clip;
            if (clip) { vg.save(); vg.beginPath(); vg.rect(...clip); vg.clip(); }
            for (const t of trees) if (t.bed === b.genre) {
              (t.spr as unknown as VecCanvas).name = `${t.book.title} — ${STATUS[t.book.status].jp}`;
              (t.spr as unknown as VecCanvas).attrs = ` class="tree" data-title="${escAttr(t.book.title)}"`;
              vg.drawImage(t.spr, t.x - t.half, t.y - t.half, t.half * 2, t.half * 2);
            }
            if (clip) vg.restore();
            sv.endGroup();
          }
        }
        setSvg(v.ctx.svg(W, H));
      }
      cv.width = bg.width; cv.height = bg.height;
      setTip(null);
      draw(); kick();
    };

    const draw = (now = performance.now()) => {
      const S = state.current; if (!S || isVectorMode()) return;
      if (start < 0 && visible) start = now;
      const t = reduce.matches ? 1e9 : start < 0 ? 0 : (now - start) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      // the ground is prepared first: the plots' washes come in over 0.3s (opacity only)
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.globalAlpha = Math.min(1, t / 0.3); ctx.drawImage(S.bg, 0, 0); ctx.globalAlpha = 1;
      const hv = hoverRef.current;
      for (const p of S.trees) {
        const u = Math.max(0, Math.min(1, (t - p.delay) / p.dur));
        if (u <= 0) continue;
        const dim = hv && hv !== p.book.title ? 0.28 : 1;
        if (p.clip) { ctx.save(); ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); ctx.beginPath(); ctx.rect(...p.clip); ctx.clip(); } // the tile's invisible edge
        ctx.setTransform(S.dpr, 0, 0, S.dpr, p.x * S.dpr, p.y * S.dpr);
        if (u >= 1) { ctx.globalAlpha = dim; ctx.drawImage(p.spr, -p.half, -p.half, p.half * 2, p.half * 2); if (p.clip) ctx.restore(); continue; }
        // a crown grows from the centre outward, newest growth on the outside, along a Chapman–Richards curve
        // (S-shaped, fastest near a quarter of the way, no overshoot); its edge is lobed, like branch clusters
        const e = ((1 - Math.exp(-4 * u)) / (1 - Math.exp(-4))) ** 2.5;
        const rc = p.half * (0.04 + 1.0 * e);
        ctx.save();
        ctx.beginPath();
        for (let j = 0; j <= 36; j++) {
          const a = (j / 36) * Math.PI * 2, r = rc * (1 + 0.1 * (1 - e) * Math.sin(p.lobes * a + p.ph));
          if (j === 0) ctx.moveTo(r * Math.cos(a), r * Math.sin(a)); else ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
        }
        ctx.clip();
        const sc = 0.88 + 0.12 * e;
        ctx.globalAlpha = dim * Math.min(1, u * 5);
        ctx.drawImage(p.spr, -p.half * sc, -p.half * sc, p.half * 2 * sc, p.half * 2 * sc);
        ctx.restore();
        if (p.clip) ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    };
    drawRef.current = () => draw();
    const loop = (now: number) => {
      draw(now);
      const S = state.current;
      const growing = S && (start < 0 || (now - start) / 1000 < S.trees.reduce((m, q) => Math.max(m, q.delay + q.dur), 0.3) + 0.1);
      raf = visible && !document.hidden && !reduce.matches && growing ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };

    build();
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(build, 120); });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { threshold: 0.15 });
    io.observe(wrap);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(timer); };
  }, [layout, zoom]);

  const pick = useCallback((clientX: number, clientY: number, touch: boolean) => {
    const S = state.current, wrap = wrapRef.current; if (!S || !wrap) return;
    const b = wrap.getBoundingClientRect(), x = clientX - b.left, y = clientY - b.top;
    let best: Tree | null = null, bd = Infinity;
    for (const t of S.trees) { const d = Math.hypot(x - t.x, y - t.y); if (d < Math.max(t.R, 6) + (touch ? 6 : 1) && d < bd) { bd = d; best = t; } }
    const next = best ? best.book.title : null;
    if (next !== hoverRef.current) { hoverRef.current = next; drawRef.current(); }
    setTip(best ? { t: best, W: S.W, H: S.H } : null);
  }, []);
  const leave = useCallback(() => { hoverRef.current = null; drawRef.current(); setTip(null); }, []);

  // a tap anywhere outside the garden closes the tooltip (owner 12-19, iPhone: tap outside で閉じたい)
  useEffect(() => {
    if (!tip) return;
    const close = (e: PointerEvent) => { if (!wrapRef.current?.contains(e.target as Node)) leave(); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [tip, leave]);
  const BOOKS = bookData().books, BEDS = currentBeds();
  const { getBodyFontClass } = useBodyFont();
  // the fade ends in the page's own colour (the body's, which is not the --background token)
  const [pageBg, setPageBg] = useState('rgb(239, 241, 241)');
  // an eased fade (no visible starting line), shorter, so the last row of plots still reads (owner 12-17: Figma の方が良い)
  const fadeTo = (c: string) => {
    const m = c.match(/\d+(\.\d+)?/g) ?? ['239', '241', '241'];
    const rgb = m.slice(0, 3).join(' ');
    return `linear-gradient(to bottom, ${[0, 0.06, 0.2, 0.42, 0.68, 0.88, 1].map((a, i) => `rgb(${rgb} / ${a}) ${Math.round((i / 6) * 100)}%`).join(', ')})`;
  };
  useEffect(() => { setPageBg(getComputedStyle(document.body).backgroundColor); }, []);

  return (
    <div className="grid min-w-0 gap-4">
      {/* the visible window is taller than before (16:6.5 → 16:9) so the second row of beds shows, not only 3 genres (owner 12-17: Figma のこのくらいのサイズ感に); trees keep their size */}
      <div className={`relative aspect-square overflow-hidden ${thumb ? '' : layout === 'strip' ? 'md:aspect-[16/5]' /* about 1.8 rows show and the rest fades: not every genre in the hero (owner 12-19) */ : 'md:aspect-[16/9]'} ${thumb ? 'rounded-media border border-line-subtle' : ''} ${bleed ? 'ml-[calc(50%-50vw)] w-screen' : 'w-full'}`}>
      <div
        ref={wrapRef}
        data-books-field
        className={`absolute left-0 top-0 aspect-square ${thumb ? '' : 'md:aspect-[16/6.5]'}`}
        style={{ width: `${zoom * 100}%` }}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') pick(e.clientX, e.clientY, false); }}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') pick(e.clientX, e.clientY, true); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') leave(); }}
      >
        {svg && <div aria-hidden className={`absolute inset-0 overflow-hidden ${bleed ? '' : 'rounded-media'} [&>svg]:block [&>svg]:h-full [&>svg]:w-full`} dangerouslySetInnerHTML={{ __html: svg }} />}
        {svg && tip && <style>{`[data-books-field] .tree:not([data-title="${CSS.escape(tip.t.book.title)}"]){opacity:.28}`}</style>}
        <canvas
          ref={cvRef}
          role="img"
          aria-label={en ? `My reading list as a garden: ${BOOKS.length} books, one tree each, in ${BEDS.length} beds by genre.` : `読書リストを庭として：${BOOKS.length}冊を1冊1本の木で、ジャンルごとの ${BEDS.length} の区画に。`}
          className={`absolute inset-0 h-full w-full touch-manipulation select-none ${bleed ? '' : 'rounded-media'} [-webkit-tap-highlight-color:transparent] ${svg ? 'opacity-0' : ''}`}
          style={{ background: PAPER }}
        />
        {tip && (() => {
          // keep the card inside the visible part of a zoomed garden
          const { t } = tip, W = tip.W / zoom, H = tip.H / zoom, b = t.book, cw = Math.min(280, W - 8);
          const left = Math.max(4, Math.min(W - cw - 4, t.x - cw / 2));
          // below the tree if the card fits inside the part that shows, otherwise above it (owner 12-19: 吹き出しが切れる)
          const win = wrapRef.current?.parentElement, visH = win ? (win.clientHeight * W) / win.clientWidth : H;
          // the card's real height, measured the last time it showed (a long title makes it taller); go where it fits,
          // else where there is more room
          const need = cardH + 6, below = visH - (t.y + t.R), room = t.y - t.R, above = below < need && (room >= need || room > below);
          const tl = titleLines(b, en);
          const genres = [b.category, ...b.also].map((k) => (en ? GENRES[k].en : GENRES[k].jp)).join(' · ');
          return (
            <Bubble tipX={t.x} tipY={above ? t.y - t.R - 3 : t.y + t.R + 3} left={left} width={cw} above={above} onHeight={setCardH}>
              <p lang={latinLang(tl.main)} className="text-body-sm">{tl.main}</p>
              {tl.sub && <p className="text-body-sm text-white/80">{tl.label && <span className="text-white/60">{tl.label}: </span>}<i>{tl.sub}</i></p>}
              {b.author && <p lang={latinLang(en ? enAuthorFor(b.author) : b.author)} className="text-body-sm text-white/80">{en ? enAuthorFor(b.author) : b.author}</p>}
              <p className="mt-1 text-body-sm text-white/80">{genres} · {en ? STATUS[b.status].en : STATUS[b.status].jp}</p>
            </Bubble>
          );
        })()}
      </div>
      {zoom > 1 && !thumb && <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 ${layout === 'strip' ? 'h-40' : 'h-20'}`} style={{ background: fadeTo(pageBg) }} />}
      </div>

      {!thumb && (
      <div className={keyView && !keyView.cols ? 'flex min-w-0 flex-col items-end gap-y-4' /* strip on PC: the key runs to the screen edge, the link under it (owner 12-19, Figma) */ : 'flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:justify-end'}>
        {/* the legend and its link sit at the right on PC (owner 12-19: このlegendsのグループは右寄りにしたい) */}
        <GenreKey en={en} view={keyView} />
        {/* same link style as the site's other "… →" links (CV: プロジェクトを見る →): body text, body font, no underline, fades on hover */}
        <a href={href} className={`max-w-full shrink-0 text-body ${getBodyFontClass()} hover:opacity-80`}>
          {/* plain words: what the picture is, and what the link opens (owner: 詩的すぎて初めて見た人はわかりにくい) */}
          {en ? `Each tree is a book — see all ${BOOKS.length} on my reading list →` : `1本の木が1冊の本。読書リストの${BOOKS.length}冊をすべて見る →`}
        </a>
      </div>
      )}
    </div>
  );
}
