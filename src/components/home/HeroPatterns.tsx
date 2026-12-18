'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { mountMorph } from './protoMorph';
import { mountPhysarum } from './protoPhysarum';
import { PATTERN_IMAGES } from './heroPatterns/protoPatternImages';
import { createPortal, flushSync } from 'react-dom';
import { useTranslations } from 'next-intl';
import { useBodyFont } from '@/src/hooks/useFonts';
import { mountHeroPatterns, drawSpecimen, HERO_PATTERN_IDS, HERO_FIRST } from './heroPatterns/engine';

/**
 * The home hero's moving area: slime-mold particles spread under the headline, fill the area,
 * then settle into a Japanese pattern. Tapping or clicking the area changes the pattern.
 *
 * Under the area: a pause/play button (the motion can be stopped: WCAG 2.2.2) and a one-line hint.
 * The "?" (top-right of the area) opens the explainer: the screen dims like an onboarding spotlight,
 * leaving a round window (marumado) over the pattern, with the text in white beside it (below it on
 * phones and tablets). Clicks inside the window still change the pattern. It closes only with × or Esc,
 * never by clicking the dim, so people can keep changing the pattern while they read.
 *
 * Decided in the pre-launch review (2026-11-30, five reviewers, all voted for this variant). The two
 * other variants (a card, and a product-page sheet) were removed on 2026-12-07.
 */

const TOTAL = HERO_PATTERN_IDS.length;
// Opening and closing are slow and soft, in the spirit of a tea room: nothing snaps in or out.
const FADE_IN_MS = 450;
// phones and tablets: the blur under the text band fades in over its top 48px (no hard edge against the dim)
const BAND_FEATHER = 'linear-gradient(to bottom, transparent, #000 48px)';
// phones/tablets: the text fades out where it scrolls under the band's top and bottom (as tall as the padding: 24px at the top, 16px at the bottom)
const SCROLL_FADE = 'linear-gradient(to bottom, transparent, #000 24px, #000 calc(100% - 16px), transparent)';
const FADE_OUT_MS = 600;
// a soft edge on all four sides (two gradients, intersected): solid inside, clear at the border, over 56px
const FEATHER = 'linear-gradient(to right, transparent, #000 56px, #000 calc(100% - 56px), transparent), linear-gradient(to bottom, transparent, #000 56px, #000 calc(100% - 56px), transparent)';

/** The current pattern as a cut stencil (katagami): white pattern on black, register holes in the corners. */
function Specimen({ id, size }: { id: string; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawSpecimen(ref.current, id, size); }, [id, size]);
  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size }} className="flex-none rounded-[1px] ring-1 ring-white/30" />;
}

// One pattern in the palette: its stencil, cropped to a circle (like the round window).
function Swatch({ id, size }: { id: string; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawSpecimen(ref.current, id, size); }, [id, size]);
  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size }} className="block rounded-full" />;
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

type Engine = { next: () => void; show: (id: string) => void; setPaused: (p: boolean) => void; destroy: () => void };
type Geo = { vw: number; vh: number; cx: number; cy: number; r: number; side: boolean; left: number; top: number; width: number; maxH: number; pad: number; areaRight: number; areaBottom: number };

const headerHeight = () => document.querySelector('header')?.getBoundingClientRect().height ?? 72;
// Phones and tablets (the band layout): while the window is open the site header fades out and the area rises to
// BAND_TOP from the screen's top, so the round window sits high and the text below has room (owner, 12-04 on an
// iPhone: the space above the window was wasted while the text was cut off below). The window is inset BAND_INSET a side.
const BAND_TOP = 12;
// PROTOTYPE: room the A/B/C layouts need above the round window (px)
const PROTO_ABOVE = { a: 196, b: 145, c: 250, d: 250, e: 250, f: 0, g: 200 } as const;
const BAND_INSET = 8;
const MIN_WINDOW = 180;

/**
 * Where the window and the text go, from where the area is on screen.
 * Side by side (desktop): the window at the area's left end, the text to its right (owner's Figma 542:2870:
 * starts 65px right of the window, top on the area's top, up to 670px wide). Only when the text fits at full
 * width and height; otherwise the band layout: the text on a dark band under the area. The band always keeps
 * at least max(240px, 40% of the screen); on short screens (landscape, 200% zoom) the band rises over the
 * area's lower part and the window shrinks to fit above it, so the text and × are always reachable.
 */
function layout(a: DOMRect, vw: number, vh: number, header: number, need = 0): Geo {
  const dSide = a.height - 32;
  const leftSide = a.left + dSide + 65;
  const widthSide = Math.min(670, vw - leftSide - 24);
  const topSide = Math.max(header + 24, a.top);
  if (a.width > a.height * 1.6 && widthSide >= 520 && vh - topSide >= 460) {
    return { vw, vh, cx: a.left + dSide / 2, cy: a.top + a.height / 2, r: dSide / 2, side: true, left: leftSide, top: topSide, width: widthSide, maxH: vh - topSide - 16, pad: 0, areaRight: a.right, areaBottom: a.bottom };
  }
  // the band is at least as tall as the text down to the "another" button (measured: `need`), so the title,
  // the sentence, the stages and the current pattern show without scrolling; the window shrinks to fit above it
  const minBand = Math.max(240, vh * 0.4, need);
  const top = Math.max(a.top, BAND_TOP);
  let bandTop = a.bottom;
  let cy = a.top + a.height / 2, d = Math.min(a.width, a.height) - BAND_INSET * 2;
  if (vh - bandTop < minBand) {
    bandTop = Math.max(top + MIN_WINDOW + BAND_INSET * 2, vh - minBand);
    cy = top + (bandTop - top) / 2;
    d = Math.max(MIN_WINDOW, Math.min(a.width - BAND_INSET * 2, bandTop - top - BAND_INSET * 2));
  }
  void header;
  return { vw, vh, cx: a.left + a.width / 2, cy, r: d / 2, side: false, left: 0, top: bandTop, width: vw, maxH: vh - bandTop, pad: a.left, areaRight: a.right, areaBottom: a.bottom };
}

