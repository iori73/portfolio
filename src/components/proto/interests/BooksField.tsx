'use client';

// PROTOTYPE (not for main): 読書は森 as a hero teaser (owner's Figma 861:4170, 2026-12-15).
// The hero canvas (16:6.5 on PC, square on phones) holds one square plot per genre (17), packed like beds in a
// garden: one tree spacing for every plot, so a genre with more books is a bigger square. Under it, a legend of each
// genre's crown in full growth, and a small link to the full explanation (an Experiment entry, like the podcast DB).
// Hover or tap a tree for the book; the same book lights up in its other plots. Painting is shared with BooksPlots.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { BOOKS, type Book, type Genre } from './data/books';
import { EN_TITLES } from './data/books-en';
import { GENRES, ORDER, STATUS, PAPER, MAX_DAYS, daysOn, mulberry, jit, hash, dab, stroke, radiusFor, sprite, Mini } from './BooksPlots';
import { isVectorMode, makeCanvas, VecCanvas } from './vectorCanvas';

type Bed = { genre: Genre; books: Book[]; cols: number; rows: number };
type Placed = Bed & { x: number; y: number; w: number; h: number };
type Tree = { book: Book; R: number; x: number; y: number; spr: HTMLCanvasElement; half: number; delay: number };

const BEDS: Bed[] = ORDER.map((k) => {
  const books = BOOKS.filter((b) => b.category === k || b.also.includes(k)).sort((a, b) => a.date.localeCompare(b.date));
  const cols = Math.max(1, Math.ceil(Math.sqrt(books.length)));
  return { genre: k, books, cols, rows: Math.max(1, Math.ceil(books.length / cols)) };
}).filter((b) => b.books.length).sort((a, b) => (a.genre === 'none' ? 1 : b.genre === 'none' ? -1 : b.books.length - a.books.length));

/** pack the square beds in rows (largest first) at the biggest tree spacing that fits the canvas */
function pack(W: number, H: number) {
  const pad = Math.max(10, Math.min(W, H) * 0.035);
  const tryPack = (sp: number) => {
    const m = sp * 0.6, gap = sp * 0.7, out: Placed[] = [], rows: Placed[][] = [[]];
    let x = pad, y = pad, rowH = 0;
    for (const b of BEDS) {
      const w = 2 * m + (b.cols - 1) * sp, h = 2 * m + (b.rows - 1) * sp;
      if (x > pad && x + w > W - pad) { y += rowH + gap; x = pad; rowH = 0; rows.push([]); }
      const p = { ...b, x, y, w, h };
      out.push(p); rows[rows.length - 1].push(p);
      x += w + gap; rowH = Math.max(rowH, h);
    }
    return { ok: y + rowH <= H - pad && out.every((p) => p.w <= W - 2 * pad), out, rows, bottom: y + rowH, m };
  };
  let lo = 2, hi = 200;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (tryPack(mid).ok) lo = mid; else hi = mid; }
  const sp = lo, P = tryPack(sp);
  // centre each row, then the whole block
  for (const row of P.rows) {
    if (!row.length) continue;
    const last = row[row.length - 1], shift = (W - pad - (last.x + last.w)) / 2;
    for (const p of row) p.x += shift;
  }
  const dy = (H - pad - P.bottom) / 2;
  for (const p of P.out) p.y += dy;
  return { beds: P.out, sp, m: P.m };
}

