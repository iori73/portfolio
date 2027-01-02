// // /Users/i_kawano/Documents/portfolio/app/experiment/page.tsx
// import Image from 'next/image';
// import Link from 'next/link';

// export default function Home() {
//   return (
//     <>
//       {/* Hero Section */}
//       <section className="py-20">
//         {/* h1: Heading/L_M_120 */}
//         <h1 className="text-headline mb-2">Hi, I'm Iori!</h1>
//         {/* Hero テキスト: Body/XXL_140 */}
//         <p className="max-w-full text-subtitle ">
//           A interface designer who loves crafting design to the next level.
//           <br />
//           Especially curious about the integration of data and design.
//         </p>
//       </section>

//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-6">
//         <div className="lg:col-span-6">
//           <p className="text-body-lg  mb-4">
//             The project was inspired by the following hypothetical scenario, provided by the company:
//           </p>

//           <ul className="space-y-2 mb-6 text-body-lg">
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 <span className="text-[#ff6b6b] font-semibold">A</span> needed a new meeting time after the first
//                 consultation.
//               </div>
//             </li>
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 <span className="text-[#ff6b6b] font-semibold">A</span> required{' '}
//                 <span className="text-[#6b88ff] font-semibold">B</span>'s presence.
//               </div>
//             </li>
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 <span className="text-[#ff6b6b] font-semibold">A</span> and{' '}
//                 <span className="text-[#6b88ff] font-semibold">B</span> sought a 1‑hour slot.
//               </div>
//             </li>
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 Before proposing times to <span className="text-[#6b88ff] font-semibold">C</span> and{' '}
//                 <span className="text-[#6b88ff] font-semibold">D</span>,{' '}
//                 <span className="text-[#ff6b6b] font-semibold">A</span> confirmed availability with{' '}
//                 <span className="text-[#6b88ff] font-semibold">B</span>.
//               </div>
//             </li>
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 <span className="text-[#ff6b6b] font-semibold">A</span> then presented the options to{' '}
//                 <span className="text-[#6b88ff] font-semibold">C</span> and{' '}
//                 <span className="text-[#6b88ff] font-semibold">D</span>.
//               </div>
//             </li>
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 <span className="text-[#6b88ff] font-semibold">C</span> coordinated with{' '}
//                 <span className="text-[#6b88ff] font-semibold">D</span> for a common time.
//               </div>
//             </li>
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 <span className="text-[#6b88ff] font-semibold">C</span> confirmed{' '}
//                 <span className="text-[#6b88ff] font-semibold">D</span>'s availability before replying to{' '}
//                 <span className="text-[#ff6b6b] font-semibold">A</span>.
//               </div>
//             </li>
//             <li className="flex gap-2">
//               <span className="text-body-lg">•</span>
//               <div>
//                 Finally, <span className="text-[#6b88ff] font-semibold">C</span> provided a mutually agreed time to{' '}
//                 <span className="text-[#ff6b6b] font-semibold">A</span>.
//               </div>
//             </li>
//           </ul>
//         </div>