export default function HeroPatterns() {
  const t = useTranslations('heroPatterns');
  const { getBodyFontClass } = useBodyFont();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const anotherRef = useRef<HTMLButtonElement>(null);
  // the height the band needs (band layout): from the text's top to the "another" button, plus the paddings
  const needRef = useRef(0);
  // how far the page was scrolled up past the header when the window opened (band layout), to give back on close
  const liftedRef = useRef(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const reduceRef = useRef(false);
  const closingRef = useRef(false);

  const [phase, setPhase] = useState(1);
  const [patternId, setPatternId] = useState<string>(HERO_FIRST);
  const [seen, setSeen] = useState<Set<string>>(() => new Set([HERO_FIRST]));
  const [open, setOpen] = useState(false);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [paused, setPaused] = useState(false);
  const [announce, setAnnounce] = useState('');
  // Beside the window on a short laptop screen the text was taller than the screen and scrolled (owner, 12-02: "scrolling here is odd").
  // Measured, not guessed: if the text overflows at full size, draw it compact (tighter gaps, smaller step icons, specimen and swatches).
  const scrollRef = useRef<HTMLDivElement>(null);
  // If even the compact text is taller, it starts higher than the area's top (never above the header), by just what is missing.
  const [dense, setDense] = useState(false);
  const [lift, setLift] = useState(0);
  // PROTOTYPE (local only, not for main): ?layout=a | ?layout=b shows the owner's Figma layouts ioriA / ioriB
  const [variant, setVariant] = useState<'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | null>(null);
  const variantRef = useRef<'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | null>(null);
  const [closeV, setCloseV] = useState<'a' | 'b' | 'c' | 'd'>('d');
  const [gTextH, setGTextH] = useState(260);
  useLayoutEffect(() => {
    if (variant !== 'g' || !open) return;
    const el = document.querySelector<HTMLElement>('[data-hero-g-text]');
    if (el && Math.abs(el.offsetHeight - gTextH) > 4) setGTextH(el.offsetHeight);
  });
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('layout');
    if (v === 'a' || v === 'b' || v === 'c' || v === 'd' || v === 'e' || v === 'f' || v === 'g') { setVariant(v); variantRef.current = v; }
    const cv = new URLSearchParams(window.location.search).get('close');
    if (cv === 'a' || cv === 'b' || cv === 'c' || cv === 'd') setCloseV(cv);
    setIconsV2(new URLSearchParams(window.location.search).get('icons') === 'v2');
  }, []);
  const [iconsV2, setIconsV2] = useState(false);
  const stage4Ref = useRef<HTMLImageElement>(null);
  const specimenRef = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<number[][]>([]);
  useLayoutEffect(() => { setDense(false); setLift(0); }, [geo]);
  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (!geo?.side || !box || lift) return;
    const over = box.scrollHeight - box.clientHeight;
    if (over <= 1) return;
    if (!dense) setDense(true);
    else setLift(Math.max(0, Math.min(over, geo.top - headerHeight() - 16)));
  });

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

  useEffect(() => { engineRef.current?.setPaused(paused); }, [paused]);

  // one short, polite announcement per change, not the whole text block (screen readers)
  const firstPattern = useRef(true);
  const nowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (firstPattern.current) { firstPattern.current = false; return; }
    // (no highlight behind the text when the pattern changes: owner, 12-01. The new name and specimen are enough.)
    setAnnounce(t('now', { name: t(`patterns.${patternId}.name`) }));
    // The new name, reading, description and stencil come in softly (owner, 12-01: an instant swap felt undesigned):
    // they rise 4px out of a slight blur over 0.5 s. Nothing moves with reduced motion.
    if (open && !reduceRef.current) {
      nowRef.current?.animate?.(
        [{ opacity: 0, transform: 'translateY(4px)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 500, easing: 'cubic-bezier(.25,.1,.25,1)' },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patternId]);

  const measure = useCallback(() => {
    const a = canvasRef.current?.getBoundingClientRect();
    if (a) setGeo(layout(a, window.innerWidth, window.innerHeight, headerHeight(), needRef.current));
  }, []);

  // band layout: measure the text once it is drawn; if the band is shorter than it needs, lay out again
  useLayoutEffect(() => {
    if (!geo || geo.side) return;
    const card = cardRef.current, btn = anotherRef.current;
    if (!card || !btn) return;
    const need = Math.ceil(btn.getBoundingClientRect().bottom - card.getBoundingClientRect().top) + 16 + 20;
    if (Math.abs(need - needRef.current) > 4) { needRef.current = need; measure(); }
  }, [geo, measure]);

  const openWindow = useCallback(async (next: boolean) => {
    const root = document.documentElement;
    if (!next) {
      // Close softly: the dim, the blur and the text fade out together over 0.6 s, then the window goes.
      // (Instant with reduced motion.) A second close while it is fading does nothing.
      if (closingRef.current) return;
      const els = overlayRef.current ? [...overlayRef.current.querySelectorAll<HTMLElement | SVGElement>('[data-hero-fade]')] : [];
      if (!reduceRef.current && els.length) {
        closingRef.current = true;
        if (overlayRef.current) overlayRef.current.style.pointerEvents = 'none';
        const anims = els.map((el) => el.animate?.([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: FADE_OUT_MS, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }));
        await Promise.all(anims.map((a) => a?.finished.catch(() => undefined)));
        closingRef.current = false;
      }
      // apply the close now (the "?" comes back in the same render), then give it focus
      flushSync(() => { setOpen(false); setGeo(null); });
      root.style.overflow = '';
      delete root.dataset.heroWindow;
      // the header comes back over the area's top: move the page back down by what it was lifted
      if (liftedRef.current) { window.scrollBy({ top: -liftedRef.current, behavior: reduceRef.current ? 'auto' : 'smooth' }); liftedRef.current = 0; }
      pillRef.current?.focus({ preventScroll: true });
      return;
    }
    // bring the area into place first (side by side: centred; band layout: just under the header), smoothly
    // unless motion is reduced, then hold the page still while the window is open
    const a = canvasRef.current?.getBoundingClientRect();
    if (a) {
      const header = headerHeight(), vh = window.innerHeight;
      // PROTOTYPE: decide side-by-side from the area's shape, not from where it is before the scroll
      const side = variantRef.current && a.width > a.height * 1.6 ? true : layout(a, window.innerWidth, vh, header).side;
      let target = side ? header + Math.max(8, (vh - header - a.height) / 2) : BAND_TOP;
      // PROTOTYPE: A/B put the stage circles above the window (A 196px, B 145px above its top), so leave that room
      if (side && variantRef.current) target = Math.max(target, header + PROTO_ABOVE[variantRef.current]);
      if (!side) { root.dataset.heroWindow = 'open'; liftedRef.current = header + 8 - BAND_TOP; }
      const delta = a.top - target;
      if (Math.abs(delta) > 2) {
        if (reduceRef.current) window.scrollBy({ top: delta, behavior: 'auto' });
        else {
          window.scrollBy({ top: delta, behavior: 'smooth' });
          await new Promise<void>((res) => {
            const done = () => { window.removeEventListener('scrollend', done); res(); };
            window.addEventListener('scrollend', done, { once: true });
            setTimeout(done, 500);
          });
        }
      }
    }
    root.style.overflow = 'hidden';
    flushSync(() => setOpen(true));
    measure();
  }, [measure]);

  // while open: follow resizes (and any scroll that still happens); Esc closes; focus stays in the dialog
  useEffect(() => {
    if (!open) return;
    // the page is held where it was when the window opened: anything that still scrolls it (focus moving to a
    // link behind the dim, a script) is put back, so the window always stays over the pattern
    const heldY = window.scrollY;
    const on = () => {
      if (Math.abs(window.scrollY - heldY) > 1) window.scrollTo(0, heldY);
      measure();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') openWindow(false); };
    // focus that lands outside (a click on the dim, a script) comes back to the text
    const onFocusIn = (e: FocusEvent) => {
      const d = dialogRef.current;
      if (d && e.target instanceof Node && !d.contains(e.target)) cardRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener('resize', on);
    window.addEventListener('scroll', on, { passive: true });
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      window.removeEventListener('resize', on);
      window.removeEventListener('scroll', on);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [open, measure, openWindow]);

  // when the window opens: fade in (unless motion is reduced) and move focus to the text
  const geoReady = geo !== null;
  useEffect(() => {
    if (!open || !geoReady) return;
    // Fade the dim, the blur and the text each on its own, never their shared parent: while a parent is
    // semi-transparent, Chrome lets the blur see only the dim (not the page), so a dark box showed until the fade ended.
    if (!reduceRef.current) {
      const fade = { duration: FADE_IN_MS, easing: 'cubic-bezier(.25,.1,.25,1)' } as const;
      overlayRef.current?.querySelectorAll<HTMLElement | SVGElement>('[data-hero-fade]').forEach((el) => el.animate?.([{ opacity: 0 }, { opacity: 1 }], fade));
    }
    cardRef.current?.focus({ preventScroll: true });
  }, [open, geoReady]);

  // never leave the page locked if the component goes away while open
  useEffect(() => () => { document.documentElement.style.overflow = ''; delete document.documentElement.dataset.heroWindow; }, []);

  // keep Tab inside the dialog
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const items = [...dialogRef.current.querySelectorAll<HTMLElement>('button')];
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === cardRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const name = t(`patterns.${patternId}.name`);
  // the "?" arrives once the pattern begins
  const shown = phase >= 3;

  // The text in the window (owner's Figma 542:2870): title and one sentence; the three stages as labelled round
  // icons; the stencil with the name and the note beside it; the one action, set apart; the source.
  // Contrast on the dim (about #3C3D3D at its lightest): white 92% about 10:1; 70% about 6:1; the button is
  // black on white (about 16:1). Japanese text on dark is weight 400 (the light weight looked thin).
  const renderWindowText = (side: boolean, big = side && !dense) => (
    <div ref={cardRef} id="hero-patterns-card" tabIndex={-1} className={`grid font-normal text-white outline-none ${big ? 'gap-6' : 'gap-4'}`}>
      <div className="grid gap-2">
        <div className="flex items-center gap-2.5 pr-12">
          <Glyph />
          <h2 id="hero-patterns-title" className="text-[20px] font-medium leading-[1.5]">{t('title')}</h2>
        </div>
        <p className={`${big ? 'text-[16px]' : 'text-[15px]'} leading-[1.5] text-white/[0.92] [word-break:auto-phrase]`}>{t('body')}</p>
        <ol className={`flex flex-wrap items-center ${big ? 'gap-2' : 'gap-1.5'}`}>
          {[t('step1'), t('step2'), t('step3')].map((label, i) => (
            <li key={label} className="contents">
              {i > 0 && <span aria-hidden="true" className={`font-space-mono leading-none text-white/70 ${big ? 'text-[20px]' : 'text-[15px]'}`}>→</span>}
              {/* the current stage is full white; the others fade (and screen readers hear which is current) */}
              <span className={`inline-flex items-center gap-2 transition-opacity duration-300 motion-reduce:transition-none ${phase === i + 1 ? 'opacity-100' : 'opacity-60'}`}>
                <span className={`leading-[1.2] ${big ? 'text-[15px]' : 'text-[13px]'}`}>
                  {label}
                  {phase === i + 1 && <span className="sr-only"> ({t('current')})</span>}
                </span>
                <span aria-hidden="true" className={`grid place-items-center rounded-full bg-white/10 ${big ? 'h-14 w-14' : 'h-11 w-11'}`}>
                  <span className={`block text-white [&_circle]:[r:2.6px] [&_g]:[stroke-width:1.9px] [&_path]:[stroke-width:2px] ${big ? 'h-[29px] w-10' : 'h-[23px] w-8'}`}>{STEP_ICONS[i]}</span>
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className={`grid ${big ? 'gap-6' : 'gap-4'}`}>
        <div ref={nowRef} className="flex items-start gap-3">
          <Specimen id={patternId} size={big ? 92 : 72} />
          <div className="grid min-w-0">
            {/* the reading sits to the right of the name (owner, 12-05: the specimen is beside it, so the line has room,
                and the description comes up a line); a long English gloss wraps under the name */}
            <div className="mb-1 flex flex-wrap items-baseline gap-x-2">
              <b className={`font-medium leading-[1.2] [overflow-wrap:anywhere] ${big ? 'text-[32px]' : 'text-[26px]'}`}>{name}</b>
              {/* without this, a visitor who doesn't read Japanese only hears the name as a sound (Shippō = 七宝, seven treasures) */}
              <span className="text-[14px] leading-[1.4] text-white/70">{t(`patterns.${patternId}.gloss`)}</span>
            </div>
            <p className={`${big ? 'text-[16px]' : 'text-[15px]'} leading-[1.3] text-white/[0.92] [word-break:auto-phrase]`}>{t(`patterns.${patternId}.desc`)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {/* the one action, quiet (it must not look like the most important thing on the card): a translucent pill
              with a thin outline; white text on ~18% white is about 6:1. Looks 32px tall; the tap area is 44px (::after) */}
          <button
            ref={anotherRef}
            type="button"
            onClick={() => engineRef.current?.next()}
            className="relative inline-flex h-8 items-center gap-1.5 rounded-full bg-white/[0.18] pl-3 pr-4 text-[15px] font-medium text-white ring-1 ring-inset ring-white/35 after:absolute after:-inset-x-0 after:-inset-y-1.5 after:content-[''] hover:bg-white/[0.26] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white touch-manipulation [-webkit-tap-highlight-color:transparent]"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
              <path d="M12.5 1.8v2.9H9.6" />
            </svg>
            {t('another')}
          </button>
          <p className="font-space-mono text-[12px] leading-[1.5] text-white/70">
            {/* one verb per device (owner, 12-01): "click" with a mouse, "tap" on a touch screen */}
            <span className="[@media(hover:none)]:hidden">{t('orCircle')}</span>
            <span className="hidden [@media(hover:none)]:inline">{t('orCircleTap')}</span>
          </p>
        </div>
        {/* All the patterns, like a colour palette (owner, 12-01: someone who opened this is curious and will want
            to see the rest). Seen ones show their stencil, the rest are faint; the current one has a white ring.
            A tap shows that pattern. Large enough to see each stencil (owner, 12-01: older eyes): 44px on phones (7 a row), 52px beside the window on large screens; 4px gap. */}
        <div className="grid gap-2">
          <p data-hero-seen id="hero-palette-label" className="font-space-mono text-[12px] leading-[1.5] text-white/70">{t('seen', { n: seen.size, total: TOTAL })}</p>
          <ul aria-labelledby="hero-palette-label" className="flex flex-wrap gap-1">
            {HERO_PATTERN_IDS.map((id: string) => {
              const isCurrent = id === patternId;
              const wasSeen = seen.has(id);
              const label = t(`patterns.${id}.name`) + (wasSeen ? '' : ` (${t('unseen')})`);
              return (
                <li key={id}>
                  <button
                    type="button"
                    data-hero-swatch={id}
                    aria-label={label}
                    aria-current={isCurrent ? 'true' : undefined}
                    title={t(`patterns.${id}.name`)}
                    onClick={() => engineRef.current?.show(id)}
                    className={`grid ${big ? "h-[52px] w-[52px]" : "h-11 w-11"} place-items-center rounded-full touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white transition-shadow duration-500 motion-reduce:transition-none ${isCurrent ? 'ring-[1.5px] ring-inset ring-white' : 'ring-1 ring-inset ring-white/15 hover:ring-white/50'}`}
                  >
                    <span className={`block transition-opacity duration-500 motion-reduce:transition-none ${wasSeen || isCurrent ? 'opacity-100' : 'opacity-35'}`}>
                      <Swatch id={id} size={big ? 44 : 36} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="border-t border-white/20 pt-2 font-space-mono text-[12px] leading-[1.5] text-white/65">{t('foot')}</p>
    </div>
  );

  // PROTOTYPE: the text column of ioriA / ioriB (Figma 742:5972 / 782:8780)
  const renderVariantText = (v: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g') => {
    const swatches = (
      <ul aria-labelledby="hero-palette-label" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${v === 'a' ? 8 : 7}, 52px)` }}>
        {HERO_PATTERN_IDS.map((id: string) => {
          const isCurrent = id === patternId;
          const wasSeen = seen.has(id);
          return (
            <li key={id}>
              <button
                type="button"
                data-hero-swatch={id}
                aria-label={t(`patterns.${id}.name`) + (wasSeen ? '' : ` (${t('unseen')})`)}
                aria-current={isCurrent ? 'true' : undefined}
                title={t(`patterns.${id}.name`)}
                onClick={() => engineRef.current?.show(id)}
                className={`grid h-[52px] w-[52px] place-items-center rounded-full ${isCurrent ? 'ring-[1.5px] ring-inset ring-white' : 'ring-1 ring-inset ring-white/15 hover:ring-white/50'}`}
              >
                <span className={`block transition-opacity duration-500 ${wasSeen || isCurrent ? 'opacity-100' : 'opacity-35'}`}>
                  <Swatch id={id} size={44} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    );
    const seenLine = <p data-hero-seen id="hero-palette-label" className="font-fira-mono text-[12px] leading-[1.5] text-white/70">{t('seen', { n: seen.size, total: TOTAL })}</p>;
    return (
      <div ref={cardRef} id="hero-patterns-card" tabIndex={-1} className="grid gap-6 font-normal text-white outline-none">
        <h2 id="hero-patterns-title" className="sr-only">{t('title')}</h2>
        <div className="flex items-start gap-4">
          <div ref={specimenRef} className="flex-none overflow-hidden rounded-full ring-2 ring-white"><Specimen id={patternId} size={120} /></div>
          <div className="grid min-w-0 pr-14">
            <div className="mb-1 flex flex-wrap items-baseline gap-x-2">
              <b className="text-[32px] font-medium leading-[1.2]">{name}</b>
              <span className="text-[14px] leading-[1.4] text-white/70">{t(`patterns.${patternId}.gloss`)}</span>
            </div>
            <p className="text-[16px] leading-[1.4] text-white/[0.92] [word-break:auto-phrase]">{t(`patterns.${patternId}.desc`)}</p>
          </div>
        </div>
        {v !== 'a' ? <div className="grid gap-2">{seenLine}{swatches}</div> : <div className="grid gap-2">{swatches}{seenLine}</div>}
        <p className="max-w-[500px] font-fira-mono text-[12px] leading-[1.5] text-white/65">{t('foot')}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <button
            ref={anotherRef}
            type="button"
            onClick={() => engineRef.current?.next()}
            className="relative inline-flex h-10 items-center gap-1.5 rounded-full bg-white/[0.18] pl-3.5 pr-4 text-[16px] font-medium text-white ring-1 ring-inset ring-white/35 hover:bg-white/[0.26]"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
              <path d="M12.5 1.8v2.9H9.6" />
            </svg>
            {t('another')}
          </button>
          <p className="font-fira-mono text-[12px] leading-[1.5] text-white/70">{t('orCircle')}</p>
        </div>
      </div>
    );
  };

  // PROTOTYPE (D): the storyboard, one new motion at a time.
  //   0.30 s  frame appears faint (300 ms)                       — ① a hint of something above the window
  //   0.40 s  lines grow from the window to the frame (800 ms, emphasized decelerate) — ② the eye follows them up
  //   1.00 s  frame comes into focus (300 ms)
  //   1.40 s  sentence fades in (400 ms)                         — reading starts while nothing else starts moving
  //   3.40 s  then every 2.1 s: pan one stage left→right (700 ms, standard), hold 1.4 s — ③ ends on the plasmodium
  // Reduced motion: everything is shown at its end state.
  useEffect(() => {
    if ((variant !== 'd' && variant !== 'e') || !open || !geo?.side) return;
    const lens = document.querySelector<HTMLElement>('[data-hero-lens]');
        const lines = [...document.querySelectorAll<SVGLineElement>('[data-hero-lens-line]')];
    const why = document.querySelector<HTMLElement>('[data-hero-why]');
    if (!lens || !why) return;
    if (reduceRef.current) { const c = document.querySelector<HTMLCanvasElement>('[data-hero-morph]'); if (c) (variant === 'e' ? mountPhysarum : mountMorph)(c, { reduce: true }); return; }
    const dec = 'cubic-bezier(0.05, 0.7, 0.1, 1)', std = 'cubic-bezier(0.2, 0, 0, 1)';
    const anims: Animation[] = [];
    anims.push(lens.animate([{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 0.35, transform: 'scale(0.9)' }], { duration: 300, delay: 300, fill: 'both', easing: std }));
    lines.forEach((l) => anims.push(l.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 800, delay: 400, fill: 'both', easing: dec })));
    anims.push(lens.animate([{ opacity: 0.35, transform: 'scale(0.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, delay: 1000, fill: 'forwards', easing: dec }));
    anims.push(why.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 1400, fill: 'both', easing: dec }));
    // ③ one organism transforms through the life cycle (protoMorph.ts), starting once the sentence has had time
    const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-morph]');
    let stopMorph = () => {};
    const at = new URLSearchParams(window.location.search).get('morphAt');
    const timer = window.setTimeout(() => {
      if (canvas) stopMorph = variant === 'e'
        ? mountPhysarum(canvas, at !== null ? { at: Number(at) } : { duration: 6800 })
        : mountMorph(canvas, at !== null ? { at: Number(at) } : { duration: 6200 });
    }, at !== null ? 0 : 3400);
    anims.push({ cancel: () => { window.clearTimeout(timer); stopMorph(); } } as unknown as Animation);
    return () => anims.forEach((a) => a.cancel());
  }, [variant, open, geo?.side]);

  // PROTOTYPE (C): the four stages appear one after another, once, when the window opens
  useEffect(() => {
    if (variant !== 'c' || !open || !geo?.side || reduceRef.current) return;
    const imgs = [...document.querySelectorAll<HTMLElement>('[data-hero-stage]')];
    const anims = imgs.map((el, i) => el.animate(
      [{ opacity: 0, transform: 'translateY(10px) scale(0.92)' }, { opacity: 1, transform: 'none' }],
      { duration: 600, delay: 450 + i * 700, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' },
    ));
    return () => anims.forEach((a) => a.cancel());
  }, [variant, open, geo?.side]);

  // PROTOTYPE: ioriA's lines — plasmodium → specimen, plasmodium → window, window → the current swatch
  useEffect(() => {
    if (variant !== 'a' || !open || !geo?.side) { setLinks([]); return; }
    const id = requestAnimationFrame(() => {
      const s4 = stage4Ref.current?.getBoundingClientRect();
      const sp = specimenRef.current?.getBoundingClientRect();
      const sw = document.querySelector(`[data-hero-swatch="${patternId}"]`)?.getBoundingClientRect();
      if (!s4 || !sp || !sw) return;
      const at = (deg: number) => [geo.cx + geo.r * Math.cos((deg * Math.PI) / 180), geo.cy + geo.r * Math.sin((deg * Math.PI) / 180)];
      setLinks([
        [s4.right - 6, s4.top + s4.height * 0.62, sp.left + 6, sp.top + sp.height * 0.35],
        [s4.left + s4.width * 0.3, s4.bottom - 8, ...at(-70)],
        [...at(30), sw.left + 4, sw.top + sw.height / 2],
      ]);
    });
    return () => cancelAnimationFrame(id);
  }, [variant, open, geo, patternId]);

  // The dimmed screen with a round window over the pattern. The dim is an SVG path with a hole (even-odd),
  // so clicks inside the window reach the area underneath; clicks on the dim do nothing (owner's rule).
  // PROTOTYPE geometry (desktop only; phones keep the site's band layout): the text starts above the window by
  // as much as in the Figma frames (A 196px, B 145px), the column runs to the page's content edge
  // F: the panel's height, measured, so its centre can sit on the window's centre
  const [boxH, setBoxH] = useState(0);
  useLayoutEffect(() => {
    if (variant !== 'f' || !open || !scrollRef.current) return;
    const h = scrollRef.current.scrollHeight;
    if (Math.abs(h - boxH) > 1) setBoxH(h);
  });
  const proto = variant && geo?.side ? (() => {
    const textTop = variant === 'f' && boxH
      ? Math.max(headerHeight() + 16 + 24, geo.cy - boxH / 2 + 24) // the box has 24px padding above the text
      : Math.max(headerHeight() + 16, geo.cy - geo.r - PROTO_ABOVE[variant]);
    const left = geo.cx + geo.r + (variant === 'a' ? 175 : 85) - 24;
    return { textTop, left, width: geo.areaRight - left };
  })() : null;
  // PROTOTYPE (G): the owner's Figma 821:416 — the window shows the pattern as clean lines (no particles), a large
  // round frame shows the pattern in use (historical image), the palette along the bottom, Swap under the window.
  // Phones: one column (window on top, then title, image, palette, Swap); the × stays top-right.
  const renderG = (geo: Geo) => {
    const img = PATTERN_IMAGES[patternId];
    const closeBtn = (style: React.CSSProperties) => (
      <button type="button" aria-label={t('close')} onClick={() => openWindow(false)} data-hero-fade
        className="absolute z-20 grid h-11 w-11 place-items-center rounded-full hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        style={{ background: '#d2d2d780', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', ...style }}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="#0000008f" strokeWidth="3" strokeLinecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
      </button>
    );
    const frame = (size: number, style: React.CSSProperties, capMax?: number) => (
      <figure data-hero-fade className="absolute m-0" style={{ width: size, ...style }}>
        <div className="overflow-hidden rounded-full bg-[#2a2a2c]" style={{ width: size, height: size }}>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.src} alt={img.title} className="h-full w-full object-cover"
              style={{ objectPosition: `${(img.crop[0] + img.crop[2] / 2) * 100}% ${(img.crop[1] + img.crop[3] / 2) * 100}%` }} />
          ) : (
            <div className="grid h-full w-full place-items-center font-fira-mono text-[13px] text-white/45">参考画像（収集中）</div>
          )}
        </div>
        {img && <figcaption title={`${img.artist}『${img.title}』${img.date}・${img.institution}（${img.license}）`} className="mt-2 line-clamp-2 font-fira-mono text-[11px] leading-[1.5] text-white/60" style={capMax ? { maxWidth: capMax } : undefined}>{/^(unknown|not listed)/i.test(img.artist) || !img.artist ? '' : img.artist}『{img.title}』{img.date}・{img.institution}</figcaption>}
      </figure>
    );
    const palette = (cols: number, sz: number) => (
      <ul aria-label={t('seen', { n: seen.size, total: TOTAL })} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, ${sz}px)` }}>
        {HERO_PATTERN_IDS.map((id: string) => {
          const isCurrent = id === patternId;
          return (
            <li key={id}>
              <button type="button" data-hero-swatch={id} aria-label={t(`patterns.${id}.name`)} aria-current={isCurrent ? 'true' : undefined} title={t(`patterns.${id}.name`)}
                onClick={() => engineRef.current?.show(id)}
                className={`grid place-items-center rounded-full ${isCurrent ? 'ring-2 ring-inset ring-white' : 'ring-1 ring-inset ring-white/15 hover:ring-white/50'}`}
                style={{ width: sz, height: sz }}>
                <Swatch id={id} size={sz - 6} />
              </button>
            </li>
          );
        })}
      </ul>
    );
    const swap = (style: React.CSSProperties, inline = false) => (
      <button ref={anotherRef} type="button" onClick={() => engineRef.current?.next()} data-hero-fade
        className={`${inline ? 'relative justify-self-start' : 'absolute'} z-10 inline-flex h-10 items-center gap-1.5 rounded-full bg-white/[0.18] pl-3.5 pr-4 text-[16px] font-medium text-white ring-1 ring-inset ring-white/35 hover:bg-white/[0.26]`} style={style}>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" /><path d="M12.5 1.8v2.9H9.6" /></svg>
        {t('another')}
      </button>
    );
    const title = (size: 'lg' | 'sm') => (
      <div ref={cardRef} tabIndex={-1} className="outline-none">
        <h2 id="hero-patterns-title" className="flex flex-wrap items-baseline gap-x-3">
          <span className={`font-medium leading-[1.1] text-white ${size === 'lg' ? 'text-[56px]' : 'text-[34px]'}`}>{name}</span>
          <span className={`${size === 'lg' ? 'text-[26px]' : 'text-[17px]'} text-white/80`}>{t(`patterns.${patternId}.gloss`)}</span>
        </h2>
        <p className={`mt-2 max-w-[600px] text-white/[0.92] [word-break:auto-phrase] ${size === 'lg' ? 'text-[20px] leading-[1.45]' : 'text-[16px] leading-[1.5]'}`}>{t(`patterns.${patternId}.desc`)}</p>
      </div>
    );
    // the window: the pattern as clean dark lines on light paper (the stencil, inverted), over the hole in the dim
    const lens = (
      <div data-hero-fade aria-hidden="true" className="absolute overflow-hidden rounded-full" style={{ left: geo.cx - geo.r, top: geo.cy - geo.r, width: geo.r * 2, height: geo.r * 2 }}>
        <div style={{ filter: 'invert(1)' }}><Specimen id={patternId} size={Math.round(geo.r * 2)} /></div>
      </div>
    );
    const W = geo.vw, H = geo.vh, header = headerHeight();
    // Desktop: the image circle never overlaps the text or the palette, at any width. The text's width is what is
    // left of the circle's left edge across the text's height; if that is too narrow, the circle shrinks.
    const textL = geo.cx - geo.r, textT = Math.max(header + 8, geo.cy - geo.r - 250), TEXT_H = gTextH, GAP = 32, CAP = 60;
    const palT = geo.cy + geo.r * 0.2;
    let imgS = Math.round(W * 0.52), imgL = W * 0.5, imgT = -W * 0.17, textW = 640;
    for (let k = 0; k < 40; k++) {
      const r = imgS / 2, ccx = imgL + r, ccy = imgT + r;
      // the circle's left edge, lowest over the text's rows (sampled)
      let minLeft = Infinity;
      for (let y = textT; y <= textT + TEXT_H; y += 10) {
        const dy = y - ccy; if (Math.abs(dy) >= r) continue;
        minLeft = Math.min(minLeft, ccx - Math.sqrt(r * r - dy * dy));
      }
      textW = Math.min(640, (minLeft === Infinity ? W - 80 : minLeft) - GAP - textL);
      const clearsPalette = imgT + imgS + CAP <= palT - 12; // the circle and its credit line stay above the palette
      if (textW >= 340 && clearsPalette) break;
      // shrink toward the top-right corner
      imgS = Math.round(imgS * 0.94); imgL = W - imgS * 0.96 + (W * 0.5 + W * 0.52 * 0.96 - W) * 0; imgT = -imgS * 0.33;
    }
    return (
      <div ref={overlayRef} className={`fixed inset-0 z-[60] ${getBodyFontClass()}`} style={{ pointerEvents: 'none' }}>
        <svg data-hero-window data-hero-fade aria-hidden="true" className="absolute inset-0 h-full w-full" width={W} height={H}>
          <path fillRule="evenodd" fill="rgba(10,10,10,0.78)" style={{ pointerEvents: 'auto' }}
            d={`M0 0H${W}V${H}H0Z M${geo.cx - geo.r} ${geo.cy} a${geo.r} ${geo.r} 0 1 0 ${geo.r * 2} 0 a${geo.r} ${geo.r} 0 1 0 ${-geo.r * 2} 0Z`} />
        </svg>
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="hero-patterns-title" onKeyDown={trapTab} className="absolute inset-0" style={{ pointerEvents: 'none' }}>
          <div className="contents [&>*]:pointer-events-auto">
            {/* the window shows the live particles (owner, 12-14: the clean lines in Figma were a placeholder) */}
            {new URLSearchParams(window.location.search).get('lens') === '1' && lens}
            {geo.side ? (
              <>
                <div data-hero-fade data-hero-g-text className="absolute" style={{ left: textL, top: textT, width: textW }}>{title(textW < 480 ? 'sm' : 'lg')}</div>
                {frame(imgS, { left: imgL, top: imgT }, W - imgL - 24)}
                {swap({ left: geo.cx - 70, top: geo.cy + geo.r + 22 })}
                <div data-hero-fade className="absolute" style={{ left: geo.cx + geo.r + 84, top: geo.cy + geo.r * 0.2, width: W - (geo.cx + geo.r + 84) - 80 }}>
                  {palette(11, Math.min(64, Math.floor((W - (geo.cx + geo.r + 84) - 80 - 10 * 8) / 11)))}
                </div>
                {closeV === 'a' && closeBtn({ right: 24, top: header + 8 })}
                {closeV === 'b' && closeBtn({ left: textL + textW + 8, top: textT + 8 })}
                {closeV === 'c' && closeBtn({ left: imgL + imgS / 2 - (imgS / 2) * Math.SQRT1_2 - 22, top: imgT + imgS / 2 + (imgS / 2) * Math.SQRT1_2 - 22 })}
                {closeV === 'd' && closeBtn({ right: 80, bottom: 120 })}
              </>
            ) : (
              // phones and tablets: the window stays on top (as the site's band layout); below it, one scrolling column
              <div data-hero-fade className="absolute inset-x-0 overflow-y-auto overscroll-contain" style={{ top: geo.top, bottom: 0, padding: `20px ${geo.pad}px 32px`, background: 'rgba(14,14,16,0.82)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}>
                <div className="grid gap-6">
                  {title('sm')}
                  {swap({}, true)}
                  <div className="relative" style={{ height: Math.min(W - geo.pad * 2, 360) + (img ? 40 : 0) }}>{frame(Math.min(W - geo.pad * 2, 360), { left: 0, top: 0 })}</div>
                  {palette(Math.max(5, Math.floor((W - geo.pad * 2 + 8) / 52)), 44)}
                </div>
              </div>
            )}
            {!geo.side && closeBtn({ right: 12, top: 12 })}
          </div>
        </div>
      </div>
    );
  };
  const windowLayer = open && geo && typeof document !== 'undefined' && (variant === 'g' ? createPortal(renderG(geo), document.body) : createPortal(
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
      {proto && (
        <>
          {/* PROTOTYPE: the four stages as circles, above-left of the window (owner's Figma) */}
          {(variant === 'd' || variant === 'e') && (() => {
            // the frame sits above the window, a little right of its centre (owner's storyboard 814:4167)
            const fr = 60, fx = geo.cx + geo.r * 0.08, fy = proto.textTop + 110;
            const dx = fx - geo.cx, dy = fy - geo.cy, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.acos((geo.r - fr) / d);
            const tan = [th + al, th - al].map((t) => [geo.cx + geo.r * Math.cos(t), geo.cy + geo.r * Math.sin(t), fx + fr * Math.cos(t), fy + fr * Math.sin(t)]);
            return (
              <>
                <svg data-hero-fade aria-hidden="true" className="absolute inset-0 h-full w-full" width={geo.vw} height={geo.vh}>
                  {tan.map(([x1, y1, x2, y2], i) => (
                    <line key={i} data-hero-lens-line x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} strokeDasharray="1" stroke="#fff" strokeOpacity={0.55} strokeWidth={1} />
                  ))}
                </svg>
                <div data-hero-fade data-hero-lens aria-hidden="true" className="absolute overflow-hidden rounded-full ring-1 ring-white/50" style={{ left: fx - fr, top: fy - fr, width: fr * 2, height: fr * 2 }}>
                  <div className="h-full w-full" style={{ background: '#5b5b63' }}>
                    <canvas data-hero-morph className="block h-full w-full" />
                  </div>
                </div>
                <p data-hero-fade data-hero-why className="absolute text-[17px] font-normal leading-[1.6] text-white/[0.92] [word-break:auto-phrase]" style={{ left: geo.cx - geo.r, top: proto.textTop - 24, width: 520 }}>
                  {document.documentElement.lang.startsWith('ja')
                    ? '身の回りの自然から、ひらめきは生まれる。粘菌が網を広げるように、頭の中でつないで、かたちにする。'
                    : 'Ideas grow from the nature around us. Like a slime mold spreading its network, I connect them in my mind and give them form.'}
                </p>
              </>
            );
          })()}
          {variant === 'd' || variant === 'e' || variant === 'f' ? null : variant === 'c' ? (
            <div data-hero-fade className="absolute grid gap-4" style={{ left: geo.cx - geo.r - 79, top: proto.textTop, width: 528 }}>
              {/* WHY: the owner's philosophy in one or two sentences; the drawings below carry the change, no jargon */}
              <p className="text-[17px] font-normal leading-[1.6] text-white/[0.92] [word-break:auto-phrase]">
                {document.documentElement.lang.startsWith('ja')
                  ? '身の回りの自然から、ひらめきは生まれる。粘菌が網を広げるように、頭の中でつないで、かたちにする。'
                  : 'Ideas grow from the nature around us. Like a slime mold spreading its network, I connect them in my mind and give them form.'}
              </p>
              <div aria-hidden="true" className="flex gap-4">
                {[1, 2, 3, 4].map((n) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={n} data-hero-stage={n} ref={n === 4 ? stage4Ref : undefined} src={`/proto-hero/hand-${n}.svg`} alt="" width={120} height={120} />
                ))}
              </div>
            </div>
          ) : (
          <div data-hero-fade className="absolute flex gap-4" style={{ left: geo.cx - geo.r - (variant === 'a' ? 84 : 79), top: proto.textTop }}>
            {['spores', 'amoeba', 'fusion', 'plasmodium'].map((k, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={k} ref={i === 3 ? stage4Ref : undefined} src={`/proto-hero/${iconsV2 ? 'v2-' : ''}${k}.svg`} alt="" width={120} height={120} />
            ))}
          </div>
          )}
          {links.length > 0 && (
            <svg data-hero-fade aria-hidden="true" className="absolute inset-0 h-full w-full" width={geo.vw} height={geo.vh}>
              {links.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={0.9} strokeWidth={1.5} />)}
            </svg>
          )}
        </>
      )}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="hero-patterns-title"
        onKeyDown={trapTab}
        className="absolute"
        style={proto
          ? { pointerEvents: 'auto', left: proto.left, top: proto.textTop - 24, width: proto.width }
          : { pointerEvents: 'auto', left: geo.left, top: geo.top - lift, width: geo.width }}
      >
        {/* × first in the Tab order. Desktop: above the text's top-right. Phones and tablets: in the bottom-right
            corner of the area (owner, 12-01, Figma 577:417), so it never covers the text while it scrolls; when the
            band rises over the area (short screens) it stops just above the band. */}
        <button
          type="button"
          aria-label={t('close')}
          onClick={() => openWindow(false)}
          data-hero-fade
          className="absolute z-10 grid h-11 w-11 place-items-center rounded-full hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          // the same family as the back-to-top button and the "?" (owner, 12-02): translucent grey + blur, a dark round-capped stroke
          style={{
            background: '#d2d2d780', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
            // PROTOTYPE: right edge on the page's content edge, top level with the specimen's top
            ...(proto ? { top: 24, right: 0 } : geo.side ? { top: -16, right: 24 } : { top: Math.min(geo.areaBottom, geo.top) - geo.top - 44, right: geo.vw - geo.areaRight }),
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="#0000008f" strokeWidth="3" strokeLinecap="round">
            <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
          </svg>
        </button>
        {/* The same treatment on every screen (owner: no dark fill behind the text, only a blur that melts in).
            Desktop: beside the window the dimmed particles would sit behind the words as a busy texture; the blur
            evens them out, reaches 32px past the text and fades out over 56px. Phones and tablets: the text sits
            over the page below (the Work heading, thumbnails), so the blur is a little stronger and covers the band
            to the screen's edges, fading in at its top so it melts into the dim. It lives on its own layer that
            does not scroll (blur + mask on a scrolling box is fragile in Safari). */}
        <div
          aria-hidden="true"
          data-hero-fade
          className="pointer-events-none absolute"
          style={geo.side ? {
            inset: -32,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            maskImage: FEATHER,
            WebkitMaskImage: FEATHER,
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          } : {
            left: 0,
            right: 0,
            top: -24,
            height: geo.maxH + 24,
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            maskImage: BAND_FEATHER,
            WebkitMaskImage: BAND_FEATHER,
          }}
        />
        <div
          data-hero-fade
          ref={scrollRef}
          className="relative overflow-y-auto overscroll-contain"
          style={proto
            ? { maxHeight: geo.vh - proto.textTop + 8, padding: 24 }
            : geo.side
            ? { maxHeight: geo.maxH + lift, padding: dense ? 16 : 24 }
            // the text fades where it scrolls under the band's top and bottom (owner, 12-05: it was cut off sharply);
            // the fades are as tall as the padding, so nothing fades before the text is scrolled
            : { height: geo.maxH, padding: `24px ${geo.pad}px 16px`, maskImage: SCROLL_FADE, WebkitMaskImage: SCROLL_FADE }}
        >
          {proto && variant ? renderVariantText(variant) : renderWindowText(geo.side)}
        </div>
      </div>
    </div>,
    document.body,
  ));

  return (
    <div className={getBodyFontClass()}>
      <div className="relative">
        <canvas
          ref={canvasRef}
          role="button"
          tabIndex={0}
          aria-label={t('canvasLabel', { name })}
          onClick={() => engineRef.current?.next()}
          // while the window is open, a click inside it changes the pattern without taking focus out of the dialog
          onMouseDown={(e) => { if (open) e.preventDefault(); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); engineRef.current?.next(); }
          }}
          // touch: no tap highlight, no text selection on a long press, no double-tap zoom delay
          className="block aspect-square md:aspect-[16/6.5] max-h-[calc(100dvh-var(--site-header-height,4.5rem)-1.5rem)] w-full max-w-full cursor-pointer touch-manipulation select-none rounded-media [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        />

        {/* The "?": phones, flush with the area's right edge, mostly above its top edge (8px overlap; owner, 12-01); large screens, just above that corner (off the
            pattern). Hidden (and out of the Tab order) until the pattern begins. The focus ring is drawn inside
            the button, so the round frame cannot clip it. */}
        {!open && (
          <div
            aria-hidden={!shown}
            // same family as the back-to-top button (owner, 12-02: "make it look like the same design system"):
            // translucent grey #d2d2d7 at 50% with an 8px blur, no shadow, and a line icon in #0000008f, stroke 3, round caps
            // 32px across with a 20px glyph, the same size as the pause/play glyph below (owner, 12-05: 44px was too
            // large); the tap area stays 44px (::after). Phones: still 8px over the area's top edge.
            className={`absolute right-0 top-[-24px] z-20 md:right-0 md:top-[-40px] transition-opacity duration-200 motion-reduce:transition-none ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          >
            <button
              ref={pillRef}
              type="button"
              tabIndex={shown ? 0 : -1}
              aria-haspopup="dialog"
              aria-label={t('label')}
              onClick={() => openWindow(true)}
              style={{ background: '#d2d2d780', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
              className="relative grid h-8 w-8 place-items-center rounded-full after:absolute after:-inset-1.5 after:content-[''] hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink touch-manipulation [-webkit-tap-highlight-color:transparent]"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#0000008f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8.6 8.6a3.5 3.5 0 0 1 6.8 1.1c0 2.3-3.4 2.9-3.4 5.1" />
                <path d="M12 19.2v.01" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Under the area: pause/play (the motion can be stopped, WCAG 2.2.2) and a one-line hint that the area
          can be tapped. Quiet: icon only, caption size, the site's grey. */}
      <div className="mt-2 flex items-center gap-1">
        <button
          type="button"
          data-hero-pause
          aria-pressed={paused}
          aria-label={t('pause')}
          onClick={() => setPaused((p) => !p)}
          className="-ml-2.5 grid h-11 w-11 flex-none place-items-center rounded-full text-ink-tertiary hover:bg-surface-muted hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink"
        >
          {paused ? (
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-5 w-5" fill="currentColor"><path d="M4.5 3v10l8-5z" /></svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-5 w-5" fill="currentColor"><path d="M4 3h3v10H4zM9 3h3v10H9z" /></svg>
          )}
        </button>
        {/* 14px (owner, 12-05: 12px was too small to read) */}
        <p className="font-space-mono text-[14px] leading-[1.5] text-ink-tertiary">
          <span className="[@media(hover:none)]:hidden">{t('hint')}</span>
          <span className="hidden [@media(hover:none)]:inline">{t('hintTap')}</span>
        </p>
      </div>

      {/* one short announcement per pattern change (the visible text is not a live region: too long to hear each time) */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announce}</p>

      {windowLayer}
    </div>
  );
}
