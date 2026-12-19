'use client';
// PROTOTYPE: each colour concept (BooksPlots CONCEPTS, ?colour=) side by side. The site forbids framing (X-Frame-Options DENY),
// so each card shows a still of the whole garden (all 16 plots) and links to the live hero and garden in that concept.
// Stills: public/proto/colours/<key>.jpg, captured from /proto/interests/books?colour=<key> (2026-12-17).
import { useLocale } from 'next-intl';
import { CONCEPTS } from './BooksPlots';

export default function ColourCompare() {
  const locale = useLocale();
  return (
    <div className="mx-auto mt-28 max-w-[1600px] px-6 pb-24">
      <h1 className="text-title-lg mb-2">庭の色の案 / Garden colour concepts</h1>
      <p className="text-body mb-10 text-ink-secondary">
        描き方は今の j のまま（年輪の筆跡・灰色の紙）。変えたのは色の考え方だけ。リンクから動く版を開けます。<br />
        The way of painting stays j (tree-ring strokes, grey paper); only the colour concept changes. The links open the live versions.
      </p>
      <div className="grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-2">
        {Object.entries(CONCEPTS).map(([key, c]) => (
          <section key={key}>
            <h2 className="text-title">{c.jp} <span className="text-ink-secondary">/ {c.en}</span></h2>
            <p className="text-body-sm mb-3 mt-1 text-ink-secondary">{c.note}<br />{c.noteEn}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/proto/colours/${key}.jpg`} alt={`${c.en}: the whole garden, 16 plots`} className="w-full rounded-xl border border-line-subtle" />
            <div className="mt-2 flex gap-5 text-body-sm">
              <a className="underline" href={`/${locale}/proto/interests/hero?colour=${key}`} target="_blank" rel="noreferrer">ヒーローで見る / Hero</a>
              <a className="underline" href={`/${locale}/proto/interests/books?colour=${key}`} target="_blank" rel="noreferrer">庭の全体 / Whole garden</a>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
