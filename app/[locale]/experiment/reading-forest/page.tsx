// 読書は森 / Reading is a forest: the reading list as small multiples — one plot per genre, trees seen from above.
// Linked from /experiment. Draws the snapshot in src/components/proto/interests/data/books.ts,
// or the live Notion list (read once a day) when NOTION_BOOKS_TOKEN is set.
import BooksPlots from '@/src/components/proto/interests/BooksPlots';
import BookDataProvider from '@/src/components/proto/interests/BookDataProvider';
import { getLiveBookData } from '@/src/lib/notionBooks';

export default async function ReadingForestPage() {
  const books = await getLiveBookData();
  return (
    <main className="mx-auto mt-[var(--site-header-height)] w-full max-w-[1280px] px-4 pb-24 pt-10 md:px-8 md:pt-14">
      <BookDataProvider data={books}><BooksPlots /></BookDataProvider>
    </main>
  );
}
