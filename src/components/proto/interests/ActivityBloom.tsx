'use client';
import { ByPointer } from './BooksPlots';

/**
 * PROTOTYPE — "動いた日々 / A year of moving".
 * Apple Watch activity rings for a whole year, painted by hand (after the radial "Bloom Calendar").
 *  - A year runs clockwise from the top. One day = one brush stroke on each of three bands
 *    (outside → inside: Move / Exercise / Stand, the ring colours softened to paint).
 *  - Stroke length = the day's value ÷ its goal. The thin pencil circle in each band is the goal (100 %);
 *    a stroke that crosses it beat the goal (capped at 150 %).
 *  - A day that closed all three rings gets a small flower (three petals, one per ring) on the outer edge.
 *  - Under it, a small garden: one plant per month, one blossom per closed day.
 * Everything is drawn on canvas with seeded randomness, so the "hand" is the same on every visit.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { isVectorMode, VecCanvas } from './vectorCanvas';
import { activity, type ActivitySummary } from './data/activity';
import { useBodyFont, useHeadingFont } from '@/src/hooks/useFonts';

/* ------------------------------------------------------------------ paint & paper */

const PAPER = '#f4efe5';
const PENCIL = '58 50 42';
// [hue, sat, light] — softened ring colours, as paint
const RING = {
  move: [354, 52, 60],
  exercise: [78, 36, 50],
  stand: [200, 40, 56],
} as const;
type RingKey = keyof typeof RING;
const ORDER: RingKey[] = ['stand', 'exercise', 'move']; // inside → outside

const LABEL = {
  jp: { move: 'ムーブ', exercise: 'エクササイズ', stand: 'スタンド', kcal: 'kcal', min: '分', hr: '時間' },
  en: { move: 'Move', exercise: 'Exercise', stand: 'Stand', kcal: 'kcal', min: 'min', hr: 'hr' },
};

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pct = (d: ActivitySummary, k: RingKey) =>
  k === 'move' ? d.activeEnergyBurned / Math.max(1, d.activeEnergyBurnedGoal)
    : k === 'exercise' ? d.appleExerciseTime / Math.max(1, d.appleExerciseTimeGoal)
      : d.appleStandHours / Math.max(1, d.appleStandHoursGoal);
const closedAll = (d: ActivitySummary) => pct(d, 'move') >= 1 && pct(d, 'exercise') >= 1 && pct(d, 'stand') >= 1;

/** a wavering pencil circle (or arc), never quite closing on itself */
function pencilCircle(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, R: () => number, alpha = 0.42, width = 0.8) {
  const ph = [R() * 6.28, R() * 6.28, R() * 6.28];
  const wob = Math.max(0.6, r * 0.006);
  const start = R() * Math.PI * 2, span = Math.PI * 2 * (1.015 + R() * 0.03);
  const n = Math.max(60, Math.round(r * 0.8));
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = start + t * span;
    const rr = r + wob * (Math.sin(a * 2 + ph[0]) * 0.9 + Math.sin(a * 5 + ph[1]) * 0.5 + Math.sin(a * 11 + ph[2]) * 0.25) + (t - 0.5) * wob * 1.2;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.strokeStyle = `rgb(${PENCIL} / ${alpha})`;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.stroke();
}

/** a pencil line from (x0,y0) to (x1,y1) with a slight tremble */
function pencilLine(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, R: () => number, alpha = 0.3, width = 0.7) {
  const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  const n = Math.max(6, Math.round(L / 8)), ph = R() * 6.28, amp = Math.min(1.2, L * 0.01);
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = i / n, o = Math.sin(t * 5 + ph) * amp * Math.sin(t * Math.PI);
    const x = x0 + (x1 - x0) * t + nx * o, y = y0 + (y1 - y0) * t + ny * o;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.strokeStyle = `rgb(${PENCIL} / ${alpha})`;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.stroke();
}

