'use client';

/**
 * PROTOTYPE — GitHub contributions as a plant climbing up a stem (phyllotaxis), drawn by hand-feeling ink.
 * One leaf = one week, oldest at the root, the newest at the growing tip. Leaves go round the stem 3/8 of a turn
 * each (the pear's arrangement in the old botanical drawings), so they spiral up: those on the far side are paler
 * and sit behind the stem. More contributions → a bigger, deeper-green leaf with more stippling; an empty week is a
 * bare node with a tiny bud. The stem is thick at the root and thin at the tip (older = more accumulated).
 * Nothing is geometric: every leaf has its own lumpy outline, curl, wash and pen line (seeded, so stable).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { FIRST_WEEK, SNAPSHOT_DATE, TOTAL, WEEKLY, YEAR_TOTALS } from './data/github';

const DAY = 86400000;
const DIVERGENCE = (3 / 8) * Math.PI * 2; // pear: leaf 8 sits above leaf 0 after 3 turns
const GROW_MS = 7000;
const SERIF = 'Georgia, "Times New Roman", serif';

function mulberry(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type LeafSeed = {
  count: number; s: number; theta: number;
  len: number; ph: number[]; curl: number; tilt: number; hue: number; light: number;
  dots: [number, number, number][]; // (u along blade, v across −1..1, radius factor)
};
type Placed = { i: number; nx: number; ny: number; cx: number; cy: number; r: number; front: boolean };

const MAXW = Math.max(...WEEKLY);
const START = Date.parse(FIRST_WEEK + 'T00:00:00Z');

function makeSeeds(): LeafSeed[] {
  const R = mulberry(7319);
  return WEEKLY.map((count, i) => {
    const s = count === 0 ? 0 : Math.log1p(count) / Math.log1p(MAXW);
    const nd = Math.round(s * s * 34);
    const dots: [number, number, number][] = [];
    for (let k = 0; k < nd; k++) {
      const u = Math.pow(R(), 1.6) * 0.85 + 0.05;            // more ink near the base
      const v = (R() - 0.5) * 2 * Math.pow(R(), 0.7);
      dots.push([u, v, 0.5 + R() * 0.8]);
    }
    return {
      count, s, theta: i * DIVERGENCE,
      len: 0.9 + R() * 0.2,
      ph: [R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28],
      curl: (R() - 0.5) * 0.24, tilt: (R() - 0.5) * 0.22,
      hue: (R() - 0.5) * 14, light: (R() - 0.5) * 8,
      dots,
    };
  });
}

/** One leaf, painted in its own local frame (x along the leaf from the node). */
function paintLeaf(
  g: CanvasRenderingContext2D, L: S, x: number, y: number, ang: number, len: number, halfW: number,
  alpha: number, grow: number, hot: boolean,
) {
  if (grow <= 0) return;
  len *= grow; halfW *= grow;
  const hue = 82 + 66 * L.s + L.hue, sat = 22 + 18 * L.s, light = 72 - 44 * L.s + L.light;
  const pl = len * 0.13, bl = len - pl;
  const n = 14;
  const bend = (u: number) => L.curl * bl * u * u;
  const w = (u: number) => (halfW * Math.pow(u, 0.55) * Math.pow(1 - u, 0.9)) / 0.381;
  const up: [number, number][] = [], lo: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n, px = pl + u * bl;
    const n1 = 1 + 0.09 * Math.sin(u * 9 + L.ph[0]) + 0.05 * Math.sin(u * 17 + L.ph[1]);
    const n2 = 1 + 0.09 * Math.sin(u * 8 + L.ph[2]) + 0.05 * Math.sin(u * 15 + L.ph[3]);
    up.push([px, bend(u) - w(u) * n1]);
    lo.push([px, bend(u) + w(u) * n2]);
  }
  const pts = up.concat(lo.reverse().slice(1, -1));
  const path = new Path2D();
  const m = pts.length;
  const mid = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const p0 = mid(pts[m - 1], pts[0]); path.moveTo(p0[0], p0[1]);
  for (let k = 0; k < m; k++) { const p = mid(pts[k], pts[(k + 1) % m]); path.quadraticCurveTo(pts[k][0], pts[k][1], p[0], p[1]); }


  g.save();
  g.translate(x, y); g.rotate(ang);
  g.globalAlpha = alpha;
  // petiole
  g.strokeStyle = `hsla(${hue} ${sat}% ${Math.max(18, light - 30)}% / 0.75)`; g.lineWidth = 0.6 + L.s * 0.6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(pl * 0.5, L.curl * 2, pl + 1, bend(0)); g.stroke();
  // wash: a pale body, then a second, offset, darker wash pooled to one side (watercolour drying)
  g.fillStyle = `hsla(${hue} ${sat}% ${light}% / 0.62)`; g.fill(path);
  g.save(); g.translate(len * 0.03, halfW * 0.12); g.scale(0.93, 0.86);
  g.fillStyle = `hsla(${hue + 4} ${sat + 4}% ${light - 9}% / 0.3)`; g.fill(path);
  g.restore();
  // pen: outline and midrib, thin and a little broken
  g.strokeStyle = `hsla(${hue} ${sat + 6}% ${Math.max(14, light - 34)}% / ${hot ? 0.95 : 0.55})`;
  g.lineWidth = hot ? 1.4 : 0.75; g.stroke(path);
  g.beginPath(); g.moveTo(pl, bend(0));
  g.quadraticCurveTo(pl + bl * 0.5, bend(0.5) + L.curl * 3, pl + bl * 0.9, bend(0.9)); g.lineWidth = 0.6; g.globalAlpha *= 0.8; g.stroke();
  if (len > 30) {
    g.globalAlpha *= 0.55;
    for (let k = 1; k <= 4; k++) {
      const u = k / 5.2, px = pl + u * bl, ww = w(u) * 0.75;
      g.beginPath(); g.moveTo(px, bend(u)); g.lineTo(px + ww * 0.8, bend(u) - ww); g.moveTo(px, bend(u)); g.lineTo(px + ww * 0.8, bend(u) + ww); g.stroke();
    }
  }
  g.restore();
  // stipple (screen-space dots so they stay round)
  if (alpha > 0.75 && L.dots.length) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    g.fillStyle = `hsla(${hue + 10} ${sat + 10}% ${Math.max(12, light - 40)}% / 0.55)`;
    for (const [u, v, r] of L.dots) {
      const lx = pl + u * bl, ly = bend(u) + v * w(u) * 0.8;
      g.beginPath(); g.arc(x + lx * ca - ly * sa, y + lx * sa + ly * ca, r * (0.5 + 0.5 * grow), 0, 6.283); g.fill();
    }
  }
}
type S = LeafSeed;

