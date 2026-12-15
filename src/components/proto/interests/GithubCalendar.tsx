'use client';
/**
 * PROTOTYPE — public GitHub contributions in GitHub's own calendar format (the owner's Figma 837:2750): the last
 * 12 months in one framed block, weeks across (Sunday-first), Mon/Wed/Fri down the side, month names on top,
 * "N contributions in the last year" above and "Less ▢▢▢▢▢ More" below. Only the paint is different:
 *  - 紙 (paper): opaque gouache squares on warm paper, five greens from cream to deep — after the owner's gouache
 *    bingo-poster reference: matte paint, uneven edges, visible brush strokes, hand-lettered labels.
 *  - 夜 (night): the 点描 look — lumpy dabs on a warm grainy black, blue → orange → yellow-green as the count rises.
 * Levels follow GitHub's idea (0 = none, then quartiles of the non-zero days), taken over all years so they compare.
 * On narrow screens the block scrolls sideways inside its frame (as on GitHub), opening at the latest week.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DAILY, SNAPSHOT_DATE } from './data/github';
import { isVectorMode, makeCanvas, makePath, VecCanvas } from './vectorCanvas';

type Mode = 'paper' | 'night';
type Cell = { date: string; count: number; level: number; x: number; y: number; s: number; order: number };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The last 365 days up to the snapshot, padded back to a Sunday, as [date, count] in order. */
function lastYear() {
  const end = new Date(SNAPSHOT_DATE + 'T00:00:00Z');
  const start = new Date(end); start.setUTCDate(start.getUTCDate() - 364);
  const first = new Date(start); first.setUTCDate(first.getUTCDate() - first.getUTCDay());
  const out: { date: string; count: number; inRange: boolean }[] = [];
  for (const d = new Date(first); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const y = d.getUTCFullYear(), doy = Math.round((d.getTime() - Date.UTC(y, 0, 1)) / 86400000);
    out.push({ date: d.toISOString().slice(0, 10), count: DAILY[y]?.[doy] ?? 0, inRange: d >= start });
  }
  return out;
}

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
      const cv = makeCanvas(size, size);
      const g = cv.getContext('2d') as CanvasRenderingContext2D;
      const [h, s, l] = PALETTE[mode].levels[lv];
      const hh = h + (R() - 0.5) * 10, ss = s + (R() - 0.5) * 10, ll = l + (R() - 0.5) * (lv ? 8 : 4);
      const path = makePath();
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
  const cv = makeCanvas(w, h);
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

