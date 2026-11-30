'use client';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { softBreaks } from '@/src/lib/softBreaks';
import { mountHeroPatterns, drawSpecimen, HERO_PATTERN_IDS } from './heroPatterns/engine';

/**
 * Proposal (open the page with ?explainer=apple): the "?" opens a full-screen dark sheet that tells
 * what the hero is the way a product page does: the thing itself, large and live; one bold line;
 * three numbers; then the pattern you are looking at, by name. One idea per screen, few words.
 *
 * The sheet runs its own copy of the particles (white on black), already filled so the pattern forms
 * at once, and follows the pattern of the area on the page. Clicking it, or "Another pattern",
 * changes the pattern in both. × or Esc closes; focus returns to the "?".
 */

const TOTAL = HERO_PATTERN_IDS.length;

type Props = {
  open: boolean;
  patternId: string;
  seen: number;
  onNext: () => void;
  onClose: () => void;
  bodyFontClass: string;
};

function BigSpecimen({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawSpecimen(ref.current, id, 112); }, [id]);
  return <canvas ref={ref} aria-hidden="true" className="h-[88px] w-[88px] flex-none rounded-[2px] md:h-28 md:w-28" />;
}

export default function HeroStory({ open, patternId, seen, onNext, onClose, bodyFontClass }: Props) {
  const t = useTranslations('heroPatterns');
  const s = useTranslations('heroPatterns.story');
  const sheetRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<{ next: () => void; show: (id: string) => void; destroy: () => void } | null>(null);
  const patternRef = useRef(patternId);
  patternRef.current = patternId;

  // the sheet's own particles, white on black, starting from the pattern on the page
  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const engine = mountHeroPatterns(canvasRef.current, { initial: patternRef.current, ink: '#F5F5F7', formed: true });
    engineRef.current = engine;
    return () => { engine.destroy(); engineRef.current = null; };
  }, [open]);
  useEffect(() => { engineRef.current?.show(patternId); }, [patternId]);

  // open: hold the page still, focus the sheet, and let things rise into view as they are reached
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    const sheet = sheetRef.current;
    sheet?.focus({ preventScroll: true });
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) sheet?.animate?.([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
    let io: IntersectionObserver | null = null;
    const items = sheet ? [...sheet.querySelectorAll<HTMLElement>('[data-reveal]')] : [];
    if (reduce || !('IntersectionObserver' in window)) items.forEach((el) => el.setAttribute('data-shown', ''));
    else {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute('data-shown', ''); io?.unobserve(e.target); } }), { root: sheet, threshold: 0.2 });
      items.forEach((el) => io!.observe(el));
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { root.style.overflow = prev; io?.disconnect(); document.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  // keep Tab inside the sheet (it is a modal dialog)
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !sheetRef.current) return;
    const items = [...sheetRef.current.querySelectorAll<HTMLElement>('button, canvas[tabindex="0"]')];
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === sheetRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  if (!open || typeof document === 'undefined') return null;
  const name = t(`patterns.${patternId}.name`);
  // Apple-style type on black: #F5F5F7 text, #86868B secondary (about 5.9:1 on black), weight 600 throughout.
  // The big numbers are in light tints of miru (the seaweed green the logo comes from), large text over 3:1.
  const reveal = 'translate-y-6 opacity-0 transition-all duration-700 ease-out data-[shown]:translate-y-0 data-[shown]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none';
  const tiles = [
    { label: s('tile1Label'), big: '3', line: s('tile1Line') },
    { label: s('tile2Label'), big: String(TOTAL), line: s('tile2Line') },
    { label: s('tile3Label'), big: '1', line: s('tile3Line') },
  ];

  return createPortal(
    <div
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hero-story-title"
      tabIndex={-1}
      onKeyDown={trapTab}
      className={`fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-black text-[#F5F5F7] outline-none ${bodyFontClass}`}
    >
      {/* local bar, as on a product page: the name on the left, close on the right */}
      <div className="sticky top-0 z-10 border-b border-white/10 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-4 md:px-6">
          <span className="text-[19px] font-semibold tracking-tight md:text-[21px]">{s('eyebrow')}</span>
          <button
            type="button"
            aria-label={t('close')}
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.14] text-xl hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            ×
          </button>
        </div>
      </div>

      {/* 1. the thing itself, large and live, then one line */}
      <section className="mx-auto max-w-[1100px] px-4 pb-20 pt-6 md:px-6 md:pb-32 md:pt-10">
        <canvas
          ref={canvasRef}
          role="button"
          tabIndex={0}
          aria-label={t('canvasLabel')}
          onClick={onNext}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNext(); } }}
          className="block aspect-square w-full cursor-pointer touch-manipulation select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:aspect-[16/7]"
        />
        <p className="mt-8 text-[21px] font-semibold tracking-tight md:mt-12 md:text-[28px]">{s('eyebrow')}</p>
        <h2 id="hero-story-title" className="mt-1 text-[44px] font-semibold leading-[1.08] tracking-[-0.015em] md:text-[80px]">
          {softBreaks(s('headline'))}
        </h2>
        <p className="mt-5 max-w-[640px] text-[19px] font-semibold leading-[1.4] text-[#86868B] [word-break:auto-phrase] md:text-[24px]">{s('sub')}</p>
      </section>

      {/* 2. three numbers */}
      <section className="mx-auto max-w-[1100px] px-4 pb-20 md:px-6 md:pb-32">
        <h3 data-reveal className={`mb-10 text-center text-[36px] font-semibold leading-[1.1] tracking-[-0.01em] md:mb-14 md:text-[56px] ${reveal}`}>
          {softBreaks(s('numbersTitle'))}
        </h3>
        <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
          {tiles.map((tile, i) => (
            <li
              key={tile.label}
              data-reveal
              style={{ transitionDelay: `${i * 90}ms` }}
              className={`grid place-items-center rounded-[28px] bg-[#161617] px-8 py-12 text-center md:py-16 ${reveal}`}
            >
              <span className="text-[17px] font-semibold text-[#86868B]">{tile.label}</span>
              <span className="mt-1 bg-gradient-to-b from-[#E3EAB8] to-[#A9B866] bg-clip-text text-[96px] font-semibold leading-none tracking-[-0.03em] text-transparent md:text-[120px]">
                {tile.big}
              </span>
              <span className="mt-4 max-w-[260px] text-[17px] font-semibold leading-[1.45] text-[#86868B] md:text-[19px]">{softBreaks(tile.line)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. the pattern you are looking at, by name */}
      <section className="mx-auto max-w-[1100px] px-4 pb-16 md:px-6 md:pb-24">
        <div data-reveal className={`rounded-[28px] bg-[#161617] p-8 md:p-14 ${reveal}`}>
          <div aria-live="polite" className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start md:gap-10">
            <BigSpecimen id={patternId} />
            <div className="min-w-0">
              <p className="text-[17px] font-semibold text-[#86868B] md:text-[19px]">{t('nowLabel')}</p>
              <p className="mt-1 text-[44px] font-semibold leading-[1.08] tracking-[-0.015em] [overflow-wrap:anywhere] md:text-[64px]">{name}</p>
              <p className="mt-4 max-w-[640px] text-[19px] font-semibold leading-[1.45] text-[#86868B] [word-break:auto-phrase] md:text-[21px]">{t(`patterns.${patternId}.desc`)}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5F5F7] pl-5 pr-6 text-[17px] font-semibold text-black hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white touch-manipulation"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
                    <path d="M12.5 1.8v2.9H9.6" />
                  </svg>
                  {t('another')}
                </button>
                <p data-hero-seen className="text-[15px] font-semibold text-[#86868B]">
                  {seen > 1 ? t('seen', { n: seen, total: TOTAL }) : s('orPattern')}
                </p>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-10 max-w-[720px] font-fira-mono text-[12px] leading-[1.7] text-[#86868B]">{t('foot')}</p>
      </section>
    </div>,
    document.body,
  );
}
