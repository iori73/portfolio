'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import type { PluginArticle } from './pluginData';

// Brand marks from Simple Icons (CC0), path data copied unchanged:
// https://simpleicons.org/?q=medium  (source: medium.design brand guidelines)
// https://simpleicons.org/?q=note    (source: note's help-center logo page)
// Drawn in currentColor at text size; decorative, so aria-hidden.
const BRAND_PATHS: Record<PluginArticle['platform'], string> = {
  medium: 'M4.21 0A4.201 4.201 0 0 0 0 4.21v15.58A4.201 4.201 0 0 0 4.21 24h15.58A4.201 4.201 0 0 0 24 19.79v-1.093c-.137.013-.278.02-.422.02-2.577 0-4.027-2.146-4.09-4.832a7.592 7.592 0 0 1 .022-.708c.093-1.186.475-2.241 1.105-3.022a3.885 3.885 0 0 1 1.395-1.1c.468-.237 1.127-.367 1.664-.367h.023c.101 0 .202.004.303.01V4.211A4.201 4.201 0 0 0 19.79 0Zm.198 5.583h4.165l3.588 8.435 3.59-8.435h3.864v.146l-.019.004c-.705.16-1.063.397-1.063 1.254h-.003l.003 10.274c.06.676.424.885 1.063 1.03l.02.004v.145h-4.923v-.145l.019-.005c.639-.144.994-.353 1.054-1.03V7.267l-4.745 11.15h-.261L6.15 7.569v9.445c0 .857.358 1.094 1.063 1.253l.02.004v.147H4.405v-.147l.019-.004c.705-.16 1.065-.397 1.065-1.253V6.987c0-.857-.358-1.094-1.064-1.254l-.018-.004zm19.25 3.668c-1.086.023-1.733 1.323-1.813 3.124H24V9.298a1.378 1.378 0 0 0-.342-.047Zm-1.862 3.632c-.1 1.756.86 3.239 2.204 3.634v-3.634z',
  note: 'M0 .279c4.623 0 10.953-.235 15.498-.117 6.099.156 8.39 2.813 8.468 9.374.077 3.71 0 14.335 0 14.335h-6.598c0-9.296.04-10.83 0-13.759-.078-2.578-.814-3.807-2.795-4.041-2.097-.235-7.975-.04-7.975-.04v17.84H0Z',
};

const PLATFORM_NAMES: Record<PluginArticle['platform'], string> = {
  note: 'note',
  medium: 'Medium',
};

// Language names are written in that language, so both locales can read them.
const LANG_NAMES: Record<PluginArticle['lang'], string> = {
  ja: '日本語',
  en: 'English',
};

// Optical size (2026-12-09, candidate C of a side-by-side crop). Both paths
// fill their 24x24 box, so ink height = em x font size. At 1.04em / 0.86em the
// open "n" stood 1.2x taller than Medium's solid square and read clearly
// bigger. Now the square is about the n's height and the n is a little
// shorter (13.7px vs 14.4px at 15px, ratio 0.95), because an open shape
// reads larger than its ink box.
const BRAND_SIZES: Record<PluginArticle['platform'], string> = {
  note: 'h-[0.92em] w-[0.92em]',
  medium: 'h-[0.96em] w-[0.96em]',
};

function BrandIcon({ platform }: { platform: PluginArticle['platform'] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={`${BRAND_SIZES[platform]} shrink-0 fill-current`}
    >
      <path d={BRAND_PATHS[platform]} />
    </svg>
  );
}

/** The article links under a plugin card. Renders nothing when there are none. */
export default function PluginArticleLinks({ articles }: { articles?: PluginArticle[] }) {
  const t = useTranslations('figmaPlugins');
  if (!articles?.length) return null;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4">
      <span className="font-space-grotesk text-caption text-ink-tertiary">{t('articles')}</span>
      {articles.map((article) => (
        <a
          key={article.url}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          hrefLang={article.lang}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-body-sm text-ink-secondary underline decoration-line-section underline-offset-4 transition-colors hover:text-ink hover:decoration-current"
        >
          <BrandIcon platform={article.platform} />
          <span>
            {PLATFORM_NAMES[article.platform]}{' '}
            <span lang={article.lang} className="text-ink-tertiary">
              ({LANG_NAMES[article.lang]})
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}