const fmt = (date: string, locale: 'jp' | 'en') => {
  const d = new Date(date + 'T00:00:00Z');
  return locale === 'jp' ? `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日` : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

export default function GithubCalendar() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frameW, setFrameW] = useState(0);
  const [mode, setMode] = useState<Mode>('paper');
  const [svg, setSvg] = useState<string | null>(null);
  const [hover, setHover] = useState<{ cell: Cell; left: number; top: number } | null>(null);
  const [locale, setLocale] = useState<'jp' | 'en'>('jp');
  const progress = useRef(0);

  useEffect(() => { setLocale(location.pathname.startsWith('/en') ? 'en' : 'jp'); }, []);
  useEffect(() => {
    const el = scrollRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setFrameW(Math.floor(el.clientWidth)));
    ro.observe(el); setFrameW(Math.floor(el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const days = useMemo(() => lastYear(), []);
  const level = useMemo(() => levelsFrom(days.filter((d) => d.inRange).map((d) => d.count)), [days]);
  const yearTotal = useMemo(() => days.filter((d) => d.inRange).reduce((a, d) => a + d.count, 0), [days]);

  // GitHub's proportions: square ≈ 10 + gap 3 at 722 px; here the square grows to fill the frame (11–18 px).
  const layout = useMemo(() => {
    if (!frameW) return null;
    const weeks = Math.ceil(days.length / 7);
    const labelW = 36, padX = 18, padTop = 30, gapR = 0.22;
    const s = Math.max(13, Math.min(20, Math.floor((frameW - padX * 2 - labelW) / weeks)));
    const width = Math.max(frameW, padX * 2 + labelW + weeks * s);
    const cells: Cell[] = []; const months: { t: string; x: number }[] = [];
    let lastM = -1;
    days.forEach((d, i) => {
      const col = Math.floor(i / 7), row = i % 7;
      const x = padX + labelW + col * s, y = padTop + row * s;
      if (row === 0) { const m = Number(d.date.slice(5, 7)) - 1; if (m !== lastM) { if (col < weeks - 1) months.push({ t: MONTHS[m], x }); lastM = m; } }
      if (d.inRange) cells.push({ date: d.date, count: d.count, level: level(d.count), x, y, s, order: col * 7 + row });
    });
    return { cells, months, s, gapR, padX, labelW, padTop, width, height: padTop + 7 * s + 38 };
  }, [frameW, days, level]);

  // open scrolled to the latest week when the frame is narrower than the calendar
  useEffect(() => { const el = scrollRef.current; if (!el || !layout) return; requestAnimationFrame(() => { el.scrollLeft = el.scrollWidth > el.clientWidth + 2 ? el.scrollWidth : 0; }); }, [layout]);

  const draw = useCallback((p: number) => {
    const real = canvasRef.current; if (!real || !layout) return;
    const vec = isVectorMode();
    const dpr = vec ? 1 : Math.min(2, window.devicePixelRatio || 1);
    const W = layout.width, H = layout.height;
    const vc = vec ? new VecCanvas(W, H) : null; // vectors for Figma: record the drawing as SVG
    const cv = real;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = `${W}px`; cv.style.height = `${H}px`; }
    const g = vc ? vc.getContext() : (cv.getContext('2d') as CanvasRenderingContext2D);
    const key = `${mode}:${W}:${H}:${layout.s}:${dpr}`;
    const store = cv as unknown as { _k?: string; _grain?: HTMLCanvasElement; _tiles?: HTMLCanvasElement[][] };
    if (store._k !== key) { store._k = key; store._grain = grain(mode, Math.round(W * dpr), Math.round(H * dpr)); store._tiles = paintTiles(mode, layout.s * (1 - layout.gapR) * dpr); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(store._grain!, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = PALETTE[mode], tiles = store._tiles!, tSize = tiles[0][0].width / dpr, s = layout.s;
    for (const m of layout.months) letter(g, m.t, m.x, layout.padTop - 9, 12, P.ink, m.x | 0, 0.02);
    ['Mon', 'Wed', 'Fri'].forEach((t, i) => letter(g, t, layout.padX, layout.padTop + (1 + i * 2) * s + s * 0.7, 12, P.ink, 40 + i, 0.02));
    const upto = p * days.length;
    for (const c of layout.cells) {
      if (c.order > upto) continue;
      const R = rng(Number(c.date.replace(/-/g, '')));
      const v = (R() * 8) | 0, rot = (R() - 0.5) * (mode === 'paper' ? 0.08 : 0.6);
      g.save(); g.translate(c.x + s / 2, c.y + s / 2); g.rotate(rot);
      g.drawImage(tiles[c.level][v], -tSize / 2, -tSize / 2, tSize, tSize);
      g.restore();
    }
    // footer, as on GitHub: a note on the left, "Less ▢▢▢▢▢ More" on the right (kept inside the visible frame)
    const fy = layout.padTop + 7 * s + 24, right = Math.min(W, (scrollRef.current?.scrollLeft ?? 0) + frameW) - layout.padX;
    letter(g, locale === 'jp' ? '公開リポジトリの分だけ' : 'Public repositories only', layout.padX + layout.labelW, fy, 12, P.muted, 9, 0.02);
    const keyW = 5 * s + 76, kx = right - keyW;
    letter(g, 'Less', kx, fy, 12, P.muted, 5, 0.02);
    for (let lv = 0; lv < 5; lv++) g.drawImage(tiles[lv][lv], kx + 34 + lv * s + (s - tSize) / 2, fy - s * 0.78 + (s - tSize) / 2, tSize, tSize);
    letter(g, 'More', kx + 40 + 5 * s, fy, 12, P.muted, 6, 0.02);
    if (vc) setSvg(vc.ctx.svg(W, H));
  }, [layout, mode, frameW, locale, days.length]);

  // paint in once, slowly (week by week), the first time it is seen; reduced motion = all at once
  useEffect(() => {
    if (!layout) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || progress.current >= 1) { progress.current = 1; draw(1); return; }
    draw(progress.current);
    let raf = 0, start = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || start) return;
      const from = progress.current;
      const step = (t: number) => {
        if (!start) start = t;
        const k = Math.min(1, (t - start) / 2600), ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        progress.current = from + (1 - from) * ease; draw(progress.current);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.2 });
    io.observe(canvasRef.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [layout, draw]);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!layout) return;
    const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const c = layout.cells.find((q) => x >= q.x && x < q.x + q.s && y >= q.y && y < q.y + q.s);
    const sl = scrollRef.current?.scrollLeft ?? 0;
    setHover(c ? { cell: c, left: Math.min(frameW - 186, Math.max(4, c.x - sl + c.s / 2 - 90)), top: c.y - 50 } : null);
  };

  const night = mode === 'night';
  return (
    <section aria-labelledby="gh-cal-title" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <header className="grid gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="gh-cal-title" className="text-title">{locale === 'jp' ? '積み重なる経験' : 'Contributions'}</h2>
          {locale === 'jp' && <span className="text-body-sm text-ink-muted">Contributions</span>}
        </div>
        {locale === 'jp'
          ? <p className="text-body-sm">GitHub の草を、手で塗った絵の具のマスで。1マスが1日、色が濃いほど多く作業した日。<br /><span className="text-ink-muted">GitHub&rsquo;s contribution calendar, painted by hand. One square a day; the deeper the colour, the more I committed.</span></p>
          : <p className="text-body-sm">GitHub&rsquo;s contribution calendar, painted by hand. One square a day; the deeper the colour, the more I committed.</p>}
      </header>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-body">{locale === 'jp' ? <>直近1年で <b>{yearTotal.toLocaleString()}</b> 件のコントリビューション</> : <><b>{yearTotal.toLocaleString()}</b> contributions in the last year</>}</p>
        <div className="flex items-center gap-2" role="group" aria-label={locale === 'jp' ? '描き方' : 'Style'}>
          {(['paper', 'night'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
              className={`rounded-full border px-3 py-1 text-body-sm transition-colors ${mode === m ? 'border-ink bg-ink text-white' : 'border-line-section text-ink hover:bg-surface-muted'}`}>
              {m === 'paper' ? (locale === 'jp' ? '紙 · Gouache' : 'Paper · Gouache') : (locale === 'jp' ? '夜 · Pointillist' : 'Night · Pointillist')}
            </button>
          ))}
        </div>
      </div>
      <div className="relative min-w-0">
        <div ref={scrollRef} className="w-full overflow-x-auto rounded-[6px] border" onScroll={() => { setHover(null); draw(progress.current); }}
          style={{ background: night ? '#15110e' : '#f2eadb', borderColor: night ? '#3a322b' : '#ddd2bc' }}>
          {svg && <div className="[&>svg]:block" dangerouslySetInnerHTML={{ __html: svg }} />}
          <canvas ref={canvasRef} className={svg ? 'hidden' : 'block'} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}
            role="img" aria-label={locale === 'jp' ? `GitHub の公開コントリビューション、直近1年で ${yearTotal} 件（${SNAPSHOT_DATE} まで）` : `Public GitHub contributions: ${yearTotal} in the last year (to ${SNAPSHOT_DATE})`} />
        </div>
        {hover && (
          <div className="pointer-events-none absolute z-10 w-[180px] rounded-[4px] px-3 py-2 text-body-sm shadow-sm"
            style={{ left: hover.left, top: Math.max(4, hover.top), background: night ? '#2a241f' : '#fffaf0', color: night ? '#ece5d6' : '#2c2a25', border: `1px solid ${night ? '#4a4038' : '#d8cdb5'}` }}>
            <div>{fmt(hover.cell.date, locale)}</div>
            <div className="font-fira-mono">{hover.cell.count} {locale === 'jp' ? '件' : hover.cell.count === 1 ? 'contribution' : 'contributions'}</div>
          </div>
        )}
      </div>
      <p className="text-body-sm text-ink-muted">{locale === 'jp' ? <>データ: github.com/iori73 の公開分（{SNAPSHOT_DATE} 時点）。GitHub の画面の数は非公開のリポジトリの分も含むので、これより多い。</> : <>Data: public contributions on github.com/iori73 (as of {SNAPSHOT_DATE}). GitHub&apos;s own count also includes private repositories, so it is higher.</>}</p>
    </section>
  );
}