/** one brush stroke along direction a (radians), from radius r0 to r0+len, about w wide */
function brush(g: CanvasRenderingContext2D, cx: number, cy: number, a: number, r0: number, len: number, w: number, hsl: readonly number[], alpha: number, R: () => number) {
  const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, ty = ca;
  const n = 7, bend = (R() - 0.5) * w * 1.1, swell = 0.85 + R() * 0.4;
  const L: [number, number][] = [], Rt: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const r = r0 + len * t;
    // loaded brush: full at the start, a little swelling, then lifting off at the tip
    const body = t < 0.12 ? 0.75 + t * 2 : t > 0.7 ? 1 - ((t - 0.7) / 0.3) * 0.5 : 1;
    const hw = (w / 2) * body * swell * (0.85 + R() * 0.3);
    const off = bend * t * t;
    const x = cx + ca * r + tx * off, y = cy + sa * r + ty * off;
    L.push([x + tx * hw, y + ty * hw]);
    Rt.push([x - tx * hw, y - ty * hw]);
  }
  const hh = hsl[0] + (R() - 0.5) * 12, ss = hsl[1] + (R() - 0.5) * 14, ll = hsl[2] + (R() - 0.5) * 12;
  g.beginPath();
  g.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) g.lineTo(L[i][0], L[i][1]);
  for (let i = Rt.length - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
  g.closePath();
  g.fillStyle = `hsl(${hh} ${ss}% ${ll}% / ${alpha})`;
  g.fill();
  // a bristle streak (darker) running most of the way, for the dry-brush look
  if (len > w * 1.6) {
    const t1 = 0.55 + R() * 0.4, o = (R() - 0.5) * w * 0.5;
    g.beginPath();
    g.moveTo(cx + ca * (r0 + len * 0.06) + tx * o, cy + sa * (r0 + len * 0.06) + ty * o);
    g.lineTo(cx + ca * (r0 + len * t1) + tx * (o + bend * t1 * t1), cy + sa * (r0 + len * t1) + ty * (o + bend * t1 * t1));
    g.strokeStyle = `hsl(${hh} ${ss + 6}% ${ll - 16}% / ${alpha * 0.32})`;
    g.lineWidth = Math.max(0.4, w * 0.18);
    g.lineCap = 'round';
    g.stroke();
  }
}

/** a lumpy, hand-painted blob (petal / leaf) centred at x,y, rx×ry, rotated rot */
function blob(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot: number, fill: string, R: () => number) {
  const n = 12, ph = [R() * 6.28, R() * 6.28];
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const m = 1 + 0.12 * Math.sin(2 * a + ph[0]) + 0.07 * Math.sin(3 * a + ph[1]);
    const px = Math.cos(a) * rx * m, py = Math.sin(a) * ry * m;
    pts.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]);
  }
  const mid = (i: number) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  g.beginPath();
  const m0 = mid(n - 1);
  g.moveTo(m0[0], m0[1]);
  for (let k = 0; k < n; k++) { const m = mid(k); g.quadraticCurveTo(pts[k][0], pts[k][1], m[0], m[1]); }
  g.fillStyle = fill;
  g.fill();
}

const paint = (hsl: readonly number[], R: () => number, a = 0.88, dl = 0) =>
  `hsl(${hsl[0] + (R() - 0.5) * 14} ${hsl[1] + (R() - 0.5) * 10}% ${hsl[2] + 8 + dl + (R() - 0.5) * 10}% / ${a})`;

/** a small flower: three petals, one per ring colour, and an ochre centre */
function flower(g: CanvasRenderingContext2D, x: number, y: number, s: number, R: () => number) {
  const rot = R() * Math.PI * 2, keys: RingKey[] = ['move', 'exercise', 'stand'];
  for (let p = 0; p < 3; p++) {
    const a = rot + (p / 3) * Math.PI * 2 + (R() - 0.5) * 0.35;
    blob(g, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.55, s * 0.36, a, paint(RING[keys[p]], R, 0.9, 4), R);
  }
  blob(g, x, y, s * 0.24, s * 0.22, R() * 3, `hsl(${38 + (R() - 0.5) * 10} 62% ${46 + (R() - 0.5) * 8}% / 0.95)`, R);
}

