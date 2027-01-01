import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/src/lib/pageMetadata';
import { getDataPiece, piecePath } from '@/src/data/dataPieces';

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const piece = getDataPiece(slug);
  if (!piece) notFound();
  return buildPageMetadata({
    path: piecePath(slug),
    locale,
    title: piece.title,
    description: piece.subtitle,
    image: `${slug}.jpg`,
  });
}

export default function DataPieceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
