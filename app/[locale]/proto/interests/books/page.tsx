// PROTOTYPE (not for main): the reading list as small multiples — one plot per genre, trees seen from above.
// The earlier side-view forest: ./forest
import BooksPlots from '@/src/components/proto/interests/BooksPlots';

export default function BooksPlotsPage() {
  return (
    <main className="mx-auto mt-[var(--site-header-height)] w-full max-w-[1280px] px-4 pb-24 pt-10 md:px-8 md:pt-14">
      <BooksPlots />
    </main>
  );
}
