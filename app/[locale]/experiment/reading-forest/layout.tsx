import type { Metadata } from 'next';
import { buildPageMetadata } from '@/src/lib/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({
    path: '/experiment/reading-forest',
    locale,
    title: { en: 'Reading is a forest', jp: '読書は森' },
    description: {
      en: 'My reading list as a garden: one tree per book, planted in a bed for each genre. Size shows how long a book has been on the list; the painting shows whether I have read it.',
      jp: '読書リストを庭として：1冊1本の木を、ジャンルごとの区画に植えました。大きさはリストに入れてからの長さ、塗り方は読了・読書中・読みたいの状態。',
    },
  });
}

export default function ReadingForestLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
