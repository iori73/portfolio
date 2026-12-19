'use client';
import { ByPointer } from './BooksPlots';

// PROTOTYPE (not for main): the reading list drawn as a forest — one book, one tree.
//   genre  → species (crown shape) and paint colour
//   pages  → height of the full-grown tree
//   status → growth stage: want to read = sprout, reading = staked sapling, read = tree, let go = stump
//   date   → depth: older books stand in the back rows (smaller, paler), recent ones in front
// Everything is painted by hand in code: lumpy outlines, dabs of slightly different paint, a warm paper ground
// with grain (the same approach as the 点描 renderer in heroPatterns/protoRenderers.ts). Trees grow in once, oldest
// first, then sway very slightly. With "reduce motion" the finished forest is drawn still.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHeadingFont } from '@/src/hooks/useFonts';
import { BOOKS, BOOKS_ARE_SAMPLE, type Book, type BookStatus, type Genre } from './data/books-sample';

/* ------------------------------------------------------------------ vocabulary */

type HSL = [number, number, number];
type Species = 'round' | 'conifer' | 'poplar' | 'blossom' | 'umbrella' | 'maple' | 'bush';
type Stage = 'tree' | 'sapling' | 'sprout' | 'stump';

const GENRES: Record<Genre, { jp: string; en: string; species: Species; paint: HSL }> = {
  design: { jp: 'デザイン', en: 'Design', species: 'round', paint: [104, 30, 47] },
  business: { jp: 'ビジネス', en: 'Business', species: 'conifer', paint: [168, 26, 35] },
  science: { jp: '科学', en: 'Science', species: 'poplar', paint: [208, 36, 50] },
  fiction: { jp: '小説', en: 'Fiction', species: 'blossom', paint: [350, 56, 75] },
  humanities: { jp: '哲学・歴史', en: 'Humanities', species: 'umbrella', paint: [40, 50, 55] },
  mind: { jp: 'こころ', en: 'Mind', species: 'maple', paint: [16, 58, 57] },
  essay: { jp: 'エッセイ', en: 'Essays', species: 'bush', paint: [70, 40, 52] },
};
const GENRE_ORDER: Genre[] = ['design', 'business', 'science', 'fiction', 'humanities', 'mind', 'essay'];

const STATUS: Record<BookStatus, { jp: string; en: string; stage: Stage; muted?: boolean }> = {
  'To Read': { jp: '読みたい', en: 'Want to read', stage: 'sprout' },
  Reading: { jp: '読書中', en: 'Reading', stage: 'sapling' },
  Paused: { jp: '中断中', en: 'Paused', stage: 'sapling', muted: true },
  Read: { jp: '読了', en: 'Read', stage: 'tree' },
  Archived: { jp: '手放した', en: 'Let go', stage: 'stump' },
};

const PAPER = '#f2efe8';

/* ------------------------------------------------------------------ hand-painting helpers */

