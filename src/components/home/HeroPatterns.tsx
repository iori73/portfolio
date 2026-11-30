'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { useTranslations } from 'next-intl';
import { useBodyFont } from '@/src/hooks/useFonts';
import { mountHeroPatterns, drawSpecimen, HERO_PATTERN_IDS } from './heroPatterns/engine';
import HeroStory from './HeroStory';

/**
 * The home hero's moving area: slime-mold particles spread under the headline, fill the area,
 * then settle into a Japanese pattern. Clicking the area changes the pattern.
 *
 * "What's this?" is one pill that grows into a card where it stands. The card closes only with
 * the close button (or Esc), so people can keep clicking the area while they read; the pattern's
 * name, its one-line note and the count update as they do. The pill belongs to the hero: it sits
 * in the area's top-right corner (where an info mark sits on images and maps) and scrolls with the page.
 *
 * Proposal under review (open the page with ?explainer=window): the "?" dims the whole screen like an
 * onboarding spotlight, leaving a round window (marumado) over the pattern, and the same text is set in
 * white on the dimmed screen beside the window (below it on phones). Clicking inside the window still
 * changes the pattern; × or Esc closes it.
 */

const TOTAL = HERO_PATTERN_IDS.length;
// a soft edge on all four sides (two gradients, intersected): solid inside, clear at the border, over 56px
const FEATHER = 'linear-gradient(to right, transparent, #000 56px, #000 calc(100% - 56px), transparent), linear-gradient(to bottom, transparent, #000 56px, #000 calc(100% - 56px), transparent)';

/** The current pattern as a small cut stencil (katagami): white pattern on black, register holes in the corners. */
function Specimen({ id, onDark = false }: { id: string; onDark?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawSpecimen(ref.current, id, 40); }, [id]);
  return <canvas ref={ref} aria-hidden="true" className={`h-10 w-10 flex-none rounded-[1px] ${onDark ? 'ring-1 ring-white/30' : ''}`} />;
}

/** The stencil at a given size (the window's text uses it larger). */
function BigSpecimen({ id, size }: { id: string; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawSpecimen(ref.current, id, size); }, [id, size]);
  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size }} className="flex-none rounded-[1px] ring-1 ring-white/30" />;
}

function Glyph() {
  return (
    <span aria-hidden="true" className="inline-grid h-[22px] w-[22px] flex-none place-items-center rounded-full border-[1.25px] border-current text-[12px] font-medium leading-none">
      ?
    </span>
  );
}

