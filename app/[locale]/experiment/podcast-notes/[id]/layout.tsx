import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { localePath, localeUrl } from '@/src/data/siteRoutes';
import movedIds from '@/src/data/podcast-moved-ids.json';

/**
 * 個別のエピソードノートは Notion のライブ内容から描画される派生コンテンツで、
 * sitemap にも載せていない。親（/experiment/podcast-notes）の canonical を
 * そのまま継ぐと、全エピソードが同じ URL を正規と主張してしまうので、
 * ここで自分のパスを canonical に出したうえで noindex にする。
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  return {
    robots: { index: false, follow: true },
    alternates: { canonical: localeUrl(`/experiment/podcast-notes/${id}`, locale) },
  };
}

// The podcast DB moved to another Notion workspace on 2026-12-25, which gave every page a new ID.
// Links shared before then still carry the old ID.
export default async function PodcastNoteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const movedTo = (movedIds as Record<string, string>)[id.replace(/-/g, '').toLowerCase()];
  if (movedTo) permanentRedirect(localePath(`/experiment/podcast-notes/${movedTo}`, locale));
  return children;
}
