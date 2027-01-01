// The salmon piece: a short introduction. The piece itself is plain HTML in public/experiment/salmon-sea/piece,
// so links to it are <a>, not next/link (it is outside the Next router).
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
import {
  SS_ARTICLES,
  SS_HERO_ALT,
  SS_IMG,
  SS_MAKING,
  SS_OVERVIEW,
  SS_SCENES,
  SS_SOURCES,
  SS_SUBTITLE,
  SS_TAGS,
  SS_TITLE,
  salmonPieceUrl,
} from '@/src/data/salmonSea';

const UI: Record<string, Bi> = {
  overview: { en: 'Overview', jp: '概要' },
  making: { en: 'How it was made', jp: 'つくり方' },
  sources: { en: 'Data and sources', jp: 'データと出典' },
  read: { en: 'Read the articles', jp: '記事を読む' },
};

const PILL =
  'inline-flex items-center gap-1.5 px-5 py-2.5 rounded-pill border border-line-section text-body text-ink hover:bg-surface-muted transition-colors';

export default async function SalmonSeaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'common' });
  const lang: keyof Bi = locale === 'jp' ? 'jp' : 'en';
  const piece = salmonPieceUrl(locale);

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
            <BreadcrumbPage className="text-ink-secondary">{SS_TITLE[lang]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="flex flex-col gap-6 mb-16 md:mb-24">
        <h1 className="text-headline">{SS_TITLE[lang]}</h1>
        <p className="text-body-lg text-ink-secondary">{SS_SUBTITLE[lang]}</p>
        <ul className="flex gap-2 items-start flex-wrap">
          {SS_TAGS.map((tag) => (
            <li key={tag} lang={latinLang(tag)} className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
              {tag}
            </li>
          ))}
        </ul>
        {/* the button repeats this link for the keyboard and screen readers, so the picture is skipped there */}
        <a href={piece} tabIndex={-1} aria-hidden="true" className="block mt-4 rounded-media overflow-hidden hover:opacity-90 transition-opacity">
          <img src={`${SS_IMG}/hero-${lang}.webp`} alt={SS_HERO_ALT[lang]} width={1800} height={1125} className="w-full h-auto" />
        </a>
        <a
          href={piece}
          className="inline-flex items-center justify-center self-stretch md:self-start px-6 py-3 rounded-pill bg-ink text-white text-body-lg font-semibold whitespace-nowrap transition-colors duration-200 hover:bg-ink-secondary"
        >
          {t('viewPiece')}
        </a>
      </section>

      <section className="py-12 md:py-16 border-t border-line-subtle">
        <h2 className="text-title mb-6">{UI.overview[lang]}</h2>
        <div className="flex flex-col gap-4">
          {SS_OVERVIEW.map((p) => (
            <p key={p.en} className="text-body-lg">{p[lang]}</p>
          ))}
        </div>
        <ul className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {SS_SCENES.map((s) => (
            <li key={s.img} className="min-w-0">
              <figure>
                <img
                  src={`${SS_IMG}/${s.img}-${lang}.webp`}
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
        <p className="text-body-lg">{SS_MAKING[lang]}</p>
      </section>

      <section className="py-12 md:py-16 border-t border-line-subtle">
        <h2 className="text-title mb-6">{UI.sources[lang]}</h2>
        <ul className="flex flex-col gap-4">
          {SS_SOURCES.map((s) => (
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

      {SS_ARTICLES.length > 0 && (
        <section className="py-12 md:py-16 border-t border-line-subtle">
          <h2 className="text-title mb-6">{UI.read[lang]}</h2>
          <div className="flex flex-wrap gap-3">
            {SS_ARTICLES.map((a) => (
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
