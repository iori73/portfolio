// PROTOTYPE (not for main): the home hero with 読書は森 as a teaser in place of the pattern canvas
// (owner's Figma 861:4170, 2026-12-15). The full explanation stays at /proto/interests/books.
import { getLocale } from 'next-intl/server';
import BookDataProvider from '@/src/components/proto/interests/BookDataProvider';
import { getLiveBookData } from '@/src/lib/notionBooks';
import enMessages from '@/messages/en.json';
import BooksField from '@/src/components/proto/interests/BooksField';

const enHero = enMessages.hero;

export default async function HeroBooksPage() {
  const [locale, books] = await Promise.all([getLocale(), getLiveBookData()]);
  return (
    <div className="mt-24 md:mt-28 md:mb-16">
      <section className="pb-16 md:py-24">
        <div className="flex-1">
          <h1 className="text-display mb-4">{enHero.name}</h1>
          <p className="text-body-lg font-helvetica-neue leading-snug">{enHero.description1}</p>
          <p className="text-body-lg font-helvetica-neue leading-snug">{enHero.description2}</p>
        </div>
        <div className="mt-10 md:mt-14">
          <BookDataProvider data={books}><BooksField href={`/${locale}/proto/interests/books`} /></BookDataProvider>
        </div>
      </section>
    </div>
  );
}
