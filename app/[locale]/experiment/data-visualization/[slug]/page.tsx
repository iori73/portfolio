// One data piece: a short introduction (the collection is one level up). The piece itself is plain HTML in
// public/experiment/data-visualization/<slug>/piece, so links to it are <a>, not next/link.
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { MoveUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { localePath } from '@/src/data/siteRoutes';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import type { Bi } from '@/src/data/bilingualBooks';
import { latinLang } from '@/src/lib/locale';
import { DV_PATH, DV_TAGS, DV_TITLE, getDataPiece, pieceImage, pieceUrl, titleParts } from '@/src/data/dataPieces';

const UI: Record<string, Bi> = {
  overview: { en: 'Overview', jp: '概要' },
  making: { en: 'How it was made', jp: 'つくり方' },
  sources: { en: 'Data and sources', jp: 'データと出典' },
  read: { en: 'Read the articles', jp: '記事を読む' },
};

const PILL =
  'inline-flex items-center gap-1.5 px-5 py-2.5 rounded-pill border border-line-section text-body text-ink hover:bg-surface-muted transition-colors';

export default async function DataPiecePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const piece = getDataPiece(slug);
  if (!piece) notFound();
  const t = await getTranslations({ locale, namespace: 'common' });
  const lang: keyof Bi = locale === 'jp' ? 'jp' : 'en';
  const open = pieceUrl(slug, locale);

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
            <BreadcrumbLink asChild>
              <Link href={localePath(DV_PATH, locale)} className="text-ink-tertiary hover:text-ink-secondary transition-colors">
                {DV_TITLE[lang]}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-ink-secondary">{piece.title[lang]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="flex flex-col gap-6 mb-16 md:mb-24">
        <h1 className="text-headline">
          {titleParts(piece, lang).map((part) => (
            <span key={part} className="inline-block">{part}</span>
          ))}
        </h1>
        <p className="text-body-lg text-ink-secondary">{piece.subtitle[lang]}</p>
        <ul className="flex gap-2 items-start flex-wrap">
          {DV_TAGS.map((tag) => (
            <li key={tag} lang={latinLang(tag)} className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
              {tag}
            </li>
          ))}
        </ul>
        {/* the button repeats this link for the keyboard and screen readers, so the picture is skipped there */}
        <a href={open} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true" className="block mt-4 rounded-media overflow-hidden hover:opacity-90 transition-opacity">
          <img src={pieceImage(slug, 'hero', locale)} alt={piece.heroAlt[lang]} width={1800} height={1125} className="w-full h-auto" />
        </a>
        <a
          href={open}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center justify-center self-stretch md:self-start px-6 py-3 rounded-pill bg-ink text-white text-body-lg font-semibold whitespace-nowrap transition-colors duration-200 hover:bg-ink-secondary"
        >
          {t('viewPiece')}
          <span className="sr-only">{t('opensNewTab')}</span>
        </a>
      </section>

      <section className="py-12 md:py-16 border-t border-line-subtle">
        <h2 className="text-title mb-6">{UI.overview[lang]}</h2>
        <div className="flex flex-col gap-4">
          {piece.overview.map((p) => (
            <p key={p.en} className="text-body-lg">{p[lang]}</p>
          ))}
        </div>
        <ul className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {piece.scenes.map((s) => (
            <li key={s.img} className="min-w-0">
              <figure>
                <img
                  src={pieceImage(slug, s.img, locale)}
                  alt={s.alt[lang]}
                  width={1800}
                  height={1125}
                  loading="lazy"
                  className="w-full h-auto rounded-media"
                />
                <figcaption className="mt-3 text-body-sm text-ink-secondary">{s.caption[lang]}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section className="py-12 md:py-16 border-t border-line-subtle">
        <h2 className="text-title mb-6">{UI.making[lang]}</h2>
        <p className="text-body-lg">{piece.making[lang]}</p>
      </section>

      <section className="py-12 md:py-16 border-t border-line-subtle">
        <h2 className="text-title mb-6">{UI.sources[lang]}</h2>
        <ul className="flex flex-col gap-4">
          {piece.sources.map((s) => (
            <li key={s.label.en} className="text-body-lg">
              {s.href ? (
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  lang={latinLang(s.label[lang])}
                  className="underline underline-offset-4 hover:text-ink-secondary transition-colors"
                >
                  {s.label[lang]}
                </a>
              ) : (
                <span lang={latinLang(s.label[lang])}>{s.label[lang]}</span>
              )}
              <span className="block text-body text-ink-secondary">{s.note[lang]}</span>
            </li>
          ))}
        </ul>
      </section>

      {piece.articles.length > 0 && (
        <section className="py-12 md:py-16 border-t border-line-subtle">
          <h2 className="text-title mb-6">{UI.read[lang]}</h2>
          <div className="flex flex-wrap gap-3">
            {piece.articles.map((a) => (
              <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer" className={PILL}>
                {a.label}
                <MoveUpRight className="size-4 shrink-0 text-ink-tertiary" aria-hidden />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
