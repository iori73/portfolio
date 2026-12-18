// PROTOTYPE (not for main): the home hero with 読書は森 as a teaser in place of the pattern canvas
// (owner's Figma 861:4170, 2026-12-15). The full explanation stays at /proto/interests/books.
import { getLocale } from 'next-intl/server';
import BookDataProvider from '@/src/components/proto/interests/BookDataProvider';
import { getLiveBookData } from '@/src/lib/notionBooks';
import { SNAPSHOT_DATA, type BookData } from '@/src/components/proto/interests/data/books';

/** ?layout=grove (林), ?layout=circle (円) ?layout=tiles (タイル) or ?layout=strip (帯, Figma Frame 100): other ways to plant, to compare with the grid (owner 12-18) */
/** stress test for growth: ?x=3 draws every book three times (made-up copies), to check the layout as the list grows */
function multiply(d: BookData, x: number): BookData {
  if (!(x > 1)) return d;
  return { ...d, books: Array.from({ length: Math.min(20, Math.floor(x)) }, (_, k) => d.books.map((b) => (k ? { ...b, title: `${b.title} #${k + 1}` } : b))).flat() };
}
import enMessages from '@/messages/en.json';
import BooksField from '@/src/components/proto/interests/BooksField';

const enHero = enMessages.hero;

export default async function HeroBooksPage({ searchParams }: { searchParams: Promise<{ x?: string; layout?: string }> }) {
  const [locale, live, sp] = await Promise.all([getLocale(), getLiveBookData(), searchParams]);
  const books = multiply(live ?? SNAPSHOT_DATA, Number(sp.x));
  return (
    <div className="mt-24 md:mt-28 md:mb-16">
      {/* the garden bleeds to the screen edges; clip so a desktop scrollbar never adds a sideways scroll */}
      <style>{'html,body{overflow-x:clip}'}</style>
      <section className="pb-16 md:py-24">
        <div className="flex-1">
          <h1 className="text-display mb-4">{enHero.name}</h1>
          <p className="text-body-lg font-helvetica-neue leading-snug">{enHero.description1}</p>
          <p className="text-body-lg font-helvetica-neue leading-snug">{enHero.description2}</p>
        </div>
        <div className="mt-10 md:mt-14">
          <BookDataProvider data={books}><BooksField bleed zoom={1.6} layout={(['grove', 'circle', 'tiles', 'strip'] as const).find((k) => k === sp.layout) ?? 'grid'} href={`/${locale}/proto/interests/books`} /></BookDataProvider>
        </div>
      </section>
    </div>
  );
}
