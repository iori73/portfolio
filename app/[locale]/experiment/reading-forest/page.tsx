// Reading Log (made by treating reading as a forest): the reading list as small multiples — one plot per genre, trees seen from above.
// Linked from /experiment. Same frame and breadcrumb as the other experiment pages (article-pipeline, bilingual-books).
// Draws the snapshot in src/components/proto/interests/data/books.ts, or the live Notion list (read once a day) when NOTION_BOOKS_TOKEN is set.
import Link from 'next/link';
import { localePath } from '@/src/data/siteRoutes';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import BooksPlots from '@/src/components/proto/interests/BooksPlots';
import BookDataProvider from '@/src/components/proto/interests/BookDataProvider';
import { getLiveBookData } from '@/src/lib/notionBooks';

export default async function ReadingLogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const books = await getLiveBookData();
  return (
    <div className="my-24 md:mt-28 md:mb-16">
      <Breadcrumb className="mb-8">
        <BreadcrumbList className="text-label">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={localePath('/experiment', locale)} className="text-ink-tertiary hover:text-ink-secondary transition-colors">
                Experiment
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-ink-secondary">Reading Log</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <BookDataProvider data={books}><BooksPlots /></BookDataProvider>
    </div>
  );
}
