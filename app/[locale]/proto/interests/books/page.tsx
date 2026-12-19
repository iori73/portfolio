// PROTOTYPE (not for main): the reading list as small multiples — one plot per genre, trees seen from above.
// The earlier side-view forest: ./forest
import BooksPlots from '@/src/components/proto/interests/BooksPlots';
import BookDataProvider from '@/src/components/proto/interests/BookDataProvider';
import { getLiveBookData } from '@/src/lib/notionBooks';

export default async function BooksPlotsPage() {
  const books = await getLiveBookData();
  return (
    <main className="mx-auto mt-[var(--site-header-height)] w-full max-w-[1280px] px-4 pb-24 pt-10 md:px-8 md:pt-14">
      <BookDataProvider data={books}><BooksPlots /></BookDataProvider>
    </main>
  );
}
