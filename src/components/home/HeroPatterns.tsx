'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslations } from 'next-intl';
import { useBodyFont } from '@/src/hooks/useFonts';
import { mountHeroPatterns, HERO_PATTERN_IDS } from './heroPatterns/engine';

/**
 * The home hero's moving area: slime-mold particles spread under the headline, fill the area,
 * then settle into a Japanese pattern. Clicking the area changes the pattern.
 *
 * "What's this?" is one pill that grows into a card where it stands. The card closes only with
 * the close button (or Esc), so people can keep clicking the area while they read; the pattern's
 * name, its one-line note and the count update as they do. The pill belongs to the hero: it sits
 * at the area's lower-right, never below the bottom of the screen, and hides when the hero is
 * out of view.
 */

const TOTAL = HERO_PATTERN_IDS.length;

function Glyph() {
  return (
    <span aria-hidden="true" className="inline-grid h-[22px] w-[22px] flex-none place-items-center rounded-full border-[1.25px] border-ink text-[12px] font-medium leading-none">
      ?
    </span>
  );
}

const STEP_ICONS = [
  <svg key="spread" viewBox="0 0 60 44" aria-hidden="true" className="h-11 w-full">
    <g className="fill-ink">
      {[[12, 30], [18, 22], [24, 27], [30, 18], [22, 14], [34, 26], [40, 20], [28, 33], [46, 28], [15, 15]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} />
      ))}
    </g>
  </svg>,
  <svg key="fill" viewBox="0 0 60 44" aria-hidden="true" className="h-11 w-full">
    <g fill="none" className="stroke-ink" strokeWidth={1}>
      <path d="M10 12 L22 18 L34 10 L48 16 M22 18 L20 30 L32 34 L34 22 L48 16 L50 30 L32 34 M34 22 L22 18 M10 12 L8 26 L20 30 M50 30 L44 38" />
    </g>
    <g className="fill-ink">
      {[[22, 18], [34, 22], [48, 16], [20, 30], [32, 34], [50, 30], [10, 12], [34, 10]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} />
      ))}
    </g>
  </svg>,
  <svg key="pattern" viewBox="0 0 60 44" aria-hidden="true" className="h-11 w-full">
    <path fill="none" className="stroke-ink" strokeWidth={1.1} d="M30 6 L30 38 M16 14 L44 30 M44 14 L16 30 M16 14 L30 6 L44 14 L44 30 L30 38 L16 30 Z" />
  </svg>,
];