function paper(W: number, H: number, dpr: number) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
  const x = cv.getContext('2d') as CanvasRenderingContext2D;
  x.fillStyle = '#f6f2e9'; x.fillRect(0, 0, cv.width, cv.height);
  const img = x.getImageData(0, 0, cv.width, cv.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; }
  x.putImageData(img, 0, 0);
  // a few faint fibres
  x.strokeStyle = 'rgba(120,105,80,0.05)'; x.lineWidth = dpr;
  for (let k = 0; k < (W * H) / 9000; k++) {
    const a = Math.random() * 6.28, l = (4 + Math.random() * 10) * dpr, px = Math.random() * cv.width, py = Math.random() * cv.height;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + 2, py + Math.sin(a) * l * 0.5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  return cv;
}

function weekRange(i: number, jp: boolean) {
  const a = new Date(START + i * 7 * DAY), b = new Date(Math.min(START + (i * 7 + 6) * DAY, Date.parse(SNAPSHOT_DATE + 'T00:00:00Z')));
  const Y = a.getUTCFullYear(), M = a.getUTCMonth() + 1, D = a.getUTCDate(), M2 = b.getUTCMonth() + 1, D2 = b.getUTCDate(), Y2 = b.getUTCFullYear();
  if (jp) return Y === Y2 ? `${Y}年${M}月${D}日〜${M2 === M ? '' : M2 + '月'}${D2}日` : `${Y}年${M}月${D}日〜${Y2}年${M2}月${D2}日`;
  const mo = (d: Date) => d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  return Y === Y2 ? `${mo(a)} ${D} – ${M2 === M ? '' : mo(b) + ' '}${D2}, ${Y}` : `${mo(a)} ${D}, ${Y} – ${mo(b)} ${D2}, ${Y2}`;
}

