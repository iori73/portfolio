'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import WorkCard, { WorkCardImage } from '@/src/components/work/WorkCard';
import { useWorkCardLink } from '@/src/hooks/useWorkCardLink';
import PluginCardDeckThumb, { PLUGIN_DECK_HERO_MAX_SCALE } from '@/components/work/figma-plugins/PluginCardDeckThumb';
import HeroPatterns from '@/src/components/home/HeroPatterns';
// The hero headline is English on both locales, so it reads the EN messages directly
// instead of useTranslations (which resolves to the active locale).
import enMessages from '@/messages/en.json';

const enHero = enMessages.hero;

export default function Home() {
  const t = useTranslations();
  const locale = useLocale();
  const workCard = useWorkCardLink();
  const router = useRouter();
  // 作品ページを、手が空いたときに先読みしておく。カードを押してからの待ちを短くする（2026-12-04 スマホの FB）
  useEffect(() => {
    const go = () => ['client-case-studies', 'nakahatsu', 'figma-plugins', 'ukiyoe'].forEach((s) => router.prefetch(workCard.href(s)));
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(go); return () => w.cancelIdleCallback?.(id); }
    const id = setTimeout(go, 1500); return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);
  const ukiyoeImageRef = useRef<HTMLDivElement>(null);
  const figmaPluginsImageRef = useRef<HTMLDivElement>(null);
  const nakahatsuImageRef = useRef<HTMLDivElement>(null);
  const caseStudiesImageRef = useRef<HTMLDivElement>(null);

  return (
    <div className="mt-24 md:mt-28 md:mb-16">
      {/* Hero Section - Bilingual Layout */}
      <section className="pb-16 md:py-24">
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 md:items-end">
          {/* Headline (English on both locales, read straight from the EN messages).
              Proximity: the two subtitle lines sit closer to each other than to the name,
              so they read as one group under it (tighter leading, no gap between them; more room below the name). */}
          <div className="flex-1">
            <h1 className="text-display mb-4">{enHero.name}</h1>
            <p className="text-body-lg font-helvetica-neue leading-snug">{enHero.description1}</p>
            <p className="text-body-lg font-helvetica-neue leading-snug">{enHero.description2}</p>
          </div>
          {/* The Japanese column (jpHero.description1/2) was removed for the hero-patterns prototype
              at the owner's request (2026-11-28). The copy stays in messages/jp.json. */}
        </div>

        {/* Below the headline, an invisible area where particles spread and settle into a Japanese pattern (prototype) */}
        <div className="mt-10 md:mt-14">
          <HeroPatterns />
        </div>
      </section>

      {/* Work Section */}
      <section className="py-8">
        {/* h2: Heading/L_M_120 - 常に英語 */}
        <h2 className="text-headline mb-16">Work</h2>

        {/* Work カード。全て WorkCard を通す（比率・枠・角丸・タグを1か所で決める）。新しい順 */}
        <WorkCard
          href={workCard.href('client-case-studies')}
          onClick={workCard.onClick('client-case-studies', caseStudiesImageRef, {
            type: 'image',
            src: '/work/client-case-studies/thumbnail.webp',
          })}
          thumbRef={caseStudiesImageRef}
          thumb={
            <WorkCardImage
              src="/work/client-case-studies/thumbnail.webp"
              alt={locale === 'jp' ? '交通のアプリと航空の入力画面（一部を伏せた版）' : 'Transit app screens and an airline form (partly masked)'}
            />
          }
          title={t('projects.clientCaseStudies.title')}
          tags={['Proposal', 'Design System', 'User Research']}
          meta={t('projects.clientCaseStudies.meta')}
          description1={t('projects.clientCaseStudies.description1')}
          description2={t('projects.clientCaseStudies.description2')}
        />

        <WorkCard
          href={workCard.href('nakahatsu')}
          onClick={workCard.onClick('nakahatsu', nakahatsuImageRef, {
            type: 'image',
            src: locale === 'jp' ? '/work/nakahatsu/thumbnail-jp.webp' : '/work/nakahatsu/thumbnail-en.webp',
          })}
          thumbRef={nakahatsuImageRef}
          thumb={
            <WorkCardImage
              src={locale === 'jp' ? '/work/nakahatsu/thumbnail-jp.webp' : '/work/nakahatsu/thumbnail-en.webp'}
              alt="Nakahatsu Shoten Website"
            />
          }
          title={t('projects.nakahatsu.title')}
          tags={['Shopify', 'Design System']}
          meta={t('projects.nakahatsu.meta')}
          description1={t('projects.nakahatsu.description1')}
          description2={t('projects.nakahatsu.description2')}
        />

        <WorkCard
          href={workCard.href('figma-plugins')}
          onClick={workCard.onClick('figma-plugins', figmaPluginsImageRef, {
            type: 'node',
            key: 'figmaPluginsDeck',
          })}
          thumbRef={figmaPluginsImageRef}
          thumb={<PluginCardDeckThumb maxScale={PLUGIN_DECK_HERO_MAX_SCALE} />}
          thumbClassName="bg-surface-raised"
          title={t('projects.figmaPlugins.title')}
          tags={['Figma Plugin', 'AI Vibe Coding']}
          meta={t('projects.figmaPlugins.meta')}
          description1={t('projects.figmaPlugins.description1')}
          description2={t('projects.figmaPlugins.description2')}
        />

        <WorkCard
          href={workCard.href('ukiyoe')}
          onClick={workCard.onClick('ukiyoe', ukiyoeImageRef, {
            type: 'image',
            src: locale === 'jp' ? '/work/ukiyoe/thumbnail-jp.webp' : '/work/ukiyoe/thumbnail-en.webp',
          })}
          thumbRef={ukiyoeImageRef}
          thumb={
            <WorkCardImage
              src={locale === 'jp' ? '/work/ukiyoe/thumbnail-jp.webp' : '/work/ukiyoe/thumbnail-en.webp'}
              alt="Ukiyoe: Layer by Layer"
            />
          }
          title={t('projects.ukiyoe.title')}
          tags={['UI', 'Context Engineering']}
          meta={t('projects.ukiyoe.meta')}
          description1={t('projects.ukiyoe.description1')}
          description2={t('projects.ukiyoe.description2')}
        />

      </section>
    </div>
  );
}
