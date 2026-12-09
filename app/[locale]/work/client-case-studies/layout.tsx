import type { Metadata } from 'next';
import { buildPageMetadata } from '@/src/lib/pageMetadata';

/**
 * 仕事の案件のケーススタディ（交通・航空・エンタメ）。
 * 勤務先と前職の公開の確認は、河野さんが取得済み（2026-12-07）。2026-12-09 に公開。
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({
    path: '/work/client-case-studies',
    locale,
    title: { en: 'Client Work Case Studies', jp: '仕事の案件のケーススタディ' },
    description: {
      en: 'Three client projects (transit, airline, entertainment) told through decisions and reasons, with each decision marked as mine, joint or the team’s.',
      jp: '交通・航空・エンタメの3案件を、判断とその理由で振り返る。判断ごとに、自分・共同・チームのどれが決めたかを分けて書いています。',
    },
  });
}

export default function ClientCaseStudiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
