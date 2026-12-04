import NakahatsuSy from './NakahatsuSy';

/**
 * 中初商店のサイトは 2026-11-18 に一般公開済み。以前は表示のたびに（6時間のキャッシュつきで）nakahatsu.jp を
 * 最大5秒待って公開を判定していたが、公開済みと決まったので固定し、ページを静的に作る（2026-12-04、スマホで
 * トップから開くと止まったように見えた原因の1つ）。判定の仕組みは src/lib/nakahatsuLaunch.ts に残してある。
 */
export const dynamic = 'force-static';

export default function NakahatsuSyPage() {
  return <NakahatsuSy launched />;
}