function mulberry(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type RNG = () => number;
const jit = (r: RNG, a: number) => (r() - 0.5) * 2 * a;

/** colour with a lightness shift, alpha, and "distance" fade toward the paper (atmospheric perspective) */
function col([h, s, l]: HSL, dl = 0, a = 1, fade = 0, dh = 0) {
  const ll = Math.max(4, Math.min(97, l + dl));
  const L = ll + (91 - ll) * fade, S = s * (1 - fade * 0.55);
  return `hsla(${(h + dh).toFixed(1)} ${S.toFixed(1)}% ${L.toFixed(1)}% / ${a})`;
}

/** a slightly broken circle: radius wobbles with a few low waves, one side pressed a little flat */
function addLumpy(p: Path2D, cx: number, cy: number, rx: number, ry: number, r: RNG, amp = 1, rot = 0) {
  const n = 18, ph = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28], flat = r() * 6.28;
  const pts: [number, number][] = [];
  const cs = Math.cos(rot), sn = Math.sin(rot);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const dent = Math.max(0, Math.cos(a - flat)) ** 6 * 0.14 * amp;
    const m = 1 + amp * (0.11 * Math.sin(2 * a + ph[0]) + 0.07 * Math.sin(3 * a + ph[1]) + 0.045 * Math.sin(5 * a + ph[2]) + 0.03 * Math.sin(7 * a + ph[3])) - dent;
    const x = Math.cos(a) * rx * m, y = Math.sin(a) * ry * m;
    pts.push([cx + x * cs - y * sn, cy + x * sn + y * cs]);
  }
  smoothClosed(p, pts);
}
function smoothClosed(p: Path2D, pts: [number, number][]) {
  const n = pts.length;
  const mid = (i: number) => { const a = pts[i % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const m0 = mid(n - 1); p.moveTo(m0[0], m0[1]);
  for (let k = 0; k < n; k++) { const m = mid(k); p.quadraticCurveTo(pts[k][0], pts[k][1], m[0], m[1]); }
  p.closePath();
}
/** a hand-drawn triangle-ish tier (for conifers): perimeter points with jitter, smoothed */
function addTier(p: Path2D, cx: number, top: number, bottom: number, half: number, r: RNG) {
  const pts: [number, number][] = [];
  const P: [number, number][] = [[cx + jit(r, half * 0.06), top], [cx + half, bottom], [cx - half, bottom]];
  for (let e = 0; e < 3; e++) {
    const a = P[e], b = P[(e + 1) % 3], steps = e === 1 ? 5 : 6;
    for (let k = 0; k < steps; k++) {
      const t = k / steps, w = e === 1 ? half * 0.07 : half * 0.09;
      pts.push([a[0] + (b[0] - a[0]) * t + jit(r, w), a[1] + (b[1] - a[1]) * t + jit(r, w) + (e === 1 ? Math.sin(t * Math.PI * 3) * half * 0.05 : 0)]);
    }
  }
  smoothClosed(p, pts);
}

type Box = { x0: number; y0: number; x1: number; y1: number };

/** fill with paint, then dab slightly different paint over it, pool darker paint at the rim, light from top-left */
function paint(g: CanvasRenderingContext2D, path: Path2D, base: HSL, r: RNG, box: Box, size: number, fade: number, opts: { petals?: boolean; dabs?: number } = {}) {
  // a darker copy of the silhouette just below-right: the paint pooled at the edge, without inner outlines
  const o = Math.max(0.6, size * 0.035);
  g.save(); g.translate(o * 0.5, o); g.fillStyle = col(base, -20, 0.55, fade); g.fill(path); g.restore();
  g.fillStyle = col(base, 0, 1, fade); g.fill(path);
  g.save(); g.clip(path);
  const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
  const dr = Math.max(1.4, size * (opts.petals ? 0.07 : 0.1));
  const area = (box.x1 - box.x0) * (box.y1 - box.y0);
  const count = Math.min(260, Math.round((area / (dr * dr)) * (opts.dabs ?? 0.9)));
  for (let i = 0; i < count; i++) {
    const x = box.x0 + r() * (box.x1 - box.x0), y = box.y0 + r() * (box.y1 - box.y0);
    const light = -((y - cy) / size) * 14 - ((x - cx) / size) * 6 + jit(r, 9);
    const dp = new Path2D();
    addLumpy(dp, x, y, dr * (0.6 + r() * 0.7), dr * (0.45 + r() * 0.45), r, 1.4, r() * 3.14);
    if (opts.petals && r() < 0.35) g.fillStyle = col([base[0] + jit(r, 6), base[1] * 0.6, 93], 0, 0.75, fade);
    else g.fillStyle = col(base, light, 0.42 + r() * 0.3, fade, jit(r, 7));
    g.fill(dp);
  }
  // shade: the lower right of the crown sits in its own shadow
  const shade = new Path2D();
  addLumpy(shade, cx + size * 0.35, cy + (box.y1 - box.y0) * 0.38, (box.x1 - box.x0) * 0.55, (box.y1 - box.y0) * 0.42, r, 1.2);
  g.fillStyle = col(base, -16, 0.28, fade); g.fill(shade);
  g.restore();
}

/** a tapered, slightly wobbling trunk or branch from (x,y) in direction ang */
function limb(g: CanvasRenderingContext2D, x: number, y: number, ang: number, len: number, w0: number, w1: number, r: RNG, c: HSL, fade: number, bend = jit(r, 1)) {
  const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx, n = 7;
  const L: [number, number][] = [], R: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, w = (w0 + (w1 - w0) * t) / 2, off = bend * Math.sin(Math.PI * t) * len * 0.07;
    const bx = x + dx * len * t + px * off, by = y + dy * len * t + py * off;
    L.push([bx + px * (w + jit(r, w * 0.12)), by + py * (w + jit(r, w * 0.12))]);
    R.push([bx - px * (w + jit(r, w * 0.12)), by - py * (w + jit(r, w * 0.12))]);
  }
  const p = new Path2D(); p.moveTo(L[0][0], L[0][1]);
  for (let k = 1; k <= n; k++) p.lineTo(L[k][0], L[k][1]);
  for (let k = n; k >= 0; k--) p.lineTo(R[k][0], R[k][1]);
  p.closePath();
  g.fillStyle = col(c, jit(r, 5), 1, fade); g.fill(p);
  g.lineWidth = Math.max(0.5, w0 * 0.12); g.strokeStyle = col(c, -14, 0.35, fade); g.stroke(p);
  return [x + dx * len, y + dy * len] as const;
}

const BARK: HSL = [26, 28, 34];

/** paint one tree into g with its base at (0,0), growing up (negative y). Returns its visual half-width and height. */
function drawPlant(g: CanvasRenderingContext2D, genre: Genre, stage: Stage, h: number, seed: number, fade: number, muted: boolean) {
  const r = mulberry(seed);
  const G = GENRES[genre];
  const base: HSL = muted ? [G.paint[0], G.paint[1] * 0.3, Math.min(80, G.paint[2] + 12)] : G.paint;
  const bark: HSL = muted ? [BARK[0], 10, 50] : [BARK[0] + jit(r, 6), BARK[1], BARK[2] + jit(r, 5)];
  const up = -Math.PI / 2;

  // a soft shadow where it stands
  const sh = new Path2D();
  const shW = stage === 'tree' || stage === 'sapling' ? h * 0.26 : h * 0.45;
  addLumpy(sh, h * 0.04, 0, shW, Math.max(1.2, shW * 0.16), r, 0.8);
  g.fillStyle = `rgba(92, 78, 52, ${0.13 * (1 - fade)})`; g.fill(sh);

  if (stage === 'sprout') {
    const s = h;
    const mound = new Path2D(); addLumpy(mound, 0, -s * 0.02, s * 0.32, s * 0.12, r, 1);
    paint(g, mound, [30, 30, 46], r, { x0: -s * 0.34, y0: -s * 0.15, x1: s * 0.34, y1: s * 0.1 }, s * 0.3, fade);
    const tipX = jit(r, s * 0.08), tipY = -s * 0.62;
    g.beginPath(); g.moveTo(0, -s * 0.08); g.quadraticCurveTo(jit(r, s * 0.12), -s * 0.36, tipX, tipY);
    g.lineWidth = Math.max(1, s * 0.055); g.lineCap = 'round'; g.strokeStyle = col([base[0], base[1] * 0.8, Math.max(26, base[2] - 16)], 0, 1, fade); g.stroke();
    for (const side of [-1, 1]) {
      const lf = new Path2D();
      const ang = side * (0.55 + r() * 0.25);
      addLumpy(lf, tipX + side * s * 0.16, tipY - s * 0.06, s * 0.19, s * 0.085, r, 0.9, ang);
      paint(g, lf, base, r, { x0: tipX + side * s * 0.16 - s * 0.2, y0: tipY - s * 0.2, x1: tipX + side * s * 0.16 + s * 0.2, y1: tipY + s * 0.08 }, s * 0.2, fade, { dabs: 0.6 });
    }
    return { half: s * 0.4, height: s * 0.85 };
  }

  if (stage === 'stump') {
    const s = h;
    limb(g, 0, 0, up, s * 0.28, s * 0.34, s * 0.3, r, bark, fade, 0);
    const top = new Path2D(); addLumpy(top, 0, -s * 0.28, s * 0.155, s * 0.055, r, 0.6);
    g.fillStyle = col([32, 34, 70], 0, 1, fade); g.fill(top);
    g.lineWidth = Math.max(0.6, s * 0.018); g.strokeStyle = col([28, 30, 48], 0, 0.6, fade);
    for (const k of [0.62, 0.32]) { const ring = new Path2D(); addLumpy(ring, 0, -s * 0.28, s * 0.155 * k, s * 0.055 * k, r, 0.7); g.stroke(ring); }
    g.stroke(top);
    const lf = new Path2D(); addLumpy(lf, s * 0.2, -s * 0.12, s * 0.11, s * 0.05, r, 0.9, -0.7);
    paint(g, lf, base, r, { x0: s * 0.06, y0: -s * 0.25, x1: s * 0.34, y1: 0 }, s * 0.12, fade, { dabs: 0.5 });
    return { half: s * 0.32, height: s * 0.4 };
  }

  const sap = stage === 'sapling';
  const tw = sap ? 0.045 : 0.075; // trunk width (of height)
  const sp = G.species;
  const crown = new Path2D();
  let box: Box;
  let half = h * 0.3;

  if (sp === 'round') {
    const top = limb(g, 0, 0, up + jit(r, 0.05), h * 0.56, h * tw, h * tw * 0.45, r, bark, fade);
    if (!sap) { limb(g, top[0], top[1] + h * 0.12, up - 0.7, h * 0.16, h * 0.03, h * 0.012, r, bark, fade); limb(g, top[0], top[1] + h * 0.08, up + 0.65, h * 0.14, h * 0.028, h * 0.01, r, bark, fade); }
    const cy = -h * 0.66, R = h * 0.2;
    addLumpy(crown, top[0], cy, R * 1.25, R * 1.15, r, 1);
    for (let k = 0; k < 4; k++) { const a = (k / 4) * 6.28 + r(); addLumpy(crown, top[0] + Math.cos(a) * R * 0.75, cy + Math.sin(a) * R * 0.6, R * (0.65 + r() * 0.2), R * (0.6 + r() * 0.2), r, 1); }
    half = R * 2; box = { x0: top[0] - R * 2.1, y0: cy - R * 1.9, x1: top[0] + R * 2.1, y1: cy + R * 1.8 };
  } else if (sp === 'conifer') {
    limb(g, 0, 0, up, h * 0.3, h * tw * 0.8, h * tw * 0.5, r, bark, fade, 0);
    const tiers = sap ? 3 : 4;
    for (let k = 0; k < tiers; k++) {
      const t = k / tiers, bottom = -h * (0.16 + t * 0.62), top = -h * (0.42 + t * 0.56), hw = h * (0.25 - t * 0.14);
      addTier(crown, jit(r, h * 0.01), Math.min(top, -h * 0.98 + (tiers - 1 - k) * h * 0.18), bottom, hw, r);
    }
    half = h * 0.26; box = { x0: -h * 0.28, y0: -h, x1: h * 0.28, y1: -h * 0.1 };
  } else if (sp === 'poplar') {
    limb(g, 0, 0, up, h * 0.3, h * tw * 0.8, h * tw * 0.5, r, bark, fade, 0);
    addLumpy(crown, 0, -h * 0.6, h * 0.14, h * 0.39, r, 0.9);
    addLumpy(crown, jit(r, h * 0.03), -h * 0.52, h * 0.12, h * 0.3, r, 1);
    half = h * 0.16; box = { x0: -h * 0.18, y0: -h * 1.02, x1: h * 0.18, y1: -h * 0.18 };
  } else if (sp === 'blossom') {
    const top = limb(g, 0, 0, up + jit(r, 0.08), h * 0.48, h * tw, h * tw * 0.5, r, bark, fade);
    limb(g, top[0], top[1] + h * 0.06, up - 0.8, h * 0.22, h * 0.03, h * 0.01, r, bark, fade);
    limb(g, top[0], top[1] + h * 0.03, up + 0.75, h * 0.2, h * 0.028, h * 0.01, r, bark, fade);
    const cy = -h * 0.66, R = h * 0.19;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.28 + r(); addLumpy(crown, top[0] + Math.cos(a) * R * 1.0, cy + Math.sin(a) * R * 0.7, R * (0.7 + r() * 0.25), R * (0.62 + r() * 0.2), r, 1.1); }
    addLumpy(crown, top[0], cy, R, R * 0.9, r, 1);
    half = R * 2; box = { x0: top[0] - R * 2.1, y0: cy - R * 1.7, x1: top[0] + R * 2.1, y1: cy + R * 1.6 };
  } else if (sp === 'umbrella') {
    const top = limb(g, 0, 0, up + jit(r, 0.06), h * 0.58, h * tw, h * tw * 0.55, r, bark, fade, 1.4);
    const a = limb(g, top[0], top[1], up - 0.6, h * 0.2, h * 0.04, h * 0.015, r, bark, fade);
    const b = limb(g, top[0], top[1], up + 0.55, h * 0.22, h * 0.04, h * 0.015, r, bark, fade);
    const cy = -h * 0.8;
    addLumpy(crown, top[0], cy, h * 0.4, h * 0.12, r, 0.8);
    addLumpy(crown, a[0], cy - h * 0.06, h * 0.2, h * 0.09, r, 1);
    addLumpy(crown, b[0], cy - h * 0.05, h * 0.22, h * 0.1, r, 1);
    half = h * 0.42; box = { x0: top[0] - h * 0.46, y0: cy - h * 0.2, x1: top[0] + h * 0.46, y1: cy + h * 0.16 };
  } else if (sp === 'maple') {
    const top = limb(g, 0, 0, up + jit(r, 0.05), h * 0.5, h * tw, h * tw * 0.5, r, bark, fade);
    const cy = -h * 0.64, R = h * 0.17;
    addLumpy(crown, top[0], cy - R * 0.6, R * 1.05, R * 1.2, r, 1);
    for (let k = 0; k < 5; k++) { const a = Math.PI * (0.05 + 0.9 * (k / 4)); addLumpy(crown, top[0] + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 0.55 - R * 0.1, R * (0.62 + r() * 0.2), R * (0.6 + r() * 0.2), r, 1.1); }
    half = R * 1.9; box = { x0: top[0] - R * 2, y0: cy - R * 2, x1: top[0] + R * 2, y1: cy + R * 1.3 };
  } else {
    // bush-like: low and wide, several stems
    limb(g, 0, 0, up - 0.25, h * 0.3, h * tw * 0.7, h * tw * 0.3, r, bark, fade);
    limb(g, 0, 0, up + 0.3, h * 0.28, h * tw * 0.7, h * tw * 0.3, r, bark, fade);
    const cy = -h * 0.5, R = h * 0.2;
    for (let k = 0; k < 6; k++) { const x = (k / 5 - 0.5) * R * 2.4; addLumpy(crown, x, cy + Math.abs(x) * 0.35 + jit(r, R * 0.15), R * (0.6 + r() * 0.25), R * (0.62 + r() * 0.3), r, 1.1); }
    addLumpy(crown, 0, cy - R * 0.4, R * 0.9, R * 0.8, r, 1);
    half = R * 1.9; box = { x0: -R * 2, y0: cy - R * 1.5, x1: R * 2, y1: cy + R * 1.2 };
  }

  if (sap) {
    // a gardener's stake with a little tie: "still growing"
    g.beginPath(); g.moveTo(h * 0.1, h * 0.01); g.lineTo(h * 0.085 + jit(r, h * 0.01), -h * 0.56);
    g.lineWidth = Math.max(1, h * 0.022); g.lineCap = 'round'; g.strokeStyle = col([36, 32, 66], 0, 1, fade); g.stroke();
    g.beginPath(); g.moveTo(h * 0.01, -h * 0.3); g.quadraticCurveTo(h * 0.05, -h * 0.27, h * 0.09, -h * 0.31);
    g.lineWidth = Math.max(0.8, h * 0.014); g.strokeStyle = col([12, 40, 52], 0, 0.9, fade); g.stroke();
  }
  paint(g, crown, base, r, box, h * 0.3, fade, { petals: sp === 'blossom', dabs: sap ? 0.7 : 0.9 });
  return { half, height: h };
}

