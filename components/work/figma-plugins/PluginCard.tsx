'use client';

import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { PluginData, formatUsers } from './pluginData';
import { MoveUpRight } from 'lucide-react';
import PluginArticleLinks from './PluginArticleLinks';
import { readableTextColor, tint } from '@/src/lib/contrast';

interface PluginCardProps {
  plugin: PluginData;
}

function PluginIcon({ plugin }: { plugin: PluginData }) {
  if (plugin.iconImage) {
    return (
      <div
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-2 overflow-hidden bg-white"
        style={{ '--tw-ring-color': plugin.accentColor } as React.CSSProperties}
      >
        <Image
          src={plugin.iconImage}
          alt={`${plugin.name} icon`}
          width={40}
          height={40}
          className="object-cover"
        />
      </div>
    );
  }

  const initial = plugin.name.charAt(0);
  return (
    <div
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-2 bg-white text-sm font-semibold"
      style={{
        '--tw-ring-color': plugin.accentColor,
        color: plugin.accentColor,
      } as React.CSSProperties}
    >
      {initial}
    </div>
  );
}

export default function PluginCard({ plugin }: PluginCardProps) {
  const t = useTranslations('figmaPlugins');
  const accent = plugin.accentColor;
  // Tag: the accent's light tint (as before) with the same hue, darkened to read.
  // The bright accents as text failed AA (#1ABCFE 2.06:1, #0ACF83 1.94:1).
  const tagBg = tint(accent, '#FFFFFF', 0x10 / 255);
  const tagText = readableTextColor(accent, tagBg);
  const isComingSoon = plugin.status === 'coming-soon';
  // A plugin in review has no public page yet, so it is not linked.
  const href = isComingSoon ? undefined : plugin.link;
  const Wrapper = href ? 'a' : 'div';
  const wrapperProps = href
    ? { href, target: '_blank' as const, rel: 'noopener noreferrer' }
    : {};

  // The card itself is one link to Community, so the article links sit after
  // it, not inside it (a link may not contain another link).
  return (
    <div>
      <Wrapper {...wrapperProps} className={`group ${href ? 'block cursor-pointer' : 'block'}`}>
      <div className="relative w-full aspect-[16/9] rounded-xl bg-surface-muted overflow-hidden flex items-center justify-center">
        {plugin.thumbnail ? (
          <Image
            src={plugin.thumbnail}
            alt={`${plugin.name} preview`}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{ backgroundColor: `${accent}12` }}
          />
        )}
      </div>

      <div className="pt-4">
        <div className="flex items-start gap-3">
          <PluginIcon plugin={plugin} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-title font-semibold text-ink truncate">{plugin.name}</h3>
              {href && (
                <MoveUpRight className="h-4 w-4 shrink-0 text-ink-tertiary opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-space-grotesk text-caption text-ink-tertiary">
              <span>{plugin.type}</span>
              {isComingSoon && (
                <>
                  <span>·</span>
                  <span className="rounded-full border border-line-section px-2 py-px uppercase tracking-wider">
                    {t('inReview')}
                  </span>
                </>
              )}
              {plugin.users != null && (
                <>
                  <span>·</span>
                  <span>{formatUsers(plugin.users)} users</span>
                </>
              )}
              {plugin.likes != null && (
                <>
                  <span>·</span>
                  <span>♡ {plugin.likes}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <p className="mt-3 text-body-sm text-ink-secondary leading-relaxed">
          {plugin.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {plugin.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md px-2 py-0.5 font-space-grotesk text-caption"
              style={{ backgroundColor: tagBg, color: tagText }}
            >
              {tag}
            </span>
          ))}
        </div>

        {plugin.category === 'client-ds' && (
          <div className="mt-3 flex items-center gap-1.5">
            <div className="h-px flex-1" style={{ backgroundColor: `${accent}30` }} />
            <span className="font-space-grotesk text-caption text-ink-tertiary">
              {t('enterpriseDS')}
            </span>
            <div className="h-px flex-1" style={{ backgroundColor: `${accent}30` }} />
          </div>
        )}
      </div>
      </Wrapper>
      <PluginArticleLinks articles={plugin.articles} />
    </div>
  );
}