export default function HeroPatterns() {
  const t = useTranslations('heroPatterns');
  const { getBodyFontClass } = useBodyFont();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const morphRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<{ next: () => void; destroy: () => void } | null>(null);
  const reduceRef = useRef(false);

  const [phase, setPhase] = useState(1);
  const [patternId, setPatternId] = useState('asanoha');
  const [seen, setSeen] = useState<Set<string>>(() => new Set(['asanoha']));
  const [open, setOpen] = useState(false);
  const [flash, setFlash] = useState(false);
  const [place, setPlace] = useState({ right: 16, bottom: 16, inView: false });

  // the particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    reduceRef.current = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const engine = mountHeroPatterns(canvas, {
      onPhase: (p: number) => setPhase(p),
      onPattern: (id: string) => {
        setPatternId(id);
        setSeen((s) => (s.has(id) ? s : new Set(s).add(id)));
      },
    });
    engineRef.current = engine;
    return () => engine.destroy();
  }, []);

  // the pill stays with the hero's lower-right corner, but never below the bottom of the screen.
  // When the card is open and there is not enough room above that corner, the card moves down to make room.
  const openRef = useRef(false);
  const updatePlaceRef = useRef<() => void>(() => {});
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const c = canvasRef.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      const vh = window.innerHeight, vw = window.innerWidth, header = 80;
      let bottom = Math.max(16, vh - Math.min(r.bottom - 8, vh - 16));
      if (openRef.current && cardRef.current) {
        const need = Math.min(cardRef.current.scrollHeight + 2, vh - header - 24);
        if (vh - bottom - header < need) bottom = Math.max(16, vh - header - 8 - need);
      }
      setPlace({ right: Math.max(16, vw - r.right), bottom, inView: r.top < vh - 80 && r.bottom > 120 });
    };
    updatePlaceRef.current = update;
    const onMove = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onMove); window.removeEventListener('resize', onMove); };
  }, []);
  // runs inside the commit, so the open/close animation measures the card where it will settle
  useLayoutEffect(() => { openRef.current = open; updatePlaceRef.current(); }, [open]);

  // the pill grows into the card where it stands, and folds back
  const morphTo = useCallback((next: boolean) => {
    const el = morphRef.current;
    if (!el) return;
    const first = el.getBoundingClientRect();
    flushSync(() => setOpen(next));
    const last = el.getBoundingClientRect();
    if (!reduceRef.current && el.animate) {
      el.animate(
        [
          { width: `${first.width}px`, height: `${first.height}px`, borderRadius: next ? '999px' : '16px' },
          { width: `${last.width}px`, height: `${last.height}px`, borderRadius: next ? '16px' : '999px' },
        ],
        { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
      if (next) cardRef.current?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: 300 });
    }
    (next ? cardRef.current : pillRef.current)?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') morphTo(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, morphTo]);

  // a short, soft highlight when the pattern changes while the card is open
  useEffect(() => {
    if (!open || reduceRef.current) return;
    setFlash(true);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setFlash(false)));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patternId]);

  const name = t(`patterns.${patternId}.name`);
  // hidden (state kept) whenever the hero is out of view; the pill arrives once the pattern begins
  const shown = place.inView && (phase >= 3 || open);

  return (
    <>
      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-label={t('canvasLabel')}
        onClick={() => engineRef.current?.next()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); engineRef.current?.next(); }
        }}
        className="block aspect-[16/6.5] w-full max-w-full cursor-pointer rounded-media focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      />

      <div
        ref={morphRef}
        style={{
          right: place.right,
          bottom: place.bottom,
          borderRadius: open ? 16 : 999,
          width: open ? 'min(340px, calc(100vw - 32px))' : undefined,
          // keep the card below the site header; it scrolls inside when the screen is short
          maxHeight: open ? `calc(100dvh - ${place.bottom}px - var(--site-header-height, 88px) - 8px)` : undefined,
          overflowY: open ? 'auto' : undefined,
        }}
        className={`fixed z-30 overflow-hidden border border-line-subtle bg-surface-raised text-ink shadow-[0_10px_30px_rgba(17,20,22,0.10),0_1px_2px_rgba(17,20,22,0.06)] transition-opacity duration-200 motion-reduce:transition-none ${getBodyFontClass()} ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        {!open && (
          <button
            ref={pillRef}
            type="button"
            aria-expanded={false}
            aria-controls="hero-patterns-card"
            onClick={() => morphTo(true)}
            className="inline-flex items-center gap-[9px] whitespace-nowrap rounded-full py-2 pl-[9px] pr-[15px] text-body-sm hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
          >
            <Glyph />
            {t('label')}
          </button>
        )}
        {open && (
          <div
            ref={cardRef}
            id="hero-patterns-card"
            role="region"
            aria-labelledby="hero-patterns-title"
            tabIndex={-1}
            className="grid gap-3 p-4 text-body-sm outline-none"
          >
            <div className="flex items-center gap-[9px]">
              <Glyph />
              <h2 id="hero-patterns-title" className="flex-1 text-body font-medium">{t('title')}</h2>
              <button
                type="button"
                aria-label={t('close')}
                onClick={() => morphTo(false)}
                className="-my-1.5 -mr-2 grid h-9 w-9 place-items-center rounded-full text-lg text-ink-tertiary hover:bg-surface-muted hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
              >
                ×
              </button>
            </div>
            <p>{t('body')}</p>
            <div className="grid grid-cols-3 gap-2">
              {[t('step1'), t('step2'), t('step3')].map((label, i) => (
                <figure key={label} className={`m-0 grid justify-items-center gap-1 ${phase === i + 1 ? 'text-ink' : 'text-ink-tertiary'}`}>
                  <span className={`w-full rounded-lg bg-surface ${phase === i + 1 ? 'outline outline-1 outline-ink' : ''}`}>{STEP_ICONS[i]}</span>
                  <figcaption>{label}</figcaption>
                </figure>
              ))}
            </div>
            <p
              aria-live="polite"
              className={`-mx-2.5 grid gap-1 rounded-lg px-2.5 py-2 ${flash ? 'bg-surface-muted' : 'bg-transparent transition-colors duration-700'}`}
            >
              <b className="font-medium">{t('now', { name })}</b>
              <span>{t(`patterns.${patternId}.desc`)}</span>
              <span className="text-ink-tertiary">{seen.size > 1 ? t('seen', { n: seen.size, total: TOTAL }) : t('act')}</span>
            </p>
            <p className="border-t border-line-subtle pt-2.5 text-ink-tertiary">{t('foot')}</p>
          </div>
        )}
      </div>
    </>
  );
}