const STEP_ICONS = [
  <svg key="spread" viewBox="0 0 60 44" aria-hidden="true" className="h-full w-full">
    <g className="fill-current">
      {[[12, 30], [18, 22], [24, 27], [30, 18], [22, 14], [34, 26], [40, 20], [28, 33], [46, 28], [15, 15]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} />
      ))}
    </g>
  </svg>,
  <svg key="fill" viewBox="0 0 60 44" aria-hidden="true" className="h-full w-full">
    <g fill="none" className="stroke-current" strokeWidth={1}>
      <path d="M10 12 L22 18 L34 10 L48 16 M22 18 L20 30 L32 34 L34 22 L48 16 L50 30 L32 34 M34 22 L22 18 M10 12 L8 26 L20 30 M50 30 L44 38" />
    </g>
    <g className="fill-current">
      {[[22, 18], [34, 22], [48, 16], [20, 30], [32, 34], [50, 30], [10, 12], [34, 10]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} />
      ))}
    </g>
  </svg>,
  <svg key="pattern" viewBox="0 0 60 44" aria-hidden="true" className="h-full w-full">
    <path fill="none" className="stroke-current" strokeWidth={1.1} d="M30 6 L30 38 M16 14 L44 30 M44 14 L16 30 M16 14 L30 6 L44 14 L44 30 L30 38 L16 30 Z" />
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

  // Proposal: the round window (?explainer=window). Read once on the client, so the default stays the card.
  // Second proposal: a product-page sheet (?explainer=apple), see HeroStory.
  const [windowMode, setWindowMode] = useState(false);
  const [storyMode, setStoryMode] = useState(false);
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('explainer');
    setWindowMode(v === 'window');
    setStoryMode(v === 'apple');
  }, []);
  const closeStory = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => pillRef.current?.focus({ preventScroll: true }));
  }, []);
  type Geo = { vw: number; vh: number; cx: number; cy: number; r: number; side: boolean; left: number; top: number; width: number; maxH: number; pad: number };
  const [geo, setGeo] = useState<Geo | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // where the window and the text go, from where the area is on screen
  const measure = useCallback(() => {
    const a = canvasRef.current?.getBoundingClientRect();
    if (!a) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const header = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
    // wide areas: the window at the area's left end, the text in the room to its right
    // (layout from the owner's Figma 542:2870: the text block starts 65px right of the window,
    // its top on the area's top, up to 670px wide, and may run a little past the area's right edge)
    const dSide = a.height - 32;
    const leftSide = a.left + dSide + 65;
    const widthSide = Math.min(670, vw - leftSide - 24);
    // side by side only with room for the text at its full width (the three stages on one line) and its height
    // within the screen; otherwise (tablets) the phone layout: the text on a band below the area
    if (a.width > a.height * 1.6 && widthSide >= 520 && vh - Math.max(header + 24, a.top) >= 460) {
      setGeo({ vw, vh, cx: a.left + dSide / 2, cy: a.top + a.height / 2, r: dSide / 2, side: true, left: leftSide, top: Math.max(header + 24, a.top), width: widthSide, maxH: vh - Math.max(header + 24, a.top) - 16, pad: 0 });
    } else {
      // phones: the window in the area, the text below it
      const d = Math.min(a.width, a.height) - 32;
      // the text sits on its own darker, blurred band (full width, to the bottom), because the page below the area
      // (the Work heading, thumbnails) would otherwise show through the dim behind the white text
      const top = a.bottom;
      setGeo({ vw, vh, cx: a.left + a.width / 2, cy: a.top + a.height / 2, r: d / 2, side: false, left: 0, top, width: vw, maxH: vh - top, pad: a.left });
    }
  }, []);

  const openWindow = useCallback((next: boolean) => {
    const root = document.documentElement;
    if (!next) {
      setOpen(false);
      setGeo(null);
      root.style.overflow = '';
      requestAnimationFrame(() => pillRef.current?.focus({ preventScroll: true }));
      return;
    }
    // bring the whole area into view first (under the header), then hold the page still while the window is open
    const a = canvasRef.current?.getBoundingClientRect();
    const header = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
    if (a) {
      // the same test as measure(): side by side keeps the area centred; the band layout brings it up under the header
      const wTop = Math.max(header + 24, header + Math.max(8, (window.innerHeight - header - a.height) / 2));
      const wide = a.width > a.height * 1.6 && Math.min(670, window.innerWidth - (a.left + a.height - 32 + 65) - 24) >= 520 && window.innerHeight - wTop >= 460;
      const target = wide ? header + Math.max(8, (window.innerHeight - header - a.height) / 2) : header + 8;
      const delta = a.top - target;
      if (Math.abs(delta) > 2) window.scrollBy({ top: delta, behavior: 'auto' });
    }
    root.style.overflow = 'hidden';
    flushSync(() => setOpen(true));
    measure();
  }, [measure]);

  useEffect(() => {
    if (!windowMode || !open) return;
    // the page is held still, but if anything still moves it (a script, the phone's toolbar), the window follows the area
    const on = () => measure();
    window.addEventListener('resize', on);
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('resize', on); window.removeEventListener('scroll', on); };
  }, [windowMode, open, measure]);

  // when the window opens: fade in (unless motion is reduced) and move focus to the text
  const geoReady = geo !== null;
  useEffect(() => {
    if (!windowMode || !open || !geoReady) return;
    // Fade the dim and the text box each on its own, never their shared parent: while a parent is semi-transparent,
    // Chrome lets the blur see only the dim (not the page), so the box showed as a darker card until the fade ended.
    if (!reduceRef.current) {
      const fade = { duration: 240, easing: 'ease-out' } as const;
      overlayRef.current?.querySelectorAll<HTMLElement | SVGElement>('[data-hero-fade]').forEach((el) => el.animate?.([{ opacity: 0 }, { opacity: 1 }], fade));
    }
    cardRef.current?.focus({ preventScroll: true });
  }, [windowMode, open, geoReady]);

  // never leave the page locked if the component goes away while open
  useEffect(() => () => { document.documentElement.style.overflow = ''; }, []);

  // keep Tab inside the text while the window is open (it is a modal dialog)
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const items = [...dialogRef.current.querySelectorAll<HTMLElement>('button')];
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === cardRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  useEffect(() => {
    if (!open || storyMode) return;   // the sheet handles its own Esc
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') (windowMode ? openWindow : morphTo)(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, morphTo, windowMode, openWindow, storyMode]);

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

  // the card's content: the same on every screen. "light" is the card; "dark" is white text on the dimmed screen.
  const renderCard = (tone: 'light' | 'dark', big = false) => {
    const d = tone === 'dark';
    const c = {
      ink: d ? 'text-white' : 'text-ink',
      muted: d ? 'text-white/70' : 'text-ink-tertiary',
      note: d ? 'text-white/65' : 'text-ink-tertiary',
      rule: d ? 'border-white/20' : 'border-line-subtle',
      focus: d ? 'focus-visible:outline-white' : 'focus-visible:outline-ink',
    };
    return (
      <div
        ref={cardRef}
        id="hero-patterns-card"
        role={d ? undefined : 'region'}
        aria-labelledby={d ? undefined : 'hero-patterns-title'}
        tabIndex={-1}
        className={`grid scroll-mb-4 scroll-mt-24 outline-none ${d ? `gap-3 ${big ? 'text-body' : 'text-body-sm'} text-white` : 'gap-2.5 p-4 text-body-sm'}`}
      >
        <div className="flex items-center gap-[9px]">
          <Glyph />
          <h2 id="hero-patterns-title" className={`flex-1 font-medium ${big ? 'text-[20px] leading-7' : 'text-body'}`}>{t('title')}</h2>
          <button
            type="button"
            aria-label={t('close')}
            onClick={() => (d ? openWindow : morphTo)(false)}
            className={d
              ? `grid h-11 w-11 place-items-center rounded-full bg-white/[0.12] text-xl text-white/90 hover:bg-white/25 focus-visible:outline focus-visible:outline-2 ${c.focus}`
              : `-my-2.5 -mr-3 grid h-11 w-11 place-items-center rounded-full text-lg text-ink-tertiary hover:bg-surface-muted hover:text-ink focus-visible:outline focus-visible:outline-2 ${c.focus}`}
          >
            ×
          </button>
        </div>
        <p className={d ? 'text-white/[0.92]' : ''}>{t('body')}</p>
        {/* Type, by role: pattern name 24 > title 18 > body 15 > mono labels 12 > note 11.
            Fira Mono looks larger than its size (wide letters, tall x-height), so it is set a step smaller than the sans. */}
        {/* the three stages as one line (the sentence above already explains them) */}
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-fira-mono text-[11px] leading-4">
          {[t('step1'), t('step2'), t('step3')].map((label, i) => (
            <li key={label} className="contents">
              {i > 0 && <span aria-hidden="true" className={`${c.muted} opacity-60`}>→</span>}
              {/* the current stage is shown by fading the others, not by a border (a border reads as a button) */}
              <span aria-current={phase === i + 1 ? 'step' : undefined} className={`inline-flex items-center gap-1 ${phase === i + 1 ? c.ink : c.muted}`}>
                <span className={`inline-block h-3.5 w-5 ${c.ink} ${phase === i + 1 ? '' : 'opacity-40'}`}>{STEP_ICONS[i]}</span>
                {label}
              </span>
            </li>
          ))}
        </ol>
        <div
          aria-live="polite"
          className={`-mx-2.5 grid gap-2 rounded-lg px-2.5 py-2 ${flash ? (d ? 'bg-white/10' : 'bg-surface-muted') : 'bg-transparent transition-colors duration-700'}`}
        >
          <div className="flex items-center gap-3">
            <Specimen id={patternId} onDark={d} />
            <div className="grid min-w-0">
              <span className={`font-fira-mono text-[12px] leading-4 ${c.muted}`}>{t('nowLabel')}</span>
              <b className={`font-medium [overflow-wrap:anywhere] ${big ? 'text-[28px] leading-9' : 'text-title'}`}>{name}</b>
            </div>
          </div>
          <p className={d ? 'text-white/[0.92]' : ''}>{t(`patterns.${patternId}.desc`)}</p>
          {/* the one action on the card, set apart from the information around it (filled, not outlined).
              Tapping the area does the same; the note beside it says so until the count takes over. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={() => engineRef.current?.next()}
              className={`inline-flex h-11 items-center gap-2 rounded-full pl-4 pr-5 text-body-sm font-medium hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${c.focus} touch-manipulation [-webkit-tap-highlight-color:transparent] ${d ? 'bg-white text-ink' : 'bg-ink text-surface-raised'}`}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
                <path d="M12.5 1.8v2.9H9.6" />
              </svg>
              {t('another')}
            </button>
            <p data-hero-seen className={`font-fira-mono text-[12px] leading-5 ${c.muted}`}>{seen.size > 1 ? t('seen', { n: seen.size, total: TOTAL }) : t(d ? 'orCircle' : 'orArea')}</p>
          </div>
        </div>
        <p className={`border-t ${c.rule} pt-2 font-fira-mono text-[11px] leading-[1.6] ${c.note}`}>{t('foot')}</p>
      </div>
    );
  };
  const card = renderCard('light');

  // The text beside the round window (owner's Figma 542:2870): title and one sentence; the three stages as
  // labelled round icons; the stencil large with the name and the note beside it; a quiet pill button; the source.
  // Contrast on the dim (about #3C3D3D): white 92% body about 10:1; 70% labels about 6:1; the button's white text on
  // its 22% white fill about 5.6:1 (the Figma's 50% fill gave about 2.7:1, too low for text).
  const renderWindowText = (side: boolean) => (
    <div ref={cardRef} id="hero-patterns-card" tabIndex={-1} className="grid gap-6 text-white outline-none">
      <div className="grid gap-2">
        <div className={`flex items-center gap-2.5 ${side ? '' : 'pr-12'}`}>
          <Glyph />
          <h2 id="hero-patterns-title" className="text-[20px] font-medium leading-[1.5]">{t('title')}</h2>
        </div>
        <p className={`${side ? 'text-[16px]' : 'text-[15px]'} leading-[1.5] text-white/[0.92] [word-break:auto-phrase]`}>{t('body')}</p>
        {/* phones: 40px icons and smaller arrows, so the three stages stay on one line */}
        <ol className={`flex flex-wrap items-center ${side ? 'gap-2' : 'gap-1.5'}`}>
          {[t('step1'), t('step2'), t('step3')].map((label, i) => (
            <li key={label} className="contents">
              {i > 0 && <span aria-hidden="true" className={`font-fira-mono leading-none text-white/70 ${side ? 'text-[20px]' : 'text-[15px]'}`}>→</span>}
              {/* the current stage is full white; the others fade */}
              <span aria-current={phase === i + 1 ? 'step' : undefined} className={`inline-flex items-center gap-2 transition-opacity duration-300 motion-reduce:transition-none ${phase === i + 1 ? 'opacity-100' : 'opacity-60'}`}>
                {/* readable at a glance: labels 15px (13 on phones); the drawings larger, with heavier lines and dots */}
                <span className={`leading-[1.2] ${side ? 'text-[15px]' : 'text-[13px]'}`}>{label}</span>
                <span className={`grid place-items-center rounded-full bg-white/10 ${side ? 'h-14 w-14' : 'h-11 w-11'}`}>
                  <span className={`block text-white [&_circle]:[r:2.6px] [&_g]:[stroke-width:1.9px] [&_path]:[stroke-width:2px] ${side ? 'h-[29px] w-10' : 'h-[23px] w-8'}`}>{STEP_ICONS[i]}</span>
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div aria-live="polite" className={`-mx-2 grid gap-6 rounded-lg px-2 py-1 ${flash ? 'bg-white/10' : 'bg-transparent transition-colors duration-700'}`}>
        <div className="flex items-start gap-3">
          <BigSpecimen id={patternId} size={side ? 92 : 72} />
          <div className="grid min-w-0">
            <b className={`font-medium leading-[1.2] [overflow-wrap:anywhere] ${side ? 'text-[32px]' : 'text-[26px]'}`}>{name}</b>
            <p className={`${side ? 'text-[16px]' : 'text-[15px]'} leading-[1.3] text-white/[0.92] [word-break:auto-phrase]`}>{t(`patterns.${patternId}.desc`)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          {/* looks 32px tall; the tap area is 44px (the ::after reaches 6px above and below) */}
          <button
            type="button"
            onClick={() => engineRef.current?.next()}
            className="relative inline-flex h-8 items-center gap-1 rounded-full bg-white/[0.22] pl-3 pr-4 text-[15px] font-medium text-white after:absolute after:-inset-x-0 after:-inset-y-1.5 after:content-[''] hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white touch-manipulation [-webkit-tap-highlight-color:transparent]"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
              <path d="M12.5 1.8v2.9H9.6" />
            </svg>
            {t('another')}
          </button>
          <p data-hero-seen className="font-fira-mono text-[12px] leading-[1.5] text-white/70">{seen.size > 1 ? t('seen', { n: seen.size, total: TOTAL }) : t('orCircle')}</p>
        </div>
      </div>
      <div className="grid gap-2 border-t border-white/20 pt-2">
        <p className="font-fira-mono text-[11px] leading-[1.5] text-white/65">{t('foot')}</p>
      </div>
    </div>
  );

  // Proposal: the dimmed screen with a round window over the pattern, and the text in white beside it.
  // The dim is an SVG path with a hole (even-odd), so clicks inside the window reach the area underneath.
  // White on the dim (#0A0A0A at 78% over the page = about #3C3D3D): body about 11:1, the 70% labels about 6:1, the 65% note about 5.3:1.
  const windowLayer = windowMode && open && geo && typeof document !== 'undefined' && createPortal(
    <div ref={overlayRef} className={`fixed inset-0 z-[60] ${getBodyFontClass()}`} style={{ pointerEvents: 'none' }}>
      <svg data-hero-window data-hero-fade aria-hidden="true" className="absolute inset-0 h-full w-full" width={geo.vw} height={geo.vh}>
        <path
          fillRule="evenodd"
          fill="rgba(10,10,10,0.78)"
          style={{ pointerEvents: 'auto' }}
          d={`M0 0H${geo.vw}V${geo.vh}H0Z M${geo.cx - geo.r} ${geo.cy} a${geo.r} ${geo.r} 0 1 0 ${geo.r * 2} 0 a${geo.r} ${geo.r} 0 1 0 ${-geo.r * 2} 0Z`}
        />
        <circle cx={geo.cx} cy={geo.cy} r={geo.r} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1} />
      </svg>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="hero-patterns-title"
        onKeyDown={trapTab}
        className="absolute"
        style={{ pointerEvents: 'auto', left: geo.left, top: geo.top, width: geo.width }}
      >
        <div
          data-hero-fade
          className="overflow-y-auto overscroll-contain"
          style={{
            maxHeight: geo.maxH,
            // beside the window, the dimmed particles would sit behind the words as a busy texture
            // (dense patterns like same-komon). The screen is already dark, so no extra fill:
            // a blur alone turns the dots behind the text into an even grey.
            // No edge: the blur reaches 32px past the text on every side and fades out over 56px,
            // so it melts into the dim instead of reading as a card (the text stays where it was)
            ...(geo.side ? {
              padding: 56,
              margin: -32,
              width: 'calc(100% + 64px)',
              maxHeight: geo.maxH + 64,
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              maskImage: FEATHER,
              WebkitMaskImage: FEATHER,
              maskComposite: 'intersect',
              WebkitMaskComposite: 'source-in',
            } : {
              height: geo.maxH,
              padding: `16px ${geo.pad}px 16px`,
              background: 'rgba(10,10,10,0.7)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }),
          }}
        >
          {renderWindowText(geo.side)}
        </div>
        <button
          type="button"
          aria-label={t('close')}
          onClick={() => openWindow(false)}
          data-hero-fade
          className="absolute grid h-11 w-11 place-items-center rounded-full bg-white/[0.12] text-2xl leading-none text-white/90 hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          style={geo.side ? { top: -16, right: 0 } : { top: 8, right: geo.pad - 8 }}
        >
          ×
        </button>
      </div>
    </div>,
    document.body,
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
        {!(open && (inline || windowMode || storyMode)) && (
          <div
            ref={morphRef}
            style={{ borderRadius: open ? 16 : 999, width: open ? 'min(340px, calc(100vw - 32px))' : undefined }}
            // phones: inside the area's top-right corner. Large screens: just above that corner, so it never sits on the pattern
            className={`absolute right-2 top-2 z-20 overflow-hidden md:right-0 md:top-[-52px] ${surface} transition-opacity duration-200 motion-reduce:transition-none ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          >
            {!open && (
              <button
                ref={pillRef}
                type="button"
                aria-expanded={false}
                aria-controls="hero-patterns-card"
                aria-label={t('label')}
                title={t('label')}
                onClick={() => (storyMode ? setOpen(true) : (windowMode ? openWindow : morphTo)(true))}
                className="grid h-11 w-11 place-items-center rounded-full text-[16px] font-medium leading-none hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
              >
                {/* closed: the ? alone, no ring (the round button is already the frame) and no words (the name is still read out) */}
                <span aria-hidden="true">?</span>
              </button>
            )}
            {open && !windowMode && !storyMode && card}
          </div>
        )}
      </div>

      {/* phones and short screens: the card in the page under the area, so the area stays in view */}
      {inline && open && !windowMode && !storyMode && <div className={`ml-auto mt-3 max-w-[560px] rounded-2xl ${surface}`}>{card}</div>}
      {windowLayer}
      <HeroStory
        open={storyMode && open}
        patternId={patternId}
        seen={seen.size}
        onNext={() => engineRef.current?.next()}
        onClose={closeStory}
        bodyFontClass={getBodyFontClass()}
      />
    </div>
  );
}
