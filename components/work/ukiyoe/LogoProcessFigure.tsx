import LineArrow from '@/src/components/work/LineArrow';
import { softBreaks } from '@/src/lib/softBreaks';

/**
 * Logo design process, from the owner's workspace (Figma floating-world, section 1399:6404, 2026-07-03).
 * Row 1: how the first idea (faces repeated like a kaleidoscope) came about.
 * Row 2: the rebuild — Google's AI answer on ukiyo-e composition (as text) → the mark → the favicon version.
 * Marks are the SVGs exported from that section; labels are text in code (ja / en).
 */

type Step = { src: string; ja: string; en: string };

const FIRST: Step[] = [
  { src: '01-face.svg', ja: '斜めから¦見た顔', en: 'A face seen at an angle' },
  { src: '02-kimono-line.svg', ja: '着物の¦なめらかな線', en: 'The smooth line of a kimono' },
  { src: '03-composition.svg', ja: 'よく見る構図¦（人物・枝・建物）', en: 'A common composition (figure, branch, building)' },
  { src: '04-parallel-repeat.svg', ja: '顔のパーツを¦並べて繰り返す', en: 'Face parts repeated in rows' },
  { src: '05-kaleidoscope.svg', ja: '顔を万華鏡の¦ように繰り返す¦（最初の案）', en: 'Faces repeated like a kaleidoscope (the first idea)' },
];

// The four features Google's AI gave, in the body text's wording. The mark uses the first one
// (body: "マークには、このうちの「大胆なトリミング」を使いました").
const FEATURES = [
  { ja: '大胆な近景トリミング', en: 'Bold close-up cropping', used: true },
  { ja: '対角線による躍動感', en: 'Movement from diagonals' },
  { ja: '複数の視点を混ぜた遠近法とデフォルメ', en: 'Mixed viewpoints and deformation' },
  { ja: '枠の意識と余白', en: 'Awareness of the frame, and empty space' },
];

function Mark({ s, jp }: { s: Step; jp: boolean }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/work/ukiyoe/logo-process/${s.src}`} alt="" width={100} height={100} className="h-16 w-16 md:h-20 md:w-20" />
      <p className="text-body-sm leading-snug text-ink-secondary">{jp ? softBreaks(s.ja) : s.en}</p>
    </div>
  );
}

function Arrow() {
  return (
    // phones: the down arrow is the 56x24 arrow turned 90°, so its box must be 56px tall or it runs into the labels
    <div aria-hidden className="flex h-14 items-center justify-center sm:h-auto sm:items-start sm:pt-6 md:pt-8">
      <LineArrow direction="down" className="sm:hidden" />
      <LineArrow direction="right" className="hidden sm:block" />
    </div>
  );
}

/*
 * Both rows share one grid (5 steps with arrows between), so the rebuild row lines up under the first:
 * the AI's answer spans steps 1-3, the mark and the favicon sit under steps 4 and 5 (owner, 12-02: the lower
 * left was "not designed at all" — a raw screenshot whose text could not be read, floating apart from the marks).
 * The answer is text in code, not a screenshot (CLAUDE.md: figures whose content is text are built in code).
 * Phones: one column with down arrows.
 */
const GRID =
  'flex flex-col items-center gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start sm:gap-x-1 sm:gap-y-0';

export default function LogoProcessFigure({ locale }: { locale: string }) {
  const jp = locale === 'jp';
  return (
    <div className="rounded-lg border border-line-section bg-[#F8F5F0] p-4 md:p-6">
      <p className="mb-4 text-body font-bold text-ink">{jp ? '最初の案ができるまで' : 'How the first idea came about'}</p>
      <ol className={GRID}>
        {FIRST.map((s, i) => (
          <li key={s.src} className="contents">
            <div className="w-[200px] sm:w-auto"><Mark s={s} jp={jp} /></div>
            {i < FIRST.length - 1 && <Arrow />}
          </li>
        ))}
      </ol>

      <div className="my-6 border-t border-black/10" />

      <p className="mb-4 text-body font-bold text-ink">{jp ? '作り直し' : 'The rebuild'}</p>
      <div className={GRID}>
        <div className="w-full max-w-[360px] rounded-md bg-white/70 p-4 ring-1 ring-inset ring-black/10 sm:col-span-5 sm:max-w-none">
          <p className="text-body-sm font-bold leading-snug text-ink">
            {jp ? 'Google の AI に聞いた「浮世絵の構図の特徴」' : 'Asked Google’s AI: what defines ukiyo-e composition?'}
          </p>
          <ol className="mt-3 grid gap-1.5">
            {FEATURES.map((f, i) => (
              <li key={f.ja} className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 text-body-sm leading-snug ${f.used ? 'text-ink' : 'text-ink-secondary'}`}>
                <span className="w-4 shrink-0 font-fira-mono tabular-nums text-ink-tertiary">{i + 1}</span>
                <span className={f.used ? 'font-bold' : ''}>{jp ? f.ja : f.en}</span>
                {f.used && (
                  <span className="shrink-0 rounded-full bg-ink px-2 py-1 text-[12px] font-medium leading-none text-white">
                    {jp ? 'マークに使う' : 'used in the mark'}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
        <Arrow />
        <div className="w-[200px] sm:w-auto">
          <Mark s={{ src: '06-mark.svg', ja: 'マーク：¦大胆なトリミング、¦中心からずらす', en: 'The mark: bold cropping, set off-centre' }} jp={jp} />
        </div>
        <Arrow />
        <div className="w-[200px] sm:w-auto">
          <Mark s={{ src: '07-favicon.svg', ja: 'favicon 用：¦細部を省き、¦線を太く', en: 'For the favicon: details dropped, lines thickened' }} jp={jp} />
        </div>
      </div>
    </div>
  );
}