/* ------------------------------------------------------------------ geometry */

type Geo = { S: number; cx: number; cy: number; hole: number; bw: number; base: number[]; rFlower: number; fs: number; rLabel: number; rOuter: number };
function geometry(S: number): Geo {
  const cx = S / 2, cy = S / 2;
  const small = S < 500;
  const labelPad = small ? 20 : Math.max(24, S * 0.06);
  const rOuter = S / 2 - labelPad;
  const fs = Math.max(4.2, S * 0.0085);           // flower radius
  const rFlower = rOuter - fs * 2.2;
  const hole = small ? Math.max(58, S * 0.165) : S * 0.19;
  const inner = hole + Math.max(4, S * 0.008), outer = rFlower - fs * 2.6;
  const slot = 1.62;                               // band = 1.5 × goal length + a small gap
  const bw = (outer - inner) / (3 * slot);
  const base = ORDER.map((_, k) => inner + k * slot * bw);
  return { S, cx, cy, hole, bw, base, rFlower, fs, rLabel: S / 2 - labelPad * 0.48, rOuter };
}

const dayAngle = (i: number, N: number) => -Math.PI / 2 + ((i + 0.5) / N) * Math.PI * 2;

/* ------------------------------------------------------------------ drawing the year */

function drawGuides(g: CanvasRenderingContext2D, G: Geo, days: ActivitySummary[], locale: string) {
  const R = rng(7);
  const N = days.length;
  // month spokes (at the first day of each month) and labels (mid-month)
  const firsts: number[] = [];
  days.forEach((d, i) => { if (i === 0 || d.dateComponents.slice(5, 7) !== days[i - 1].dateComponents.slice(5, 7)) firsts.push(i); });
  firsts.forEach((i0, m) => {
    const a = -Math.PI / 2 + (i0 / N) * Math.PI * 2;
    pencilLine(g, G.cx + Math.cos(a) * (G.hole + 2), G.cy + Math.sin(a) * (G.hole + 2), G.cx + Math.cos(a) * (G.rOuter + 4), G.cy + Math.sin(a) * (G.rOuter + 4), R, 0.2, 0.6);
    const i1 = firsts[m + 1] ?? N;
    const am = -Math.PI / 2 + (((i0 + i1) / 2) / N) * Math.PI * 2;
    const mo = parseInt(days[i0].dateComponents.slice(5, 7), 10);
    const label = locale === 'jp' ? `${mo}月` : ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'][mo - 1];
    g.save();
    g.translate(G.cx + Math.cos(am) * G.rLabel, G.cy + Math.sin(am) * G.rLabel);
    g.rotate((R() - 0.5) * 0.12);
    g.font = `italic ${Math.max(11, Math.round(G.S * 0.019))}px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = `rgb(${PENCIL} / 0.78)`;
    g.fillText(label, 0, 0);
    g.restore();
  });
  // the hole (the goal circles are drawn over the paint, on the top layer)
  pencilCircle(g, G.cx, G.cy, G.hole, R, 0.22, 0.7);
  pencilCircle(g, G.cx, G.cy, G.rOuter + 4, R, 0.16, 0.6);
}

/** paint days [from, to) — strokes keep their own seed, so painting in pieces gives the same picture */
function paintDays(g: CanvasRenderingContext2D, G: Geo, days: ActivitySummary[], from: number, to: number) {
  const N = days.length;
  g.globalCompositeOperation = 'multiply';
  for (let i = from; i < to; i++) {
    const d = days[i], a = dayAngle(i, N);
    ORDER.forEach((k, b) => {
      const R = rng(1000 + i * 7 + b);
      const p = pct(d, k);
      if (!(p > 0)) return;
      const r0 = G.base[b] + (R() - 0.5) * G.bw * 0.08;
      const len = Math.max(G.bw * 0.05, Math.min(1.5, p) * G.bw);
      const arc = (2 * Math.PI * (r0 + len * 0.5)) / N;
      const w = Math.max(1.6, arc * 1.5);
      const alpha = 0.36 + 0.36 * Math.min(1, p);
      // a thin wash under the stroke first (watercolour bleeding into the paper), then the stroke
      brush(g, G.cx, G.cy, a + (R() - 0.5) * (1.5 / N), r0 - G.bw * 0.03, len * (0.9 + R() * 0.2), w * 2.6, RING[k], 0.12, R);
      brush(g, G.cx, G.cy, a + (R() - 0.5) * (0.6 / N), r0, len, w, RING[k], alpha, R);
    });
  }
  g.globalCompositeOperation = 'source-over';
  // flowers for the days that closed all three
  let run = 0;
  for (let i = 0; i < to; i++) {
    const c = closedAll(days[i]);
    run = c ? run + 1 : 0;
    if (!c || i < from) continue;
    const R = rng(5000 + i);
    const a = dayAngle(i, N);
    const off = [0, 1, -1][(run - 1) % 3] * G.fs * 1.25;
    const r = G.rFlower + off + (R() - 0.5) * G.fs * 0.4;
    flower(g, G.cx + Math.cos(a) * r, G.cy + Math.sin(a) * r, G.fs * (0.9 + R() * 0.25), R);
  }
}

/* ------------------------------------------------------------------ the garden (one plant per month) */

function drawGarden(g: CanvasRenderingContext2D, W: number, H: number, months: { label: string; n: number }[], cols: number, labelFont: string) {
  const R = rng(42);
  const rows = Math.ceil(months.length / cols), cw = W / cols, ch = H / rows;
  const maxN = Math.max(1, ...months.map((m) => m.n));
  for (let row = 0; row < rows; row++) {
    const ground = row * ch + ch - 34;
    pencilLine(g, 6, ground + 1, W - 6, ground - 1, R, 0.35, 0.8);
    for (let c = 0; c < cols; c++) {
      const mi = row * cols + c;
      const m = months[mi];
      if (!m) continue;
      const x = c * cw + cw / 2;
      const s = Math.max(3.6, Math.min(cw * 0.075, 6));
      const crown = s * 1.25 * Math.sqrt(maxN) * 0.85 + s;
      const top = ground - (ch - 40 - crown) * (0.3 + 0.7 * (m.n / maxN));
      const sway = (R() - 0.5) * cw * 0.2;
      // stem
      g.beginPath();
      g.moveTo(x, ground);
      g.quadraticCurveTo(x + sway * 1.4, (ground + top) / 2, x + sway, top);
      g.strokeStyle = `hsl(95 22% 34% / 0.8)`;
      g.lineWidth = 1.1;
      g.lineCap = 'round';
      g.stroke();
      const at = (t: number) => {   // point on the stem at t (0 = ground, 1 = top)
        const u = 1 - t;
        return [u * u * x + 2 * u * t * (x + sway * 1.4) + t * t * (x + sway), u * u * ground + 2 * u * t * ((ground + top) / 2) + t * t * top];
      };
      // two leaves near the ground
      for (let l = 0; l < 2; l++) {
        const [lx, ly] = at(0.12 + l * 0.14), side = l % 2 ? 1 : -1;
        blob(g, lx + side * s * 1.4, ly - s * 0.3, s * 1.6, s * 0.55, side * -0.5, `hsl(${90 + (R() - 0.5) * 16} 26% ${48 + (R() - 0.5) * 8}% / 0.75)`, R);
      }
      // blossoms: one per closed day, a loose bouquet on fine stalks from the top of the stem
      const tipX = x + sway, tipY = top;
      const spots: [number, number][] = [];
      for (let b = 0; b < m.n; b++) {
        const rr = s * 1.25 * Math.sqrt(b + 0.3), aa = b * 2.39996 + R() * 0.4;
        spots.push([tipX + Math.cos(aa) * rr * 1.05, tipY - s * 0.6 - Math.abs(Math.sin(aa)) * rr * 0.55 - (Math.sin(aa) < 0 ? rr * 0.25 : 0)]);
      }
      spots.forEach(([fx, fy]) => pencilLine(g, tipX, tipY + s * 1.2, fx, fy, R, 0.35, 0.6));
      spots.sort((p, q) => p[1] - q[1]).forEach(([fx, fy]) => flower(g, fx, fy, s * (0.9 + R() * 0.25), R));
      // label: month and count
      g.font = labelFont;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillStyle = `rgb(${PENCIL} / 0.85)`;
      g.fillText(m.label, x, ground + 16);
      g.fillStyle = `rgb(${PENCIL} / 0.6)`;
      g.fillText(String(m.n), x, ground + 30);
    }
  }
}

/* ------------------------------------------------------------------ component */

function makeGrain() {
  // a tiny paper-fibre noise tile, made in the browser (left out of the vectors for Figma)
  if (isVectorMode()) return '';
  const cv = document.createElement('canvas');
  cv.width = cv.height = 160;
  const x = cv.getContext('2d');
  if (!x) return '';
  const img = x.createImageData(160, 160), d = img.data, R = rng(3);
  for (let i = 0; i < d.length; i += 4) {
    const n = 128 + (R() - 0.5) * 70;
    d[i] = n; d[i + 1] = n * 0.97; d[i + 2] = n * 0.92; d[i + 3] = 30;
  }
  x.putImageData(img, 0, 0);
  for (let f = 0; f < 40; f++) {       // a few fibres
    x.strokeStyle = `rgba(90,70,50,${0.05 + R() * 0.06})`;
    x.lineWidth = 0.5;
    x.beginPath();
    const px = R() * 160, py = R() * 160, a = R() * 6.28, l = 4 + R() * 12;
    x.moveTo(px, py);
    x.quadraticCurveTo(px + Math.cos(a + 0.6) * l * 0.5, py + Math.sin(a + 0.6) * l * 0.5, px + Math.cos(a) * l, py + Math.sin(a) * l);
    x.stroke();
  }
  return cv.toDataURL();
}

export default function ActivityBloom() {
  const locale = useLocale() === 'jp' ? 'jp' : 'en';
  const T = LABEL[locale];
  const { getBodyFontClass } = useBodyFont();
  const { getHeadingFontClass } = useHeadingFont();
  const days = activity.days;
  const N = days.length;

  const wrapRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const markRef = useRef<HTMLCanvasElement>(null);
  const gardenRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(0);
  const [gardenW, setGardenW] = useState(0);
  const gardenBoxRef = useRef<HTMLElement>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [grain, setGrain] = useState('');
  useEffect(() => setGrain(makeGrain()), []);
  const painted = useRef(0);          // days painted so far (drawing-in)
  const started = useRef(false);

  const closedCount = useMemo(() => days.filter(closedAll).length, [days]);
  const months = useMemo(() => {
    const out: { key: string; label: string; n: number }[] = [];
    days.forEach((d) => {
      const key = d.dateComponents.slice(0, 7), mo = parseInt(d.dateComponents.slice(5, 7), 10);
      if (!out.length || out[out.length - 1].key !== key) out.push({ key, label: locale === 'jp' ? `${mo}月` : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo - 1], n: 0 });
      if (closedAll(d)) out[out.length - 1].n++;
    });
    return out;
  }, [days, locale]);
  const yearLabel = useMemo(() => {
    const a = days[0]?.dateComponents.slice(0, 4), b = days[N - 1]?.dateComponents.slice(0, 4);
    return a === b ? a : `${a}–${b}`;
  }, [days, N]);

  // size: the circle fills the column, up to 820px
  useEffect(() => {
    const el = wrapRef.current, ge = gardenBoxRef.current;
    if (!el || !ge) return;
    const ro = new ResizeObserver(() => {
      setSize(Math.round(Math.min(el.clientWidth, 820)));
      setGardenW(Math.round(Math.min(ge.clientWidth, 900)));
    });
    ro.observe(el);
    ro.observe(ge);
    return () => ro.disconnect();
  }, []);

  const G = useMemo(() => (size ? geometry(size) : null), [size]);

  // vectors for Figma (?vector=1): each canvas is recorded as SVG and shown in its place
  const [svgs, setSvgs] = useState<Record<string, string>>({});
  const vecs = useRef<Record<string, VecCanvas>>({});
  const pub = (key: string) => { const v = vecs.current[key]; if (v) { const out = v.ctx.svg(); setSvgs((o) => ({ ...o, [key]: out })); } };
  const setup = (cv: HTMLCanvasElement, w: number, h: number, key = '') => {
    if (isVectorMode()) {
      cv.style.width = `${w}px`; cv.style.height = `${h}px`;
      const v = new VecCanvas(w, h); vecs.current[key] = v; return v.getContext();
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = `${w}px`;
    cv.style.height = `${h}px`;
    const g = cv.getContext('2d') as CanvasRenderingContext2D;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return g;
  };

  // the year: guides first, then the brush goes round once (about 7 s), or all at once with reduced motion
  useEffect(() => {
    const cv = baseRef.current;
    if (!cv || !G) return;
    const g = setup(cv, G.S, G.S, 'base');
    drawGuides(g, G, days, locale);
    if (isVectorMode()) { paintDays(g, G, days, 0, N); pub('base'); return; }
    const done = painted.current;
    if (done > 0) paintDays(g, G, days, 0, done);
    if (done >= N) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { paintDays(g, G, days, done, N); painted.current = N; return; }
    let raf = 0, t0 = 0;
    const DUR = 7000;
    const tick = (t: number) => {
      if (!t0) t0 = t - (painted.current / N) * DUR;
      const p = Math.min(1, (t - t0) / DUR);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const upto = Math.round(eased * N);
      if (upto > painted.current) { paintDays(g, G, days, painted.current, upto); painted.current = upto; }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting) && !started.current) { started.current = true; raf = requestAnimationFrame(tick); }
    }, { threshold: 0.25 });
    if (started.current) raf = requestAnimationFrame(tick); else io.observe(cv);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [G, days, N, locale]);

  // the selected day: a pencil line through the three bands and a small circle at the flower ring
  useEffect(() => {
    const cv = markRef.current;
    if (!cv || !G) return;
    const g = setup(cv, G.S, G.S, 'mark');
    // the goal (100 %) of each band: a pencil circle drawn over the paint
    const RG = rng(11);
    ORDER.forEach((_, k) => pencilCircle(g, G.cx, G.cy, G.base[k] + G.bw, RG, 0.62, G.S < 500 ? 0.8 : 1));
    if (sel == null) { pub('mark'); return; }
    const a = dayAngle(sel, N), R = rng(sel);
    const r0 = G.hole + 2, r1 = G.rOuter + 6;
    pencilLine(g, G.cx + Math.cos(a) * r0, G.cy + Math.sin(a) * r0, G.cx + Math.cos(a) * r1, G.cy + Math.sin(a) * r1, R, 0.85, 1.2);
    g.beginPath();
    g.arc(G.cx + Math.cos(a) * (r1 + 5), G.cy + Math.sin(a) * (r1 + 5), 3, 0, Math.PI * 2);
    g.fillStyle = `rgb(${PENCIL} / 0.85)`;
    g.fill();
    pub('mark');
  }, [sel, G, N]);

  // the garden
  useEffect(() => {
    const cv = gardenRef.current;
    if (!cv || !gardenW) return;
    const cols = gardenW < 560 ? 6 : 12;
    const rowH = cols === 6 ? Math.min(190, gardenW / cols * 2.6) : Math.min(210, gardenW / cols * 2.2);
    const H = Math.ceil(months.length / cols) * rowH;
    const g = setup(cv, gardenW, H, 'garden');
    const fs = gardenW < 560 ? 12 : 13;
    drawGarden(g, gardenW, H, months, cols, `${fs}px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`);
    pub('garden');
  }, [gardenW, months]);

  const pick = useCallback((clientX: number, clientY: number, clearOutside: boolean) => {
    const cv = baseRef.current;
    if (!cv || !G) return;
    const b = cv.getBoundingClientRect();
    const dx = clientX - b.left - G.cx, dy = clientY - b.top - G.cy, r = Math.hypot(dx, dy);
    if (r < G.hole || r > G.rOuter + 10) { if (clearOutside) setSel(null); return; }
    let a = Math.atan2(dy, dx) + Math.PI / 2;
    if (a < 0) a += Math.PI * 2;
    setSel(Math.min(N - 1, Math.floor((a / (Math.PI * 2)) * N)));
  }, [G, N]);

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (step) { e.preventDefault(); setSel((s) => (s == null ? (step > 0 ? 0 : N - 1) : (s + step + N) % N)); }
    else if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); setSel((s) => ((s ?? 0) + (e.key === 'PageDown' ? 7 : -7) + N) % N); }
    else if (e.key === 'Escape') setSel(null);
  };

  const d = sel != null ? days[sel] : null;
  const fmtDate = (iso: string) => {
    const [y, m, dd] = iso.split('-').map(Number);
    const wd = new Date(Date.UTC(y, m - 1, dd)).getUTCDay();
    return locale === 'jp'
      ? `${y}年${m}月${dd}日（${'日月火水木金土'[wd]}）`
      : new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  };
  const rows = d
    ? ([
      ['move', d.activeEnergyBurned, d.activeEnergyBurnedGoal, T.kcal],
      ['exercise', d.appleExerciseTime, d.appleExerciseTimeGoal, T.min],
      ['stand', d.appleStandHours, d.appleStandHoursGoal, T.hr],
    ] as [RingKey, number, number, string][])
    : [];

  return (
    <div
      className={`relative mx-auto max-w-[1120px] overflow-hidden rounded-media px-4 pb-12 pt-10 md:px-10 md:pt-14 ${getBodyFontClass()}`}
      style={{ background: PAPER }}
    >
      {/* paper grain over everything */}
      <div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-multiply" style={{ backgroundImage: grain ? `url(${grain})` : undefined }} />

      <header className="relative mx-auto max-w-[820px] text-center">
        <h1 className={`text-title-lg text-[#3a322a] ${getHeadingFontClass()}`}>動いた日々</h1>
        <p className="mt-1 font-serif text-[17px] italic text-[#5a4f44]">A year of moving</p>
        <p className="mx-auto mt-5 max-w-[680px] text-[15px] leading-[1.75] text-[#3a322a]">
          1日に1筆。外側からムーブ（赤）・エクササイズ（緑）・スタンド（青）。筆の長さが目標に対する割合で、細い円が目標。3つとも閉じた日に花が咲く。
        </p>
        <p className="mx-auto mt-1 max-w-[680px] text-[14px] leading-[1.6] text-[#6a5e52]">
          One brush stroke a day. From the outside: Move (red), Exercise (green), Stand (blue). Length is the share of the goal; the thin circle is the goal. A flower marks each day all three rings closed.
        </p>
        {activity.sample && (
          <p className="mt-4 inline-block rounded-pill border border-dashed border-[#8a7a6a] px-3 py-1 text-[13px] text-[#5a4f44]">
            サンプルデータ（実データは Health の書き出し後に差し替え）
          </p>
        )}
      </header>

      <div ref={wrapRef} className="relative -mx-3 mt-6 max-w-[820px] md:mx-auto">
        <div
          className="relative mx-auto cursor-crosshair touch-manipulation rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#8a7a6a] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f4efe5]"
          style={{ width: size || '100%', height: size || undefined, aspectRatio: size ? undefined : '1 / 1' }}
          tabIndex={0}
          role="application"
          aria-roledescription={locale === 'jp' ? '円形のカレンダー' : 'radial calendar'}
          aria-label={locale === 'jp'
            ? `${yearLabel}年の活動。${N}日のうち、3つの輪を全て閉じた日は${closedCount}日。矢印キーで1日ずつ見られます。`
            : `Activity in ${yearLabel}. All three rings closed on ${closedCount} of ${N} days. Use the arrow keys to step through the days.`}
          onKeyDown={onKey}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') pick(e.clientX, e.clientY, false); }}
          onPointerDown={(e) => pick(e.clientX, e.clientY, true)}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') setSel(null); }}
        >
          <canvas ref={baseRef} aria-hidden className={`absolute inset-0 block ${svgs.base ? 'opacity-0' : ''}`} />
          {svgs.base && <div aria-hidden className="pointer-events-none absolute inset-0 [&>svg]:block" dangerouslySetInnerHTML={{ __html: svgs.base }} />}
          <canvas ref={markRef} aria-hidden className={`pointer-events-none absolute inset-0 block ${svgs.mark ? 'opacity-0' : ''}`} />
          {svgs.mark && <div aria-hidden className="pointer-events-none absolute inset-0 [&>svg]:block" dangerouslySetInnerHTML={{ __html: svgs.mark }} />}
          {G && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute flex flex-col items-center justify-center text-center text-[#3a322a]"
              style={{ left: G.cx - G.hole * 0.86, top: G.cy - G.hole * 0.86, width: G.hole * 1.72, height: G.hole * 1.72 }}
            >
              {d ? (
                <>
                  <span className="text-[11px] leading-[1.3] md:text-[14px]">{fmtDate(d.dateComponents)}</span>
                  <span className="mt-1 grid gap-[2px] md:mt-2 md:gap-1">
                    {rows.map(([k, v, goal, unit]) => (
                      <span key={k} className="flex items-baseline justify-center gap-1 text-[11px] leading-[1.25] md:text-[14px]">
                        <span aria-hidden className="inline-block h-[7px] w-[7px] translate-y-[-1px] rounded-full md:h-[9px] md:w-[9px]" style={{ background: `hsl(${RING[k][0]} ${RING[k][1]}% ${RING[k][2]}%)` }} />
                        <span className="sr-only">{T[k]}</span>
                        <span className="tabular-nums">{v}<span className="text-[#7a6d60]">/{goal}</span></span>
                        <span className="text-[#7a6d60]">{unit}</span>
                      </span>
                    ))}
                  </span>
                  {closedAll(d) && <span className="mt-1 text-[10px] text-[#7a6d60] md:text-[12px]">{locale === 'jp' ? '3つとも閉じた日' : 'all three closed'}</span>}
                </>
              ) : (
                <>
                  <span className="font-serif text-[22px] italic leading-none md:text-[34px]">{yearLabel}</span>
                  <span className="mt-2 text-[11px] leading-[1.35] text-[#5a4f44] md:text-[13px]">
                    {locale === 'jp' ? '3つとも閉じた日' : 'all three closed'}
                    <br />
                    <span className="tabular-nums text-[15px] text-[#3a322a] md:text-[18px]">{closedCount}</span>
                    <span className="tabular-nums"> / {N}{locale === 'jp' ? '日' : ' days'}</span>
                  </span>
                </>
              )}
            </div>
          )}
        </div>
        <p className="mt-3 text-center text-[13px] text-[#6a5e52]">
          {locale === 'jp'
            ? <ByPointer mouse="カーソルを当てると、その日の数字（矢印キーでも）" touch="タップすると、その日の数字" />
            : <ByPointer mouse="Hover over a day to read its numbers (arrow keys work too)" touch="Tap a day to read its numbers" />}
        </p>
      </div>

      <section ref={gardenBoxRef} className="relative mx-auto mt-12 max-w-[900px]">
        <h2 className={`text-center text-title text-[#3a322a] ${getHeadingFontClass()}`}>月ごとの花</h2>
        <p className="mt-1 text-center font-serif text-[15px] italic text-[#5a4f44]">A garden by month — one blossom for each day all three rings closed</p>
        {svgs.garden && <div className="mt-6 [&>svg]:block" dangerouslySetInnerHTML={{ __html: svgs.garden }} />}
        <canvas ref={gardenRef} className={svgs.garden ? 'hidden' : 'mt-6 block'} role="img" aria-label={months.map((m) => `${m.label} ${m.n}`).join(', ')} />
      </section>
    </div>
  );
}
