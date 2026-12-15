'use client';
/**
 * PROTOTYPE — public GitHub contributions laid out like GitHub's own calendar (weeks across, days down, one block a
 * year, newest first), but every day is painted by hand:
 *  - 紙 (paper): opaque gouache squares on warm paper, five greens from cream to deep — after the owner's gouache
 *    bingo-poster reference: matte paint, uneven edges, visible brush strokes, hand-lettered labels.
 *  - 夜 (night): the 点描 look — lumpy dabs on a warm grainy black, blue → orange → yellow-green as the count rises.
 * Levels follow GitHub's idea (0 = none, then quartiles of the non-zero days), taken over all years so they compare.
 * On narrow screens each year wraps into two rows of ~6 months so cells stay tappable without sideways scrolling.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DAILY, SNAPSHOT_DATE, TOTAL, YEAR_TOTALS } from './data/github';

type Mode = 'paper' | 'night';
type Cell = { year: number; doy: number; count: number; level: number; x: number; y: number; s: number; order: number };

const YEARS = Object.keys(DAILY).map(Number).sort((a, b) => b - a);
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// seeded random, so the "hand" is the same on every visit
function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const PALETTE: Record<Mode, { ground: string; ink: string; muted: string; levels: [number, number, number][] }> = {
  // hsl
  paper: { ground: '#f2eadb', ink: '#2c2a25', muted: '#7a7466', levels: [[42, 30, 86], [72, 48, 70], [96, 38, 54], [128, 34, 38], [150, 40, 25]] },
  night: { ground: '#15110e', ink: '#ece5d6', muted: '#9b937f', levels: [[30, 10, 22], [219, 58, 62], [17, 72, 58], [96, 44, 58], [56, 62, 62]] },
};

function levelsFrom(all: number[]) {
  const nz = all.filter((n) => n > 0).sort((a, b) => a - b);
  const q = (p: number) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] || 1;
  const t = [q(0.25), q(0.5), q(0.75)];
  return (n: number) => (n <= 0 ? 0 : n <= t[0] ? 1 : n <= t[1] ? 2 : n <= t[2] ? 3 : 4);
}

/** Pre-painted tiles: [level][variant]. Paper = gouache square, night = lumpy dab. Painted at device pixels. */
function paintTiles(mode: Mode, px: number) {
  const out: HTMLCanvasElement[][] = [];
  const R = rng(mode === 'paper' ? 7 : 11);
  const size = Math.ceil(px * 1.3), c0 = size / 2;
  for (let lv = 0; lv < 5; lv++) {
    const row: HTMLCanvasElement[] = [];
    for (let v = 0; v < 8; v++) {
      const cv = document.createElement('canvas'); cv.width = cv.height = size;
      const g = cv.getContext('2d') as CanvasRenderingContext2D;
      const [h, s, l] = PALETTE[mode].levels[lv];
      const hh = h + (R() - 0.5) * 10, ss = s + (R() - 0.5) * 10, ll = l + (R() - 0.5) * (lv ? 8 : 4);
      const path = new Path2D();
      if (mode === 'paper') {
        // a square painted with a brush: corners pulled a little, edges that wander
        const half = px * 0.46, pts: [number, number][] = [];
        const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (let k = 0; k < 4; k++) {
          const [ax, ay] = corners[k], [bx, by] = corners[(k + 1) % 4];
          for (let t = 0; t < 4; t++) {
            const f = t / 4, j = (R() - 0.5) * px * (t === 0 ? 0.1 : 0.06);
            pts.push([c0 + (ax + (bx - ax) * f) * half + j, c0 + (ay + (by - ay) * f) * half + (R() - 0.5) * px * 0.06]);
          }
        }
        const n = pts.length, mid = (i: number) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
        const m0 = mid(n - 1); path.moveTo(m0[0], m0[1]);
        for (let k = 0; k < n; k++) { const m = mid(k); path.quadraticCurveTo(pts[k][0], pts[k][1], m[0], m[1]); }
      } else {
        const r = px * (0.3 + lv * 0.03), ph = [R() * 6.28, R() * 6.28, R() * 6.28], sq = 0.8 + R() * 0.16;
        for (let k = 0; k <= 18; k++) {
          const a = (k / 18) * Math.PI * 2;
          const rr = r * (1 + 0.12 * Math.sin(2 * a + ph[0]) + 0.07 * Math.sin(3 * a + ph[1]) + 0.04 * Math.sin(5 * a + ph[2]));
          const x = c0 + Math.cos(a) * rr, y = c0 + Math.sin(a) * rr * sq;
          if (k === 0) path.moveTo(x, y); else path.lineTo(x, y);
        }
        path.closePath();
      }
      g.globalAlpha = mode === 'paper' ? (lv ? 0.97 : 0.75) : (lv ? 0.92 : 0.6);
      g.fillStyle = `hsl(${hh} ${ss}% ${ll}%)`; g.fill(path);
      g.save(); g.clip(path); g.globalAlpha = 1;
      if (mode === 'paper') {
        // brush strokes running one way, a little lighter and darker than the body
        const ang = (R() - 0.5) * 0.6 + (R() < 0.5 ? 0 : Math.PI / 2);
        g.translate(c0, c0); g.rotate(ang);
        for (let k = 0; k < 7; k++) {
          const y = (R() - 0.5) * px, w = px * (0.08 + R() * 0.12);
          g.strokeStyle = `hsla(${hh} ${ss}% ${ll + (R() < 0.5 ? -7 : 6)}% / ${0.25 + R() * 0.25})`;
          g.lineWidth = w; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-px * 0.6, y); g.quadraticCurveTo(0, y + (R() - 0.5) * px * 0.15, px * 0.6, y + (R() - 0.5) * px * 0.1); g.stroke();
        }
        g.setTransform(1, 0, 0, 1, 0, 0);
        // dry edge: paint thinning at the rim
        g.lineWidth = px * 0.08; g.strokeStyle = `hsla(${hh} ${ss}% ${Math.min(95, ll + 10)}% / 0.35)`; g.stroke(path);
      } else {
        g.lineWidth = px * 0.1; g.strokeStyle = `hsla(${hh} ${ss}% ${ll - 16}% / 0.4)`; g.stroke(path);
        const gr = g.createRadialGradient(c0 - px * 0.1, c0 - px * 0.12, 0, c0, c0, px * 0.4);
        gr.addColorStop(0, `hsla(${hh} ${ss}% ${ll + 16}% / 0.35)`); gr.addColorStop(1, 'hsla(0 0% 100% / 0)');
        g.fillStyle = gr; g.fillRect(0, 0, size, size);
      }
      g.restore();
      row.push(cv);
    }
    out.push(row);
  }
  return out;
}

