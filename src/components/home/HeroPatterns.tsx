'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslations } from 'next-intl';
import { useBodyFont } from '@/src/hooks/useFonts';
import { mountHeroPatterns, drawSpecimen, HERO_PATTERN_IDS } from './heroPatterns/engine';

/**
 * The home hero's moving area: slime-mold particles spread under the headline, fill the area,
 * then settle into a Japanese pattern. Clicking the area changes the pattern.
 *
 * "What's this?" is one pill that grows into a card where it stands. The card closes only with
 * the close button (or Esc), so people can keep clicking the area while they read; the pattern's
 * name, its one-line note and the count update as they do. The pill belongs to the hero: it sits
 * in the area's top-right corner (where an info mark sits on images and maps) and scrolls with the page.
 */

const TOTAL = HERO_PATTERN_IDS.length;

/** The current pattern as a small cut stencil (katagami): white pattern on black, register holes in the corners. */
function Specimen({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawSpecimen(ref.current, id, 40); }, [id]);
  return <canvas ref={ref} aria-hidden="true" className="h-10 w-10 flex-none rounded-[1px]" />;
}

function Glyph() {
  return (
    <span aria-hidden="true" className="inline-grid h-[22px] w-[22px] flex-none place-items-center rounded-full border-[1.25px] border-ink text-[12px] font-medium leading-none">
      ?
    </span>
  );
}

