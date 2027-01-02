// The collection of data pieces, between Experiment and each piece's detail page.
// Metadata is exported here, not from a layout.tsx: a layout would also wrap the detail pages.
import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { localePath } from '@/src/data/siteRoutes';
import { buildPageMetadata } from '@/src/lib/pageMetadata';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import type { Bi } from '@/src/data/bilingualBooks';
import { DATA_PIECES, DV_DESCRIPTION, DV_PATH, DV_TITLE, DV_TITLE_PARTS, pieceImage, piecePath, pieceUrl, titleParts } from '@/src/data/dataPieces';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({
    path: DV_PATH,
    locale,
    title: DV_TITLE,
    description: DV_DESCRIPTION,
    image: 'data-visualization.jpg',
  });
}

const BUTTON =
  'inline-flex items-center justify-center w-full md:w-auto px-6 py-3 rounded-pill text-body-lg font-semibold whitespace-nowrap transition-colors duration-200';

export default async function DataVisualizationPage({ params }: { params: Params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'common' });
  const lang: keyof Bi = locale === 'jp' ? 'jp' : 'en';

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
            <BreadcrumbPage className="text-ink-secondary">{DV_TITLE[lang]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="flex flex-col gap-4 mb-12 md:mb-16">
        <h1 className="text-headline">
          {DV_TITLE_PARTS[lang].map((part) => (
            <span key={part} className="inline-block whitespace-pre-wrap">{part}</span>
          ))}
        </h1>
        <p className="text-body-lg text-ink-secondary">{DV_DESCRIPTION[lang]}</p>
      </section>

      {/* newest first, the same rule as Experiment */}
      <ul>
        {DATA_PIECES.map((piece) => (
          <li
            key={piece.slug}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-12 border-t border-line-subtle"
          >
            <div className="lg:col-span-7 min-w-0">
              <img
                src={pieceImage(piece.slug, 'hero', locale)}
                alt={piece.heroAlt[lang]}
                width={1800}
                height={1125}
                className="w-full h-auto rounded-media"
              />
            </div>
            <div className="lg:col-span-5 min-w-0 flex flex-col gap-8">
              <div className="flex flex-col gap-4">
                <h2 className="text-title">
                  {titleParts(piece, lang).map((part) => (
                    <span key={part} className="inline-block">{part}</span>
                  ))}
                </h2>
                <p className="text-body-lg">{piece.subtitle[lang]}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={pieceUrl(piece.slug, locale)}
                  target="_blank"
                  rel="noopener"
                  className={`${BUTTON} bg-ink text-white hover:bg-ink-secondary`}
                >
                  {t('viewPiece')}
                  <span className="sr-only">: {piece.title[lang]}{t('opensNewTab')}</span>
                </a>
                <Link
                  href={localePath(piecePath(piece.slug), locale)}
                  className={`${BUTTON} border border-line-section text-ink hover:bg-surface-muted`}
                >
                  {t('viewDetails')}
                  <span className="sr-only">: {piece.title[lang]}</span>
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
