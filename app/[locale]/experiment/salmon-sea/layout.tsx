import type { Metadata } from 'next';
import { buildPageMetadata } from '@/src/lib/pageMetadata';
import { SS_PATH, SS_SUBTITLE, SS_TITLE } from '@/src/data/salmonSea';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({
    path: SS_PATH,
    locale,
    title: SS_TITLE,
    description: SS_SUBTITLE,
    image: 'salmon-sea.jpg',
  });
}

export default function SalmonSeaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