/* ------------------------------------------------------------------ layout */

type Tree = {
  i: number; book: Book; stage: Stage; muted: boolean;
  x: number; y: number; h: number; row: number; fade: number;
  sprite: HTMLCanvasElement; ax: number; ay: number; sw: number; shh: number;
  half: number; vh: number; delay: number; ph: number;
};

function stageOf(b: Book) { return STATUS[b.status].stage; }

function buildForest(W: number, dpr: number) {
  const n = BOOKS.length;
  const perRow = Math.max(5, Math.min(10, Math.floor(W / 78)));
  const rows = Math.ceil(n / perRow);
  const Hmax = Math.max(100, Math.min(240, (W / perRow) * 2.25));
  const scale = (r: number) => 0.6 + 0.4 * (rows === 1 ? 1 : r / (rows - 1));
  const gap = Hmax * 0.42;
  const ys: number[] = []; let y = 14 + Hmax * scale(0);
  for (let r = 0; r < rows; r++) { if (r > 0) y += gap * scale(r); ys.push(y); }
  const H = Math.round(y + Hmax * 0.16 + 8);

  // wavy hills, one per row, from the back
  const hillR = mulberry(7);
  const hills = ys.map((by, r) => ({ by, s: scale(r), ph: hillR() * 6.28, ph2: hillR() * 6.28, f: 0.004 + hillR() * 0.004 }));
  const hillY = (r: number, x: number) => { const h = hills[r]; return h.by + (Math.sin(x * h.f + h.ph) * 5 + Math.sin(x * h.f * 2.7 + h.ph2) * 2.5) * h.s; };

  // oldest at the back
  const order = BOOKS.map((b, i) => ({ b, i })).sort((a, z) => a.b.date.localeCompare(z.b.date));
  const rowsOf: { b: Book; i: number; k: number }[][] = Array.from({ length: rows }, () => []);
  order.forEach((o, k) => rowsOf[Math.min(rows - 1, Math.floor((k * rows) / n))].push({ ...o, k }));

  const trees: Tree[] = [];
  rowsOf.forEach((list, r) => {
    const rr = mulberry(100 + r);
    // shuffle within a row so genres mingle like a real wood
    for (let k = list.length - 1; k > 0; k--) { const j = Math.floor(rr() * (k + 1)); [list[k], list[j]] = [list[j], list[k]]; }
    const s = scale(r), fade = (1 - s) * 0.95, slot = W / list.length, offset = r % 2 ? slot * 0.25 : -slot * 0.1;
    list.forEach((o, k) => {
      const x = Math.max(slot * 0.4, Math.min(W - slot * 0.4, (k + 0.5) * slot + offset + jit(rr, slot * 0.18)));
      const st = stageOf(o.b), muted = !!STATUS[o.b.status].muted;
      const p = Math.max(0, Math.min(1, (o.b.pages - 120) / 600));
      const full = Hmax * s * (0.46 + 0.54 * Math.sqrt(p));
      const h = st === 'tree' ? full : st === 'sapling' ? full * 0.5 : Hmax * s * (st === 'sprout' ? 0.2 : 0.24);
      // sprite: paint once at screen resolution
      const sw = Math.ceil(h * 1.05 + 16), shh = Math.ceil(h * 1.08 + 14), ax = sw / 2, ay = shh - Math.ceil(h * 0.06 + 5);
      const cv = document.createElement('canvas'); cv.width = Math.ceil(sw * dpr); cv.height = Math.ceil(shh * dpr);
      const g = cv.getContext('2d') as CanvasRenderingContext2D;
      g.scale(dpr, dpr); g.translate(ax, ay);
      const m = drawPlant(g, o.b.category, st, h, 1000 + o.i * 17, fade, muted);
      trees.push({ i: o.i, book: o.b, stage: st, muted, x, y: hillY(r, x) + 1.5, h, row: r, fade, sprite: cv, ax, ay, sw, shh, half: Math.max(10, m.half), vh: Math.max(16, m.height), delay: (o.k / n) * 3.6, ph: rr() * 6.28 });
    });
  });
  trees.sort((a, z) => a.row - z.row || a.y - z.y);

  // the ground: paper, hills, grain — painted once
  const bg = document.createElement('canvas'); bg.width = Math.ceil(W * dpr); bg.height = Math.ceil(H * dpr);
  const g = bg.getContext('2d') as CanvasRenderingContext2D;
  g.scale(dpr, dpr);
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  const wr = mulberry(31);
  for (let k = 0; k < 14; k++) { // faint watercolour blooms in the sky
    const p = new Path2D(); addLumpy(p, wr() * W, wr() * H * 0.5, 60 + wr() * 160, 30 + wr() * 60, wr, 1.3);
    g.fillStyle = `hsla(${40 + jit(wr, 20)} 40% ${wr() < 0.5 ? 88 : 96}% / 0.35)`; g.fill(p);
  }
  hills.forEach((hl, r) => {
    const s = hl.s, t = rows === 1 ? 1 : r / (rows - 1);
    const p = new Path2D(); p.moveTo(-4, hillY(r, -4));
    for (let x = 0; x <= W + 8; x += 10) p.lineTo(x, hillY(r, x) + jit(wr, 0.5));
    p.lineTo(W + 8, H + 4); p.lineTo(-4, H + 4); p.closePath();
    const c: HSL = [62 + t * 22, 18 + t * 10, 88 - t * 9];
    g.fillStyle = col(c); g.fill(p);
    g.save(); g.clip(p); // dry-brush texture in the grass
    for (let k = 0; k < W / 9; k++) {
      const x = wr() * W, yy = hillY(r, x) + 3 + wr() * gap * s * 0.9;
      const d = new Path2D(); addLumpy(d, x, yy, 3 + wr() * 9 * s, 1 + wr() * 2.2 * s, wr, 1.4, jit(wr, 0.2));
      g.fillStyle = col(c, jit(wr, 6) - 3, 0.35); g.fill(d);
    }
    g.restore();
    g.lineWidth = 1.1; g.strokeStyle = col(c, -22, 0.35); g.beginPath();
    for (let x = -4; x <= W + 8; x += 10) { const yy = hillY(r, x) + jit(wr, 0.6); if (x === -4) g.moveTo(x, yy); else g.lineTo(x, yy); }
    g.stroke();
  });
  // paper grain over everything
  const img = g.getImageData(0, 0, bg.width, bg.height), d = img.data;
  const gr = mulberry(5);
  for (let k = 0; k < d.length; k += 4) { const v = (gr() - 0.5) * 12; d[k] += v; d[k + 1] += v; d[k + 2] += v * 0.85; }
  g.putImageData(img, 0, 0);

  return { trees, H, bg };
}