//         <div className="lg:col-span-6 relative">
//           <div className="absolute inset-0 bg-gray-100 rounded-[40px] -z-10"></div>
//           <div className="relative pt-0 md:pt-8">
//             <img
//               src="/work/2_day_internship/2_day_internship-image.webp"
//               alt="Project overview diagram"
//               className="w-full max-w-lg mx-auto"
//             />
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// /app/experiment/page.tsx
'use client';
import { MoveUpRight } from 'lucide-react';
import { localePath } from '@/src/data/siteRoutes';
import NextLink from 'next/link';
import { CTAButton } from '@/components/ui/cta-button';
import React, { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { BB_IMG, BB_SEASONS, BB_TAGS } from '@/src/data/bilingualBooks';
import { DATA_PIECES, DV_DESCRIPTION, DV_PATH, DV_TAGS, DV_TITLE_PARTS } from '@/src/data/dataPieces';
import { AP_STEPS, AP_TAGS } from '@/src/data/articlePipeline';
import ArticlePipelineDiagram from '@/components/article-pipeline/ProcessDiagram';
import BooksField from '@/src/components/proto/interests/BooksField';
import { latinLang } from '@/src/lib/locale';

// Reading Log: tags shown under the title, like the other experiments
const RF_TAGS = ['Data Visualization', 'Canvas', 'Notion API'] as const;

const ExperimentPage: React.FC = () => {
  const t = useTranslations('experiment');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const [activeSection, setActiveSection] = useState<string>('overview');

  // 5 most-recent podcast episodes — dynamic (covers are Spotify URLs already
  // embedded in the notes data). Resilient fetch: live API first, static bundled
  // JSON as fallback (the API rate-limits from datacenter IPs).
  type RecentEpisode = { title: string; cover: string; podcast: string };
  const [recentEpisodes, setRecentEpisodes] = useState<RecentEpisode[]>([]);
  const [hasMoreEpisodes, setHasMoreEpisodes] = useState<boolean>(false);
  const [episodesLoading, setEpisodesLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    const pick = (data: any) => {
      const episodes: any[] = data?.episodes ?? (Array.isArray(data) ? data : []);
      // Official show covers (resolved offline via iTunes), keyed by podcast name.
      const coverByShow = new Map<string, string>(
        (data?.podcasts ?? []).filter((p: any) => p?.cover).map((p: any) => [p.name, p.cover]),
      );
      const usable = episodes.filter((e) => e?.podcast && e.podcast !== 'Unknown');
      const byRecent = [...usable].sort((a, b) =>
        String(b?.date ?? '').localeCompare(String(a?.date ?? '')),
      );
      // Dedupe by show: keep the most-recent episode per podcast, so no cover repeats.
      const seen = new Set<string>();
      const uniqueShows: RecentEpisode[] = [];
      for (const e of byRecent) {
        if (seen.has(e.podcast)) continue;
        const cover = coverByShow.get(e.podcast) || e.podcastCover;
        if (!cover) continue;
        seen.add(e.podcast);
        uniqueShows.push({ title: e?.title ?? e?.podcast ?? '', cover, podcast: e.podcast });
      }
      if (!cancelled) {
        setRecentEpisodes(uniqueShows.slice(0, 5));
        setHasMoreEpisodes(uniqueShows.length > 5);
      }
    };
    // Static JSON first — it's a fast bundled file with official covers, and this
    // decorative row doesn't need Notion-live freshness (the live API can take ~8s).
    const load = async () => {
      try {
        const res = await fetch('/data/podcast-notes.json');
        if (!res.ok) throw new Error('static');
        pick(await res.json());
      } catch {
        try {
          const res = await fetch('/api/podcast-notes');
          pick(await res.json());
        } catch {
          /* leave empty */
        }
      } finally {
        if (!cancelled) setEpisodesLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // スクロールに応じた activeSection の更新
  useEffect(() => {
    const sections = ['overview', 'about', 'results', 'conclusion'];
    const handleScroll = () => {
      let currentSection = activeSection;
      for (const id of sections) {
        const element = document.getElementById(id);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 150) {
            currentSection = id;
          }
        }
      }
      if (currentSection !== activeSection) {
        setActiveSection(currentSection);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeSection]);

  return (
    <div className="my-24 md:mt-28 md:mb-16">
      {/* Hero Section */}
      <section className="pt-4 md:pt-16 pb-4 md:pb-16">
        <h1 lang="en" className="text-display mb-2">Experiment</h1>
        <p lang={latinLang(t('description'))} className={`max-w-full text-body-lg`}>{t('description')}</p>
      </section>
      {/* newest first, the same rule as the top page (owner: トップページと同じく新しいものから上に): Trying Out Data Visualization (2027-01, a collection of its own) → Reading Log (2026-12) → Article Pipeline (2026-11-24) → Bilingual Books (11-23) → Podcast Notes (03-19) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
        <div className="lg:col-span-6">
          {/* one large picture while there is one piece; after that an even number of the newest pieces, so the grid has no hole */}
          <div className={`grid gap-4 max-w-md mx-auto ${DATA_PIECES.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {DATA_PIECES.slice(0, DATA_PIECES.length < 4 ? 2 : 4).map((piece) => (
              <img
                key={piece.slug}
                src={`${DV_PATH}/${piece.slug}/thumb.webp`}
                alt={locale === 'jp' ? piece.title.jp : piece.title.en}
                width={800}
                height={800}
                className="w-full h-auto rounded-media"
              />
            ))}
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="flex flex-col items-start gap-10">
            <div className="flex flex-col items-start gap-4 self-stretch w-full">
              <h2 className="text-headline">
                {DV_TITLE_PARTS[locale === 'jp' ? 'jp' : 'en'].map((part) => (
                  <span key={part} className="inline-block whitespace-pre-wrap">{part}</span>
                ))}
              </h2>
              <div className="flex gap-2 items-start flex-wrap">
                {DV_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-body-lg">{locale === 'jp' ? DV_DESCRIPTION.jp : DV_DESCRIPTION.en}</p>
            </div>

            <CTAButton href={localePath(DV_PATH, locale)} className="w-full md:w-auto">
              {tCommon('goToPage')}
            </CTAButton>
          </div>
        </div>
      </div>

      {/* Reading Log (2026-12), made by treating reading as a forest: the reading list as a garden. Square thumbnail = the garden at 1.3x, top-left crop (owner: デザインだけがドミネート→スケールダウン); the button opens the full page */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 pt-12 border-t border-line-subtle">
        <div className="lg:col-span-6">
          <div className="mx-auto w-full max-w-[240px] md:max-w-sm">
            <BooksField thumb zoom={1.3} href={localePath('/experiment/reading-forest', locale)} />
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="flex flex-col items-start gap-10">
            <div className="flex flex-col items-start gap-4 self-stretch w-full">
              <h2 lang={latinLang(t('readingForest'))} className="text-headline">{t('readingForest')}</h2>
              <div className="flex gap-2 items-start flex-wrap">
                {RF_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p lang={latinLang(t('readingForestDescription'))} className={`text-body-lg`}>{t('readingForestDescription')}</p>
            </div>

            <CTAButton href={localePath('/experiment/reading-forest', locale)} className="w-full md:w-auto">
              {tCommon('goToPage')}
            </CTAButton>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 pt-12 border-t border-line-subtle">
        <div className="lg:col-span-6 min-w-0">
          <div className="max-w-md mx-auto rounded-media border border-line-subtle px-4 py-8 md:p-10">
            <ArticlePipelineDiagram steps={AP_STEPS} lang={locale === 'jp' ? 'jp' : 'en'} compact />
          </div>
        </div>
        <div className="lg:col-span-6 min-w-0">
          <div className="flex flex-col items-start gap-10">
            <div className="flex flex-col items-start gap-4 self-stretch w-full">
              <h2 lang={latinLang(t('articlePipeline'))} className="text-headline">{t('articlePipeline')}</h2>
              <div className="flex gap-2 items-start flex-wrap">
                {AP_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p lang={latinLang(t('articlePipelineDescription'))} className={`text-body-lg`}>{t('articlePipelineDescription')}</p>
            </div>

            <CTAButton href={localePath('/experiment/article-pipeline', locale)} className="w-full md:w-auto">
              {tCommon('goToPage')}
            </CTAButton>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 pt-12 border-t border-line-subtle">
        <div className="lg:col-span-6">
          <img
            src={`${BB_IMG}/show-cover.webp`}
            alt="Bilingual Books show cover"
            width={1200}
            height={1200}
            loading="lazy"
            className="w-full max-w-[240px] md:max-w-sm mx-auto rounded-media border border-line-subtle"
          />
        </div>
        <div className="lg:col-span-6">
          <div className="flex flex-col items-start gap-10">
            <div className="flex flex-col items-start gap-4 self-stretch w-full">
              <h2 lang={latinLang(t('bilingualBooks'))} className="text-headline">{t('bilingualBooks')}</h2>
              <div className="flex gap-2 items-start flex-wrap">
                {BB_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p lang={latinLang(t('bilingualBooksDescription'))} className={`text-body-lg`}>{t('bilingualBooksDescription')}</p>
            </div>

            <div className="flex flex-wrap items-end gap-[16px_24px] self-stretch w-full">
              {BB_SEASONS.map((s) => (
                <img
                  key={s.season}
                  className="w-[72px] h-[72px] object-cover rounded-media"
                  alt={s.title.en}
                  title={s.title.en}
                  src={s.cover}
                  loading="lazy"
                />
              ))}
            </div>

            <CTAButton href={localePath('/experiment/bilingual-books', locale)} className="w-full md:w-auto">
              {tCommon('goToPage')}
            </CTAButton>
          </div>
        </div>
      </div>

      {/* Podcast Notes (2026-03): the oldest, so it comes last */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 pt-12 border-t border-line-subtle">
        <div className="lg:col-span-6 relative">
          <div className="absolute inset-0 -z-10"></div>
          <div className="relative pt-0 md:pt-8">
            <img
              src="/experiment/Radial cluster tree.svg"
              alt="Radial cluster tree"
              className="w-full max-w-lg mx-auto"
            />
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="flex flex-col items-start gap-10 relative">
            <div className="flex flex-col items-start gap-4 relative self-stretch w-full flex-[0_0_auto]">
              <div className="inline-flex items-center gap-2 relative flex-[0_0_auto]">
                {/* <img className="relative w-14 h-14" alt="S" src="/experiment/podcast_notes_icon.svg" /> */}
                <h2 lang="en" className="text-headline">Podcast Notes</h2>
              </div>

              <div className="flex gap-2 items-start flex-wrap">
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Al
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Biology/Nature
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Business
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Career
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Design & Art
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Liberal Arts
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Science
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Startup/VC
                </span>
                <span className="text-label px-3 py-1 rounded-lg bg-surface-muted text-ink-tertiary">
                  Technology
                </span>
              </div>
              <p lang={latinLang(t('podcastNotesDescription'))} className={`text-body-lg`}>{t('podcastNotesDescription')}</p>
            </div>

            <div className="flex flex-wrap items-end gap-[16px_24px] relative self-stretch w-full flex-[0_0_auto]">
              {episodesLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={`skeleton-${i}`}
                      className="w-[72px] h-[72px] rounded-media bg-surface-muted animate-pulse"
                    />
                  ))
                : recentEpisodes.map((e, i) => (
                    <img
                      key={`${e.cover}-${i}`}
                      className="w-[72px] h-[72px] object-cover rounded-media"
                      alt={e.title}
                      title={e.title}
                      src={e.cover}
                      loading="lazy"
                    />
                  ))}
              {!episodesLoading && hasMoreEpisodes && (
                <div lang="en" className="relative self-center text-body text-ink-tertiary">and more!</div>
              )}
            </div>

            <CTAButton href={localePath('/experiment/podcast-notes', locale)} className="w-full md:w-auto">
              {tCommon('goToPage')}
            </CTAButton>
          </div>
        </div>
      </div>

      {/* Favorite Visuals: personal collection, intentionally hidden from the live site (code kept for potential reuse) */}
    </div>
  );
};

export default ExperimentPage;