const YEARS = Object.keys(YEAR_TOTALS).map(Number);
const yearWeek = (y: number) => Math.max(0, Math.floor((Date.UTC(y, 0, 1) - START) / (7 * DAY)));

export default function GithubSpiral() {
  const jp = useLocale() === 'jp';
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const seeds = useMemo(makeSeeds, []);
  const st = useRef({ W: 0, H: 0, dpr: 1, p: 0, placed: [] as Placed[], paper: null as HTMLCanvasElement | null, hot: -1, started: false });
  const [tip, setTip] = useState<{ i: number; x: number; y: number } | null>(null);

  const draw = useCallback(() => {
    const c = cv.current, S = st.current; if (!c || !S.W) return;
    const g = c.getContext('2d'); if (!g) return;
    const { W, H, dpr } = S, N = WEEKLY.length;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
    if (S.paper) g.drawImage(S.paper, 0, 0, W, H); else { g.fillStyle = '#f6f2e9'; g.fillRect(0, 0, W, H); }

    const narrow = W < 560;
    const top = 70, bottom = H - 78;
    const Lmax = Math.min(80, Math.max(34, W * (narrow ? 0.12 : 0.095)));
    const A = Math.min(120, W * (narrow ? 0.17 : 0.15));          // helix radius on screen
    const cx = narrow ? W * 0.6 : W * 0.55;
    // the stem climbs as a helix: one turn = one calendar year; mid-year is the leftmost point, New Year the rightmost
    const yearsAt = (i: number) => (START + (i * 7 + 3.5) * DAY - Date.UTC(2022, 0, 1)) / (365.25 * DAY);
    const psi = (i: number) => 2 * Math.PI * (yearsAt(i) - 0.5) - Math.PI / 2;
    const wob = (i: number) => W * 0.006 * Math.sin(i * 0.21 + 0.6) + W * 0.004 * Math.sin(i * 0.53 + 2);
    const nodeX = (i: number) => cx + A * Math.sin(psi(i)) + wob(i);
    const nodeZ = (i: number) => Math.cos(psi(i));
    const E = A * 0.16;                                               // seen a little from above: near side lower
    const nodeY = (i: number) => bottom - E - (i / (N - 1)) * (bottom - top - 2 * E) + E * nodeZ(i);
    const grownTo = S.p * (N + 8);
    const grow = (i: number) => { const k = (grownTo - i - 2) / 7; return k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3); };

    // year labels — at the leftmost point of each turn, with a dotted leader; under everything
    const labelX = narrow ? 14 : Math.max(20, cx - A - Lmax * 2.2 - 40);
    for (const y of YEARS) {
      const i = y === 2022 ? 0 : Math.min(N - 1, Math.round((Date.UTC(y, 6, 2) - START) / (7 * DAY)));
      if (i > grownTo) continue;
      const yy = nodeY(i), sx = nodeX(i);
      g.font = `italic ${narrow ? 15 : 17}px ${SERIF}`; g.fillStyle = 'rgba(52,48,38,0.75)';
      g.fillText(String(y), labelX, yy + 5);
      g.font = `${narrow ? 12 : 13}px ${SERIF}`; g.fillStyle = 'rgba(52,48,38,0.5)';
      g.fillText(YEAR_TOTALS[y].toLocaleString('en-US'), labelX, yy + 21);
      g.fillStyle = 'rgba(52,48,38,0.26)';
      for (let x = labelX + (narrow ? 44 : 50); x < sx - 8; x += 5) { g.beginPath(); g.arc(x, yy + Math.sin(x * 0.07) * 0.6, 0.7, 0, 6.283); g.fill(); }
    }

    // roots and ground, at the very bottom
    if (grownTo > 0) {
      const rx = nodeX(0), ry = nodeY(0), RR = mulberry(5);
      g.strokeStyle = 'rgba(58,56,38,0.5)';
      for (let k = 0; k < 7; k++) {
        const a = Math.PI / 2 + (k - 3) * 0.36 + (RR() - 0.5) * 0.2, l = 20 + RR() * 28;
        g.lineWidth = Math.max(0.5, 1.4 - Math.abs(k - 3) * 0.25);
        g.beginPath(); g.moveTo(rx, ry);
        g.bezierCurveTo(rx + Math.cos(a) * l * 0.4 + (RR() - 0.5) * 8, ry + Math.sin(a) * l * 0.4, rx + Math.cos(a) * l * 0.8, ry + Math.sin(a) * l * 0.7 + 4, rx + Math.cos(a) * l, ry + Math.sin(a) * l * 0.85);
        g.stroke();
      }
      g.strokeStyle = 'rgba(58,56,38,0.32)'; g.lineWidth = 0.9;
      g.beginPath(); g.moveTo(rx - Lmax * 1.3, ry + 2);
      for (let x = -Lmax * 1.3; x <= Lmax * 1.3; x += 6) g.lineTo(rx + x, ry + 2 + Math.sin(x * 0.21) * 0.8);
      g.stroke();
    }

    // everything on the plant is sorted far → near, so the helix really passes behind and in front of itself
    type Item = { z: number; paint: () => void };
    const items: Item[] = [];
    const placed: Placed[] = [];
    const R = mulberry(11);
    const reach = Math.min(N - 1, grownTo);
    const sub = 3;
    for (let k = 0; k < reach * sub; k++) {
      const i0 = k / sub, i1 = Math.min(reach, (k + 1) / sub);
      if (i1 <= i0) break;
      const x0 = nodeX(i0), y0 = nodeY(i0), x1 = nodeX(i1), y1 = nodeY(i1), z = (nodeZ(i0) + nodeZ(i1)) / 2;
      const t = i0 / (N - 1), wBase = (5 - 3.8 * t) * (0.55 + 0.45 * (z + 1) / 2);
      const j1 = R(), j2 = R();
      const ink = z > 0.05 ? 0.9 : 0.3 + 0.35 * Math.max(0, z + 1);
      items.push({ z: z - 0.001, paint: () => {
        g.lineCap = 'round';
        g.lineWidth = wBase * (0.9 + j1 * 0.2); g.strokeStyle = `rgba(58,56,38,${ink})`;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.lineWidth = Math.max(0.5, wBase * 0.28); g.strokeStyle = `rgba(28,26,18,${0.3 * ink + j2 * 0.05})`;
        g.beginPath(); g.moveTo(x0 - wBase * 0.3, y0); g.lineTo(x1 - wBase * 0.3, y1); g.stroke();
      } });
    }
    for (let i = 0; i < N; i++) {
      const L = seeds[i], nx = nodeX(i), ny = nodeY(i), zs = nodeZ(i), t = i / (N - 1);
      const side = Math.cos(L.theta), depth = Math.sin(L.theta);
      const z = zs + 0.35 * depth;
      const alpha = z > -0.25 ? 1 : 0.42 + 0.5 * (z + 1.35) / 1.1;
      if (L.count === 0) {
        const dir = side >= 0 ? 1 : -1;
        if (i < grownTo) items.push({ z: zs + 0.002, paint: () => {
          g.save(); g.globalAlpha = zs > 0 ? 1 : 0.55; g.translate(nx + dir * (2.2 - t), ny); g.rotate(-Math.PI / 2 + dir * 0.9);
          g.fillStyle = 'rgba(96,90,60,0.75)'; g.beginPath(); g.ellipse(2.2, 0, 2.4, 1.1, 0, 0, 6.283); g.fill(); g.restore();
        } });
        placed.push({ i, nx, ny, cx: nx, cy: ny, r: 7, front: zs > 0 });
        continue;
      }
      const f = 0.42 + 0.58 * Math.abs(side);
      const size = Lmax * (0.22 + 0.78 * L.s) * L.len;
      const len = size * f, halfW = size * 0.24;
      const phi = 0.95 - 0.35 * Math.abs(depth) * (1 - Math.abs(side)) + 0.25 * L.s + L.tilt;
      const ang = -Math.PI / 2 + (side >= 0 ? 1 : -1) * phi;
      if (i < grownTo) items.push({ z, paint: () => {
        g.fillStyle = 'rgba(40,38,26,0.7)'; g.beginPath(); g.arc(nx, ny, 1.5 - t * 0.5, 0, 6.283); g.fill();
        paintLeaf(g, L, nx, ny, ang, len, halfW, alpha, grow(i), S.hot === i);
      } });
      const d = len * 0.55;
      placed.push({ i, nx, ny, cx: nx + Math.cos(ang) * d, cy: ny + Math.sin(ang) * d, r: Math.max(9, len * 0.42), front: z > -0.25 });
    }
    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.paint();
    g.globalAlpha = 1;
    S.placed = placed;

    // growing tip: a closed bud; "now" and the start date
    if (S.p >= 1) {
      const x = nodeX(N - 1), y = nodeY(N - 1);
      g.save(); g.translate(x, y - 7);
      g.fillStyle = 'hsla(110 30% 52% / 0.75)'; g.beginPath(); g.ellipse(0, 0, 3.2, 7.5, 0.08, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(40,52,30,0.6)'; g.lineWidth = 0.7; g.stroke();
      g.restore();
      g.font = `italic ${narrow ? 14 : 15}px ${SERIF}`; g.fillStyle = 'rgba(52,48,38,0.62)';
      g.fillText(jp ? '今' : 'now', x + 14, y - 30);
      g.fillText(jp ? '2022年7月' : 'July 2022', nodeX(0) + Lmax * 0.5, nodeY(0) + 40);
    }
  }, [seeds, jp]);

  // size, paper, grow-on-view
  useEffect(() => {
    const el = wrap.current, c = cv.current; if (!el || !c) return;
    const S = st.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fit = () => {
      const W = el.clientWidth, H = Math.round(Math.min(1180, Math.max(820, W * 1.55)));
      if (W === S.W && H === S.H) return;
      S.W = W; S.H = H; S.dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(W * S.dpr); c.height = Math.round(H * S.dpr); c.style.height = H + 'px';
      S.paper = paper(W, H, S.dpr);
      draw();
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    let raf = 0;
    const run = () => {
      if (S.started) return; S.started = true;
      if (reduce) { S.p = 1; draw(); return; }
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / GROW_MS);
        S.p = 1 - Math.pow(1 - k, 2.2); draw();
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { run(); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(c);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [draw]);

  const pick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const S = st.current, r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bd = Infinity, bf = false;
    for (const p of S.placed) {
      const d = Math.hypot(p.cx - x, p.cy - y);
      if (d > p.r) continue;
      const score = d / p.r - (p.front ? 0.2 : 0);
      if (best < 0 || score < bd || (p.front && !bf && score <= bd + 0.2)) { best = p.i; bd = score; bf = p.front; }
    }
    if (best !== S.hot) { S.hot = best; if (S.p >= 1) draw(); }
    setTip(best >= 0 ? { i: best, x: S.placed[best].cx, y: S.placed[best].cy } : null);
  };
  const clear = () => { st.current.hot = -1; if (st.current.p >= 1) draw(); setTip(null); };

  const first = '2022年7月';
  const nonEmpty = WEEKLY.filter((w) => w > 0).length;

  return (
    <section className="mx-auto grid w-full max-w-[1104px] gap-10 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-14 lg:pt-16">
      <div className="grid content-start gap-6 lg:sticky lg:top-[calc(var(--site-header-height)+32px)]">
        <div className="grid gap-1">
          <h1 className="text-title-lg">積み重なる経験</h1>
          <p className="text-[17px] text-ink-secondary">Contributions, climbing</p>
        </div>
        <div className="grid gap-1">
          <p className="text-[15px] leading-[1.8] text-ink">1枚の葉が1週間、螺旋の1周が1年。下の根が{first}、上の芽が今。葉が大きく濃いほど、その週の GitHub の活動が多い。</p>
          <p className="text-[14px] leading-[1.7] text-ink-secondary">One leaf is one week; one turn of the spiral is one year, from the root (July 2022) up to the bud (now). The bigger and darker the leaf, the more I committed that week.</p>
        </div>
        <div className="grid gap-1 border-t border-line-section pt-5">
          <p className="font-fira-mono text-[34px] leading-none text-ink">{TOTAL.toLocaleString('en-US')}</p>
          <p className="text-[14px] text-ink-secondary">{jp ? `件のコントリビューション（公開分）・${WEEKLY.length}週のうち${nonEmpty}週に葉` : `public contributions · leaves on ${nonEmpty} of ${WEEKLY.length} weeks`}</p>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 font-fira-mono text-[14px] text-ink-secondary">
          {YEARS.slice().reverse().map((y) => (
            <div key={y} className="contents"><dt>{y}</dt><dd className="text-ink">{YEAR_TOTALS[y].toLocaleString('en-US')}</dd></div>
          ))}
        </dl>
        <p className="text-[13px] leading-[1.7] text-ink-tertiary">
          {jp ? '茎は1年で1周しながら登り、葉は茎のまわりを 3/8 回転ずつ付く（梨の葉序）。奥側の茎と葉は淡く描く。葉のない節は、何もなかった週の小さな芽。' : 'The stem climbs one turn a year; each leaf sits 3/8 of the way round from the last (as on a pear). The far side is drawn paler; an empty week is a small bud.'}
          {' '}{jp ? `データ: github.com/iori73（${SNAPSHOT_DATE} 時点）` : `Data: github.com/iori73 (as of ${SNAPSHOT_DATE})`}
        </p>
      </div>
      <div ref={wrap} className="relative min-w-0">
        <canvas
          ref={cv}
          className="block w-full touch-manipulation rounded-media"
          role="img"
          aria-label={jp ? `GitHub のコントリビューションを、茎を螺旋に登る葉で描いた図。合計 ${TOTAL} 件。` : `GitHub contributions drawn as leaves spiralling up a stem. ${TOTAL} in total.`}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') pick(e); }}
          onPointerDown={pick}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') clear(); }}
        />
        {tip && (
          <div
            data-spiral-tip className="pointer-events-none absolute z-10 grid gap-0.5 rounded-[6px] border border-line-section bg-[#fffdf8]/95 px-3 py-2 shadow-sm"
            style={{ left: Math.min(Math.max(8, tip.x - 90), (st.current.W || 300) - 188), top: Math.max(8, tip.y - 70), width: 180 }}
          >
            <span className="text-[13px] text-ink-secondary">{weekRange(tip.i, jp)}</span>
            <span className="text-[15px] text-ink">{WEEKLY[tip.i] === 0 ? (jp ? 'なし（芽のまま）' : 'none — a bud') : jp ? `${WEEKLY[tip.i]} 件` : `${WEEKLY[tip.i]} contribution${WEEKLY[tip.i] === 1 ? '' : 's'}`}</span>
          </div>
        )}
      </div>
    </section>
  );
}
