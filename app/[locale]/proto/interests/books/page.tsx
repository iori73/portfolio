// PROTOTYPE (not for main): the reading list as a forest.
import BooksForest from '@/src/components/proto/interests/BooksForest';

export default function BooksForestPage() {
  return (
    <main className="mx-auto mt-[var(--site-header-height)] w-full max-w-[1280px] px-4 pb-24 pt-10 md:px-8 md:pt-14">
      <BooksForest />
    </main>
  );
}
