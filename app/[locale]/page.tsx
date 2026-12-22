// Home. The hero shows the reading garden (読書は森) as a teaser for the Reading Log, in place of the pattern canvas.
// Layout: the strip (genre tiles as a band across the screen, owner's Figma Frame 100; owner 12-19: これを本番に反映して).
// The pattern hero (src/components/home/HeroPatterns.tsx) is kept, not rendered, so it can be switched back.
// Books: the live Notion list (read once a day) when available, otherwise the snapshot — same as /experiment/reading-forest.
import HomeContent from '@/src/components/home/HomeContent';
import { localePath } from '@/src/data/siteRoutes';
import BookDataProvider from '@/src/components/proto/interests/BookDataProvider';
import BooksField from '@/src/components/proto/interests/BooksField';
import { getLiveBookData } from '@/src/lib/notionBooks';
import { SNAPSHOT_DATA } from '@/src/components/proto/interests/data/books';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const [{ locale }, live] = await Promise.all([params, getLiveBookData()]);
  return (
    <HomeContent
      hero={
        <BookDataProvider data={live ?? SNAPSHOT_DATA}>
          <BooksField bleed zoom={1.6} layout="strip" href={localePath('/experiment/reading-forest', locale)} />
        </BookDataProvider>
      }
    />
  );
}