function grain(mode: Mode, w: number, h: number) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d') as CanvasRenderingContext2D;
  g.fillStyle = PALETTE[mode].ground; g.fillRect(0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data, R = rng(3);
  const amp = mode === 'paper' ? 10 : 12;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * amp; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.85; }
  g.putImageData(img, 0, 0);
  if (mode === 'paper') { // faint fibres
    g.strokeStyle = 'rgba(120,100,70,0.06)'; g.lineWidth = 1;
    for (let k = 0; k < (w * h) / 9000; k++) { const x = R() * w, y = R() * h, a = R() * 6.28, L = 6 + R() * 18; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 3, y + Math.sin(a) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  }
  return cv;
}

/** Hand-lettered caps: each letter nudged and tilted a touch. */
function letter(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, seed: number, track = 0.12) {
  const R = rng(seed);
  g.save(); g.fillStyle = color; g.textBaseline = 'alphabetic';
  g.font = `500 ${size}px "Helvetica Neue", Arial, sans-serif`;
  let cx = x;
  for (const ch of text) {
    g.save(); g.translate(cx, y + (R() - 0.5) * size * 0.12); g.rotate((R() - 0.5) * 0.09);
    g.fillText(ch, 0, 0); g.restore();
    cx += g.measureText(ch).width + size * track;
  }
  g.restore();
  return cx - x;
}

