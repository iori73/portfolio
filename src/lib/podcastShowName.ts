import table from '@/src/data/podcast-show-aliases.json';

const ALIASES: Record<string, string> = table.aliases;
const EPISODE_SHOW: Record<string, string> = table.episodeShow;

/** HTML の文字参照（Notion への取り込み時に混ざった `&#x27;` など）を元の文字に戻す */
export function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/**
 * 番組名をそろえる。同じ番組が表記ゆれで2つに分かれて並んでいた（2026-12-04 スマホの FB: Today I Learned が2つ）。
 * 文字参照を戻し、前後の空白を取り、別名なら正式名にする。
 */
export function canonicalShowName(raw: string | null | undefined, pageId?: string): string {
  // An episode saved under the wrong show in Notion is corrected by its page ID.
  const fixed = pageId ? EPISODE_SHOW[pageId.replace(/-/g, '')] : undefined;
  if (fixed) return fixed;
  const name = decodeEntities((raw ?? '').trim());
  if (!name) return 'Unknown';
  return ALIASES[name] ?? name;
}
