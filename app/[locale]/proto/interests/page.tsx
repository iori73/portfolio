// PROTOTYPE (not for main, 2026-12-14): the owner's own data, drawn by hand as nature — the three ideas from Figma 'ideas'.
// Each also has its own page: ./books (the earlier forest: ./books/forest), ./github (the earlier spiral: ./github/spiral), ./activity.
import BooksPlots from '@/src/components/proto/interests/BooksPlots';
import GithubCalendar from '@/src/components/proto/interests/GithubCalendar';
import ActivityBloom from '@/src/components/proto/interests/ActivityBloom';
import BookDataProvider from '@/src/components/proto/interests/BookDataProvider';
import { getLiveBookData } from '@/src/lib/notionBooks';

export default async function InterestsProtoPage() {
  const books = await getLiveBookData(); // Notion, read at most once a day; null → the snapshot
  return (
    <main className="mx-auto mt-[var(--site-header-height)] flex w-full max-w-[1280px] flex-col gap-24 px-4 pb-24 pt-10 md:px-8 md:pt-14">
      <section id="books" className="scroll-mt-28"><BookDataProvider data={books}><BooksPlots /></BookDataProvider></section>
      <section id="github" className="scroll-mt-28"><GithubCalendar /></section>
      <section id="activity" className="scroll-mt-28"><ActivityBloom /></section>
    </main>
  );
}