/* ------------------------------------------------------------------ small key pictures */

function MiniPlant({ genre, stage, h = 40, label }: { genre: Genre; stage: Stage; h?: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const W = Math.round(h * 0.95), H = Math.round(h * 1.05);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d') as CanvasRenderingContext2D;
    g.scale(dpr, dpr); g.translate(W / 2, H - 3);
    const size = stage === 'tree' ? h * 0.92 : stage === 'sapling' ? h * 0.62 : stage === 'sprout' ? h * 0.95 : h * 1.25;
    drawPlant(g, genre, stage, size, genre.length * 31 + stage.length * 7, 0, false);
  }, [genre, stage, h, W, H]);
  return <canvas ref={ref} role="img" aria-label={label} style={{ width: W, height: H }} className="block shrink-0" />;
}

/* ------------------------------------------------------------------ component */

const BLOB_RADIUS = '46% 54% 42% 58% / 55% 44% 56% 45%';

export default function BooksForest() {
  const { getHeadingFontClass } = useHeadingFont();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const forest = useRef<ReturnType<typeof buildForest> | null>(null);
  const hoverRef = useRef(-1);
  const drawRef = useRef<() => void>(() => {});
  const [hover, setHover] = useState<{ t: Tree; left: number; top: number; below: boolean } | null>(null);
  const [width, setWidth] = useState(0);

  const counts = useMemo(() => {
    const c = { read: 0, reading: 0, want: 0 };
    BOOKS.forEach((b) => { if (b.status === 'Read') c.read++; else if (b.status === 'Reading' || b.status === 'Paused') c.reading++; else if (b.status === 'To Read') c.want++; });
    return c;
  }, []);

  // build on resize, draw every frame while visible
  useEffect(() => {
    const wrap = wrapRef.current, cv = canvasRef.current;
    if (!wrap || !cv) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, visible = false, start = -1, lastW = 0, timer = 0;
    const ctx = cv.getContext('2d') as CanvasRenderingContext2D;

    const draw = (now = performance.now()) => {
      const F = forest.current; if (!F) return;
      const dpr = F.bg.width / Math.max(1, cv.clientWidth);
      if (start < 0 && visible) start = now;
      const t = reduce.matches ? 1e9 : start < 0 ? 0 : (now - start) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.drawImage(F.bg, 0, 0);
      const hv = hoverRef.current;
      for (const tr of F.trees) {
        const p = Math.max(0, Math.min(1, (t - tr.delay) / 1.9));
        if (p <= 0) continue;
        const e = 1 - (1 - p) ** 3; // ease out
        const sy = e, sx = 0.55 + 0.45 * e;
        const since = Math.max(0, t - tr.delay - 1.2);
        const k = reduce.matches ? 0 : Math.sin(t * 0.45 + tr.ph) * 0.016 * Math.min(1, since / 3) * (tr.stage === 'tree' || tr.stage === 'sapling' ? 1 : 0.4);
        ctx.globalAlpha = hv >= 0 && hv !== tr.i ? 0.42 : Math.min(1, p * 2.5);
        ctx.setTransform(dpr * sx, 0, dpr * sx * k, dpr * sy, dpr * tr.x, dpr * tr.y);
        ctx.drawImage(tr.sprite, -tr.ax, -tr.ay, tr.sw, tr.shh);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    };
    drawRef.current = () => draw();

    const loop = (now: number) => {
      draw(now);
      const F = forest.current;
      const growing = F && start >= 0 && (now - start) / 1000 < (F.trees.reduce((m, tr) => Math.max(m, tr.delay), 0) + 2);
      if (visible && !document.hidden && (!reduce.matches || growing)) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };

    const rebuild = () => {
      const W = Math.round(wrap.clientWidth);
      if (!W || W === lastW) return;
      lastW = W;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const F = buildForest(W, dpr);
      forest.current = F;
      cv.width = F.bg.width; cv.height = F.bg.height;
      cv.style.height = `${F.H}px`;
      setWidth(W); setHover(null); hoverRef.current = -1;
      draw(); kick();
    };
    rebuild();
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(rebuild, 120); });
    ro.observe(wrap);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }, { threshold: 0.15 });
    io.observe(cv);
    const onVis = () => kick();
    document.addEventListener('visibilitychange', onVis);
    reduce.addEventListener('change', onVis);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); reduce.removeEventListener('change', onVis); };
  }, []);

  const pick = useCallback((clientX: number, clientY: number, touch: boolean) => {
    const F = forest.current, cv = canvasRef.current; if (!F || !cv) return;
    const b = cv.getBoundingClientRect(), x = clientX - b.left, y = clientY - b.top;
    let best: Tree | null = null, bestD = Infinity;
    for (let k = F.trees.length - 1; k >= 0; k--) { // front-most first
      const tr = F.trees[k], pad = touch ? 8 : 2;
      const inX = Math.abs(x - tr.x) <= Math.max(tr.half, 10) + pad, inY = y <= tr.y + 4 + pad && y >= tr.y - tr.vh - pad;
      if (inX && inY) { best = tr; break; }
      const dd = Math.hypot(x - tr.x, y - (tr.y - tr.vh / 2));
      if (dd < bestD && dd < (touch ? 30 : 16)) { bestD = dd; best = tr; }
    }
    const next = best ? best.i : -1;
    if (next !== hoverRef.current) {
      hoverRef.current = next;
      drawRef.current();
      if (best) {
        const top = best.y - best.vh;
        setHover({ t: best, left: best.x, top: top > 150 ? top - 8 : best.y + 10, below: top <= 150 });
      } else setHover(null);
    }
  }, []);
  const leave = useCallback(() => { hoverRef.current = -1; setHover(null); drawRef.current(); }, []);

  const card = hover && (() => {
    const b = hover.t.book, G = GENRES[b.category], S = STATUS[b.status];
    const cw = Math.min(260, width - 16);
    const left = Math.max(8, Math.min(width - cw - 8, hover.left - cw / 2));
    return (
      <div
        role="status"
        className="pointer-events-none absolute z-10 rounded-[14px] border border-[#e3d9c6] bg-[#fffaf0]/95 px-4 py-3 shadow-[0_6px_24px_rgba(80,60,30,0.14)]"
        style={{ left, top: hover.top, width: cw, transform: hover.below ? 'none' : 'translateY(-100%)' }}
      >
        <p className="text-[16px] font-medium leading-[1.45] text-ink">{b.title}</p>
        <p className="mt-0.5 text-[14px] text-ink-secondary">{b.author}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-block h-3 w-3" style={{ background: col(G.paint), borderRadius: BLOB_RADIUS }} />
            {G.jp}
          </span>
          <span>{b.pages}ページ</span>
          <span>{S.jp}<span className="text-ink-tertiary"> · {S.en}</span></span>
        </div>
      </div>
    );
  })();

  return (
    <section className="grid gap-6" aria-labelledby="books-forest-title">
      <header className="grid gap-3">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 id="books-forest-title" className={`text-title-lg ${getHeadingFontClass()}`}>読書は森</h1>
          <span className="text-[18px] text-ink-secondary">Reading is a forest</span>
          {BOOKS_ARE_SAMPLE && (
            <span className="rounded-pill border border-[#d9a441] bg-[#fff6df] px-2.5 py-0.5 text-[14px] text-[#7a5413]">サンプルデータ · Sample data</span>
          )}
        </div>
        <p className="max-w-[860px] text-[16px] leading-[1.8] text-ink">
          1冊が1本の木。色と樹形はジャンル、高さはページ数、育ち方は状態（芽＝読みたい、支柱の若木＝読書中、木＝読了）。手前ほど最近の本。
          <br />
          <span className="text-[14px] text-ink-secondary">One book, one tree. Colour and shape show the genre, height the page count, growth the status (sprout = want to read, staked sapling = reading, tree = read). The nearer, the more recent.</span>
        </p>
      </header>

      <div ref={wrapRef} className="relative w-full" onPointerLeave={(e) => { if (e.pointerType === 'mouse') leave(); }}>
        <canvas
          ref={canvasRef}
          aria-hidden
          className="block w-full touch-manipulation select-none rounded-media [-webkit-tap-highlight-color:transparent]"
          style={{ background: PAPER, height: 400 }}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') pick(e.clientX, e.clientY, false); }}
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') pick(e.clientX, e.clientY, true); }}
        />
        {card}
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="ジャンル / Genres">
          {GENRE_ORDER.map((k) => (
            <li key={k} className="flex items-end gap-1.5">
              <MiniPlant genre={k} stage="tree" h={40} label={GENRES[k].en} />
              <span className="pb-1 text-[14px] leading-tight text-ink">{GENRES[k].jp}<br /><span className="text-ink-tertiary">{GENRES[k].en}</span></span>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="育ち方 / Growth">
          {(['sprout', 'sapling', 'tree', 'stump'] as Stage[]).map((s) => {
            const st = (Object.keys(STATUS) as BookStatus[]).find((k) => STATUS[k].stage === s && !STATUS[k].muted)!;
            return (
              <li key={s} className="flex items-end gap-1.5">
                <MiniPlant genre="design" stage={s} h={40} label={STATUS[st].en} />
                <span className="pb-1 text-[14px] leading-tight text-ink">{STATUS[st].jp}<br /><span className="text-ink-tertiary">{STATUS[st].en}</span></span>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="text-[14px] text-ink-secondary">
        {BOOKS.length}冊 · 読了 {counts.read} · 読書中 {counts.reading} · 読みたい {counts.want}　<span className="text-ink-tertiary"><ByPointer mouse="木にカーソルを当てると本の名前が出ます" touch="木をタップすると本の名前が出ます" /></span>
      </p>

      <ul className="sr-only">
        {BOOKS.map((b) => (
          <li key={b.title}>{b.title} — {b.author}. {GENRES[b.category].en}, {b.pages} pages, {STATUS[b.status].en}, {b.date}.</li>
        ))}
      </ul>
    </section>
  );
}
