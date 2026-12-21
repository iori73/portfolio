'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import WorkCard, { WorkCardImage } from '@/src/components/work/WorkCard';
import { useWorkCardLink } from '@/src/hooks/useWorkCardLink';
import PluginCardDeckThumb, { PLUGIN_DECK_HERO_MAX_SCALE } from '@/components/work/figma-plugins/PluginCardDeckThumb';
// The pattern hero (HeroPatterns) is kept in the repo for switching back; the home page now passes the
// reading garden in as `hero` (owner approved the /proto/interests/hero layout, 2026-12-17).
// The hero headline is English on both locales, so it reads the EN messages directly
// instead of useTranslations (which resolves to the active locale).
import enMessages from '@/messages/en.json';
import { latinLang } from '@/src/lib/locale';

const enHero = enMessages.hero;

export default function HomeContent({ hero }: { hero: React.ReactNode }) {
  const t = useTranslations();
  const locale = useLocale();
  const workCard = useWorkCardLink();
  const router = useRouter();
  // 作品ページを、手が空いたときに先読みしておく。カードを押してからの待ちを短くする（2026-12-04 スマホの FB）
  useEffect(() => {
    const go = () => ['nakahatsu', 'figma-plugins', 'ukiyoe'].forEach((s) => router.prefetch(workCard.href(s)));
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(go); return () => w.cancelIdleCallback?.(id); }
    const id = setTimeout(go, 1500); return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);
  const ukiyoeImageRef = useRef<HTMLDivElement>(null);
  const figmaPluginsImageRef = useRef<HTMLDivElement>(null);
  const nakahatsuImageRef = useRef<HTMLDivElement>(null);

  return (
    <div className="mt-24 md:mt-28 md:mb-16">
      {/* the garden bleeds to the screen edges; clip so a desktop scrollbar never adds a sideways scroll */}
      <style>{'html,body{overflow-x:clip}'}</style>
      {/* Hero Section - Bilingual Layout */}
      <section className="pb-16 md:py-24">
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 md:items-end">
          {/* Headline (English on both locales, read straight from the EN messages).
              Proximity: the two subtitle lines sit closer to each other than to the name,
              so they read as one group under it (tighter leading, no gap between them; more room below the name). */}
          <div className="flex-1">
            <h1 lang={latinLang(enHero.name)} className="text-display mb-4">{enHero.name}</h1>
            <p lang={latinLang(enHero.description1)} className="text-body-lg">{enHero.description1}</p>
            <p lang={latinLang(enHero.description2)} className="text-body-lg">{enHero.description2}</p>
          </div>
          {/* The Japanese column (jpHero.description1/2) was removed for the hero-patterns prototype
              at the owner's request (2026-11-28). The copy stays in messages/jp.json. */}
        </div>

        {/* Below the headline, the reading garden (was <HeroPatterns /> — kept in src/components/home to switch back) */}
        <div className="mt-10 md:mt-14">{hero}</div>
      </section>

      {/* Work Section */}
      <section className="py-8">
        {/* h2: Heading/L_M_120 - 常に英語 */}
        <h2 lang="en" className="text-headline mb-16">Work</h2>

        {/* Work カード。3枚とも WorkCard を通す（比率・枠・角丸・タグを1か所で決める） */}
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
          thumb={<PluginCardDeckThumb maxScale={PLUGIN_DECK_HERO_MAX_SCALE} bleedBelow={640} />}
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