const fmt = (year: number, doy: number, locale: 'jp' | 'en') => {
  const d = new Date(Date.UTC(year, 0, 1 + doy));
  return locale === 'jp' ? `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日` : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

export default function GithubCalendar() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const [mode, setMode] = useState<Mode>('paper');
  const [hover, setHover] = useState<{ cell: Cell; left: number; top: number } | null>(null);
  const [locale, setLocale] = useState<'jp' | 'en'>('jp');
  const progress = useRef(0);

  useEffect(() => { setLocale(location.pathname.startsWith('/en') ? 'en' : 'jp'); }, []);
  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.floor(el.clientWidth)));
    ro.observe(el); setWidth(Math.floor(el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const level = useMemo(() => levelsFrom(Object.values(DAILY).flat()), []);

  // geometry: one block per year; wide = 53 week columns in one row, narrow = two rows (Jan–Jun, Jul–Dec)
  const layout = useMemo(() => {
    if (!width) return null;
    const wide = width >= 860;
    const labelW = wide ? 34 : 26, padX = wide ? 28 : 14;
    const colsPerRow = wide ? 54 : 27;
    const s = Math.floor((width - padX * 2 - labelW) / colsPerRow);
    const cells: Cell[] = [], heads: { year: number; y: number }[] = [], months: { t: string; x: number; y: number }[] = [], dayLabels: { t: string; x: number; y: number }[] = [];
    let y = 28, order = 0;
    for (const year of YEARS) {
      heads.push({ year, y: y + 18 }); y += 34;
      const jan1 = new Date(Date.UTC(year, 0, 1)).getUTCDay();
      const days = DAILY[year];
      const totalCols = Math.ceil((days.length + jan1) / 7);
      const split = wide ? totalCols : 27;
      const rowsOfWeeks = Math.ceil(totalCols / split);
      for (let r = 0; r < rowsOfWeeks; r++) {
        const top = y + 16;
        ['MON', 'WED', 'FRI'].forEach((t, i) => dayLabels.push({ t, x: padX, y: top + (1 + i * 2) * s + s * 0.72 }));
        let lastMonth = -1;
        for (let doy = 0; doy < days.length; doy++) {
          const col = Math.floor((doy + jan1) / 7), row = (doy + jan1) % 7;
          if (Math.floor(col / split) !== r) continue;
          const cx = padX + labelW + (col - r * split) * s, cy = top + row * s;
          const m = new Date(Date.UTC(year, 0, 1 + doy)).getUTCMonth();
          if (m !== lastMonth && row === 0) { months.push({ t: MONTHS[m], x: cx, y: top - 5 }); lastMonth = m; }
          else if (m !== lastMonth && doy === 0) { months.push({ t: MONTHS[m], x: cx, y: top - 5 }); lastMonth = m; }
          cells.push({ year, doy, count: days[doy], level: level(days[doy]), x: cx, y: cy, s, order: order++ });
        }
        y = top + 7 * s + 12;
      }
      y += wide ? 18 : 14;
    }
    return { cells, heads, months, dayLabels, s, padX, labelW, height: y + 34, wide };
  }, [width, level]);

  const draw = useCallback((p: number) => {
    const cv = canvasRef.current; if (!cv || !layout) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = width, H = layout.height;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = `${H}px`; }
    const g = cv.getContext('2d') as CanvasRenderingContext2D;
    const key = `${mode}:${W}:${H}:${layout.s}:${dpr}`;
    const store = cv as unknown as { _k?: string; _grain?: HTMLCanvasElement; _tiles?: HTMLCanvasElement[][] };
    if (store._k !== key) { store._k = key; store._grain = grain(mode, Math.round(W * dpr), Math.round(H * dpr)); store._tiles = paintTiles(mode, layout.s * dpr); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(store._grain!, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = PALETTE[mode], tiles = store._tiles!, tSize = tiles[0][0].width / dpr;
    for (const h of layout.heads) {
      const wTxt = letter(g, String(h.year), layout.padX, h.y, layout.wide ? 18 : 15, P.ink, h.year, 0.08);
      const t = (locale === 'jp' ? `${YEAR_TOTALS[h.year] ?? 0} CONTRIBUTIONS（公開分）` : `${YEAR_TOTALS[h.year] ?? 0} CONTRIBUTIONS (PUBLIC)`);
      letter(g, t, layout.padX + wTxt + 12, h.y, layout.wide ? 11 : 10, P.muted, h.year + 1);
    }
    for (const m of layout.months) letter(g, m.t, m.x, m.y, layout.wide ? 10 : 8.5, P.muted, m.x | 0);
    for (const d of layout.dayLabels) letter(g, d.t, d.x, d.y, layout.wide ? 9 : 8, P.muted, d.y | 0, 0.06);
    const n = layout.cells.length, upto = p * n;
    for (const c of layout.cells) {
      if (c.order > upto) break;
      const R = rng(c.year * 1000 + c.doy);
      const v = (R() * 8) | 0, rot = (R() - 0.5) * (mode === 'paper' ? 0.08 : 0.6);
      g.save(); g.translate(c.x + c.s / 2, c.y + c.s / 2); g.rotate(rot);
      g.drawImage(tiles[c.level][v], -tSize / 2, -tSize / 2, tSize, tSize);
      g.restore();
    }
    // key: Less ▢▢▢▢▢ More
    const ky = layout.height - 16, kx = W - layout.padX - layout.s * 5 - 80;
    letter(g, locale === 'jp' ? '少ない' : 'LESS', kx - (locale === 'jp' ? 34 : 30), ky + layout.s * 0.15, 10, P.muted, 5);
    for (let lv = 0; lv < 5; lv++) g.drawImage(tiles[lv][lv], kx + lv * layout.s * 1.05 - (tSize - layout.s) / 2, ky - layout.s * 0.65 - (tSize - layout.s) / 2, tSize, tSize);
    letter(g, locale === 'jp' ? '多い' : 'MORE', kx + layout.s * 5.4, ky + layout.s * 0.15, 10, P.muted, 6);
  }, [layout, mode, width, locale]);

  // paint in once, slowly (column by column), when it first comes into view; reduced motion = all at once
  useEffect(() => {
    if (!layout) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || progress.current >= 1) { progress.current = 1; draw(1); return; }
    draw(progress.current);
    let raf = 0, start = 0;
    const el = canvasRef.current!;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || start) return;
      const from = progress.current;
      const step = (t: number) => {
        if (!start) start = t;
        const k = Math.min(1, (t - start) / 3200), ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        progress.current = from + (1 - from) * ease; draw(progress.current);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [layout, draw]);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!layout) return;
    const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const c = layout.cells.find((q) => x >= q.x && x < q.x + q.s && y >= q.y && y < q.y + q.s);
    setHover(c ? { cell: c, left: Math.min(width - 190, Math.max(0, c.x + c.s / 2 - 90)), top: c.y - 46 } : null);
  };

  const night = mode === 'night';
  return (
    <section aria-labelledby="gh-cal-title" className="grid gap-5">
      <header className="grid gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="gh-cal-title" className="text-title">積み重なる経験</h2>
          <span className="text-body-sm text-ink-muted">Contributions, day by day</span>
        </div>
        <p className="text-body-sm">GitHub の草（1日1マス）を、手で塗った絵の具のマスで。色が濃いほど、その日に多く作業した日。公開分 {TOTAL.toLocaleString()} 件（2022年7月〜）。</p>
        <p className="text-body-sm text-ink-muted">GitHub&rsquo;s contribution calendar, one square a day, painted by hand. The deeper the colour, the more I committed that day. {TOTAL.toLocaleString()} public contributions since July 2022.</p>
        <div className="mt-1 flex flex-wrap items-center gap-2" role="group" aria-label="描き方 / Style">
          {(['paper', 'night'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
              className={`rounded-full border px-3 py-1 text-body-sm transition-colors ${mode === m ? 'border-ink bg-ink text-white' : 'border-line-section text-ink hover:bg-surface-muted'}`}>
              {m === 'paper' ? '紙 · Gouache' : '夜 · Pointillist'}
            </button>
          ))}
        </div>
      </header>
      <div ref={wrapRef} className="relative w-full overflow-hidden rounded-[6px]" style={{ background: night ? '#15110e' : '#f2eadb' }}>
        <canvas ref={canvasRef} className="block w-full" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}
          role="img" aria-label={`GitHub の公開コントリビューション ${TOTAL} 件の暦。年ごとの合計: ${YEARS.map((y) => `${y}年 ${YEAR_TOTALS[y] ?? 0}件`).join('、')}`} />
        {hover && (
          <div className="pointer-events-none absolute z-10 w-[180px] rounded-[4px] px-3 py-2 text-body-sm shadow-sm"
            style={{ left: hover.left, top: Math.max(4, hover.top), background: night ? '#2a241f' : '#fffaf0', color: night ? '#ece5d6' : '#2c2a25', border: `1px solid ${night ? '#4a4038' : '#d8cdb5'}` }}>
            <div>{fmt(hover.cell.year, hover.cell.doy, locale)}</div>
            <div className="font-fira-mono">{hover.cell.count} {locale === 'jp' ? '件' : hover.cell.count === 1 ? 'contribution' : 'contributions'}</div>
          </div>
        )}
      </div>
      <p className="text-body-sm text-ink-muted">データ: github.com/iori73 の公開分（{SNAPSHOT_DATE} 時点）。非公開のリポジトリの分は含まない。</p>
    </section>
  );
}
