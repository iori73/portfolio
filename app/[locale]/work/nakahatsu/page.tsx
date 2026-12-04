import { setRequestLocale } from 'next-intl/server';
import NakahatsuSy from './NakahatsuSy';

/**
 * 中初商店のサイトは 2026-11-18 に一般公開済み。以前は表示のたびに（6時間のキャッシュつきで）nakahatsu.jp を
 * 最大5秒待って公開を判定していたが、公開済みと決まったので固定し、ページを静的に作る（2026-12-04、スマホで
 * トップから開くと止まったように見えた原因の1つ）。判定の仕組みは src/lib/nakahatsuLaunch.ts に残してある。
 *
 * `dynamic = 'force-static'` は使わない: リクエストのヘッダーが空になり、next-intl が言語を決められず、
 * /jp でも英語で作られた（2026-12-04 に発覚）。言語は params から setRequestLocale で渡す。
 */
export default async function NakahatsuSyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NakahatsuSy launched />;
}