const STEP_ICONS = [
  <svg key="spread" viewBox="0 0 60 44" aria-hidden="true" className="h-full w-full">
    <g className="fill-ink">
      {[[12, 30], [18, 22], [24, 27], [30, 18], [22, 14], [34, 26], [40, 20], [28, 33], [46, 28], [15, 15]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} />
      ))}
    </g>
  </svg>,
  <svg key="fill" viewBox="0 0 60 44" aria-hidden="true" className="h-full w-full">
    <g fill="none" className="stroke-ink" strokeWidth={1}>
      <path d="M10 12 L22 18 L34 10 L48 16 M22 18 L20 30 L32 34 L34 22 L48 16 L50 30 L32 34 M34 22 L22 18 M10 12 L8 26 L20 30 M50 30 L44 38" />
    </g>
    <g className="fill-ink">
      {[[22, 18], [34, 22], [48, 16], [20, 30], [32, 34], [50, 30], [10, 12], [34, 10]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} />
      ))}
    </g>
  </svg>,
  <svg key="pattern" viewBox="0 0 60 44" aria-hidden="true" className="h-full w-full">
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

  // Phones, and screens too short for a floating card (landscape): the card opens in the page,
  // under the area, so the area stays in view above it. Elsewhere it grows from the button in place.
  const [inline, setInline] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (max-height: 640px)');
    const on = () => setInline(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // the pill grows into the card where it stands, and folds back
  const morphTo = useCallback((next: boolean) => {
    if (inline) {
      flushSync(() => setOpen(next));
      if (next) {
        const card = cardRef.current;
        if (card) {
          if (!reduceRef.current) card.animate?.([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
          card.focus({ preventScroll: true });
          // People open this to read about the pattern while looking at it, so the pattern stays whole on screen:
          // the area's top goes just under the header (only as far as needed), the card below it shows what fits.
          const area = canvasRef.current?.getBoundingClientRect();
          const header = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
          if (area) {
            const toTop = area.top - header - 8;                       // > 0: room above the area that could show more card
            const cardBottom = card.getBoundingClientRect().bottom;
            const needed = Math.min(toTop, Math.max(0, cardBottom - window.innerHeight + 16));
            const delta = toTop < 0 ? toTop : needed;                    // area partly under the header: bring it fully into view
            if (Math.abs(delta) > 4) window.scrollBy({ top: delta, behavior: reduceRef.current ? 'auto' : 'smooth' });
          }
        }
      } else pillRef.current?.focus({ preventScroll: true });
      return;
    }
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
  }, [inline]);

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
  // the pill arrives once the pattern begins
  const shown = phase >= 3 || open;
  const surface = 'border border-line-subtle bg-surface-raised text-ink shadow-[0_10px_30px_rgba(17,20,22,0.10),0_1px_2px_rgba(17,20,22,0.06)]';

  // the card's content: the same on every screen
  const card = (
    <div
      ref={cardRef}
      id="hero-patterns-card"
      role="region"
      aria-labelledby="hero-patterns-title"
      tabIndex={-1}
      className="grid scroll-mb-4 scroll-mt-24 gap-2.5 p-4 text-body-sm outline-none"
    >
      <div className="flex items-center gap-[9px]">
        <Glyph />
        <h2 id="hero-patterns-title" className="flex-1 text-body font-medium">{t('title')}</h2>
        <button
          type="button"
          aria-label={t('close')}
          onClick={() => morphTo(false)}
          className="-my-2.5 -mr-3 grid h-11 w-11 place-items-center rounded-full text-lg text-ink-tertiary hover:bg-surface-muted hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
        >
          ×
        </button>
      </div>
      <p>{t('body')}</p>
      {/* Type, by role: pattern name 24 > title 18 > body 15 > mono labels 12 > note 11.
          Fira Mono looks larger than its size (wide letters, tall x-height), so it is set a step smaller than the sans. */}
      {/* the three stages as one line (the sentence above already explains them) */}
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-fira-mono text-[11px] leading-4">
        {[t('step1'), t('step2'), t('step3')].map((label, i) => (
          <li key={label} className="contents">
            {i > 0 && <span aria-hidden="true" className="text-ink-tertiary opacity-60">→</span>}
            {/* the current stage is shown by fading the others, not by a border (a border reads as a button) */}
            <span aria-current={phase === i + 1 ? 'step' : undefined} className={`inline-flex items-center gap-1 ${phase === i + 1 ? 'text-ink' : 'text-ink-tertiary'}`}>
              <span className={`inline-block h-3.5 w-5 ${phase === i + 1 ? '' : 'opacity-40'}`}>{STEP_ICONS[i]}</span>
              {label}
            </span>
          </li>
        ))}
      </ol>
      <div
        aria-live="polite"
        className={`-mx-2.5 grid gap-2 rounded-lg px-2.5 py-2 ${flash ? 'bg-surface-muted' : 'bg-transparent transition-colors duration-700'}`}
      >
        <div className="flex items-center gap-3">
          <Specimen id={patternId} />
          <div className="grid min-w-0">
            <span className="font-fira-mono text-[12px] leading-4 text-ink-tertiary">{t('nowLabel')}</span>
            <b className="text-title font-medium [overflow-wrap:anywhere]">{name}</b>
          </div>
        </div>
        <p>{t(`patterns.${patternId}.desc`)}</p>
        {/* the one action on the card, set apart from the information around it (filled, not outlined).
            Tapping the area does the same; the note beside it says so until the count takes over. */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button
            type="button"
            onClick={() => engineRef.current?.next()}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink pl-4 pr-5 text-body-sm font-medium text-surface-raised hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink touch-manipulation [-webkit-tap-highlight-color:transparent]"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
              <path d="M12.5 1.8v2.9H9.6" />
            </svg>
            {t('another')}
          </button>
          <p data-hero-seen className="font-fira-mono text-[12px] leading-5 text-ink-tertiary">{seen.size > 1 ? t('seen', { n: seen.size, total: TOTAL }) : t('orArea')}</p>
        </div>
      </div>
      <p className="border-t border-line-subtle pt-2 font-fira-mono text-[11px] leading-[1.6] text-ink-tertiary">{t('foot')}</p>
    </div>
  );

  return (
    <div className={getBodyFontClass()}>
      <div className="relative">
        <canvas
          ref={canvasRef}
          role="button"
          tabIndex={0}
          aria-label={t('canvasLabel')}
          onClick={() => engineRef.current?.next()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); engineRef.current?.next(); }
          }}
          // touch: no tap highlight, no text selection on a long press, no double-tap zoom delay
          className="block aspect-square md:aspect-[16/6.5] max-h-[calc(100dvh-var(--site-header-height,4.5rem)-1.5rem)] w-full max-w-full cursor-pointer touch-manipulation select-none rounded-media [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        />

        {/* the button in the area's corner; on a large screen it is also the card, grown in place */}
        {!(inline && open) && (
          <div
            ref={morphRef}
            style={{ borderRadius: open ? 16 : 999, width: open ? 'min(340px, calc(100vw - 32px))' : undefined }}
            className={`absolute right-2 top-2 z-20 overflow-hidden ${surface} transition-opacity duration-200 motion-reduce:transition-none ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          >
            {!open && (
              <button
                ref={pillRef}
                type="button"
                aria-expanded={false}
                aria-controls="hero-patterns-card"
                aria-label={t('label')}
                title={t('label')}
                onClick={() => morphTo(true)}
                className="grid h-11 w-11 place-items-center rounded-full text-[16px] font-medium leading-none hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
              >
                {/* closed: the ? alone, no ring (the round button is already the frame) and no words (the name is still read out) */}
                <span aria-hidden="true">?</span>
              </button>
            )}
            {open && card}
          </div>
        )}
      </div>

      {/* phones and short screens: the card in the page under the area, so the area stays in view */}
      {inline && open && <div className={`ml-auto mt-3 max-w-[560px] rounded-2xl ${surface}`}>{card}</div>}
    </div>
  );
}