export default function BooksField({ href }: { href: string }) {
  const en = useLocale() === 'en';
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ bg: HTMLCanvasElement; trees: Tree[]; W: number; H: number; dpr: number } | null>(null);
  const hoverRef = useRef<string | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const [tip, setTip] = useState<{ t: Tree; W: number; H: number } | null>(null);
  const [svg, setSvg] = useState<string | null>(null);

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
      const { beds, sp, m } = pack(W, H);
      const Rmax = sp * 0.62;
      const bg = makeCanvas(Math.round(W * dpr), Math.round(H * dpr));
      const g = bg.getContext('2d') as CanvasRenderingContext2D;
      g.scale(dpr, dpr);
      g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
      const r = mulberry(7);
      if (!vec) for (let i = 0; i < W * H * 0.01; i++) { g.fillStyle = `hsla(35 30% ${r() < 0.5 ? 70 : 98}% / ${0.25 + r() * 0.3})`; g.fillRect(r() * W, r() * H, 1, 1); }
      const lineC = 'hsla(30 22% 45% / 0.2)', dotC = 'hsla(30 20% 40% / 0.4)';
      for (const b of beds) { // each bed: its own little planting grid, drawn by hand
        for (let c = 0; c < b.cols; c++) { const x = b.x + m + c * sp; stroke(g, x + jit(r, 0.8), b.y + m * 0.4, x + jit(r, 0.8), b.y + b.h - m * 0.4, 0.7, r, lineC); }
        for (let k = 0; k < b.rows; k++) { const y = b.y + m + k * sp; stroke(g, b.x + m * 0.4, y + jit(r, 0.8), b.x + b.w - m * 0.4, y + jit(r, 0.8), 0.7, r, lineC); }
        for (let c = 0; c < b.cols; c++) for (let k = 0; k < b.rows; k++) dab(g, b.x + m + c * sp, b.y + m + k * sp, Math.max(0.8, sp * 0.05), r, dotC);
      }
      const total = beds.reduce((a, b) => a + b.books.length, 0), step = 3.2 / total;
      let n = 0;
      const trees: Tree[] = [];
      for (const b of beds) b.books.forEach((book, i) => {
        const R = radiusFor(daysOn(book), Rmax);
        const s = sprite(b.genre, [book.category, ...book.also].filter((k) => k !== b.genre), book.status, R, hash(book.title + b.genre), dpr);
        trees.push({ book, R, x: b.x + m + (i % b.cols) * sp, y: b.y + m + Math.floor(i / b.cols) * sp, spr: s.c, half: s.half, delay: 0.2 + n++ * step });
      });
      state.current = { bg, trees, W, H, dpr };
      if (vec) {
        const v = new VecCanvas(W, H), vg = v.getContext();
        vg.drawImage(bg, 0, 0, W, H);
        for (const t of trees) vg.drawImage(t.spr, t.x - t.half, t.y - t.half, t.half * 2, t.half * 2);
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
      ctx.drawImage(S.bg, 0, 0);
      const hv = hoverRef.current;
      for (const p of S.trees) {
        const k = Math.max(0, Math.min(1, (t - p.delay) / 0.9));
        if (k <= 0) continue;
        const e = 1 - (1 - k) ** 3, rot = (1 - e) * -0.5, sc = 0.25 + 0.75 * e;
        ctx.globalAlpha = (hv && hv !== p.book.title ? 0.28 : 1) * Math.min(1, k * 2);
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
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { threshold: 0.15 });
    io.observe(wrap);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(timer); };
  }, []);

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

  const legend = useMemo(() => BEDS.map((b) => b.genre), []);

  return (
    <div className="grid min-w-0 gap-4">
      <div
        ref={wrapRef}
        className="relative aspect-square w-full overflow-visible md:aspect-[16/6.5]"
        onPointerMove={(e) => { if (e.pointerType === 'mouse') pick(e.clientX, e.clientY, false); }}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') pick(e.clientX, e.clientY, true); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') leave(); }}
      >
        {svg && <div aria-hidden className="absolute inset-0 overflow-hidden rounded-media [&>svg]:block [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />}
        <canvas
          ref={cvRef}
          role="img"
          aria-label={en ? `My reading list as a garden: ${BOOKS.length} books, one tree each, in ${BEDS.length} beds by genre.` : `読書リストを庭として：${BOOKS.length}冊を1冊1本の木で、ジャンルごとの ${BEDS.length} の区画に。`}
          className={`absolute inset-0 h-full w-full touch-manipulation select-none rounded-media [-webkit-tap-highlight-color:transparent] ${svg ? 'opacity-0' : ''}`}
          style={{ background: PAPER }}
        />
        {tip && (() => {
          const { t, W, H } = tip, b = t.book, cw = Math.min(240, W - 8);
          const left = Math.max(4, Math.min(W - cw - 4, t.x - cw / 2));
          const above = t.y - t.R > H * 0.45;
          const et = en ? EN_TITLES[b.title] : undefined;
          const label = et?.kind === 'original' ? 'Original title' : et?.kind === 'english-edition' ? 'Published in English as' : et?.kind === 'translated' ? 'Title translated by me' : null;
          const genres = [b.category, ...b.also].map((k) => (en ? GENRES[k].en : GENRES[k].jp)).join(' · ');
          return (
            <div role="status" className="pointer-events-none absolute z-10 rounded-[14px] border border-[#e3d9c6] bg-[#fffaf0]/95 px-3.5 py-2.5 shadow-[0_6px_24px_rgba(80,60,30,0.14)]"
              style={{ left, top: above ? t.y - t.R - 6 : t.y + t.R + 6, width: cw, transform: above ? 'translateY(-100%)' : 'none' }}>
              <p className="text-[15px] font-medium leading-[1.45] text-ink">{b.title}</p>
              {et?.en && <p className="text-[14px] leading-[1.45] text-ink-secondary">{label && <span className="text-ink-tertiary">{label}: </span>}<i>{et.en}</i></p>}
              <p className="text-[14px] text-ink-secondary">{b.author}</p>
              <p className="mt-1 text-[14px] text-ink-secondary">{genres} · {en ? STATUS[b.status].en : STATUS[b.status].jp}</p>
            </div>
          );
        })()}
      </div>

      <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <ul className="flex min-w-0 flex-wrap gap-y-2" aria-label={en ? 'Genres' : 'ジャンル'}>
          {legend.map((k) => (
            <li key={k} className="grid w-[68px] justify-items-center gap-0.5 text-center">
              <Mini genre={k} days={MAX_DAYS} Rmax={18} size={40} label={GENRES[k].en} />
              <span className="text-[14px] leading-tight text-ink-secondary">{en ? GENRES[k].en : GENRES[k].jp}</span>
            </li>
          ))}
        </ul>
        <a href={href} className="shrink-0 text-[14px] text-ink-secondary underline decoration-line-section underline-offset-4 hover:text-ink">
          {en ? `Reading is a forest — ${BOOKS.length} books, how to read it →` : `読書は森 — ${BOOKS.length}冊の読み方 →`}
        </a>
      </div>
    </div>
  );
}
