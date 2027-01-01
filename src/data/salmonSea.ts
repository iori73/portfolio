/**
 * 「鮭の海はまだ同じ場所にあるか」 — /experiment/salmon-sea の内容。
 *
 * 作品そのものは public/experiment/salmon-sea/piece/ にある（手で直さない）。
 * 新しい版は `node scripts/import-salmon-piece.mjs <フォルダ>` で入れ替える。
 * - 地図の線は海面水温 15.6℃ の境目。鮭の位置や通り道ではない。鮭が減った原因とも書かない
 * - 数値と出典は、作品の中の「この作品が選んだこと」と同じものだけを使う
 */
import type { Bi } from '@/src/data/bilingualBooks';

export const SS_IMG = '/experiment/salmon-sea';
export const SS_PATH = '/experiment/salmon-sea';
export const SS_TAGS = ['Data Visualization', 'Scrollytelling', 'Canvas', 'Claude Code'] as const;

/** 作品を、ページと同じ言語で開く */
export const salmonPieceUrl = (locale: string): string =>
  `${SS_IMG}/piece/index.html?lang=${locale === 'jp' ? 'ja' : 'en'}`;

export const SS_TITLE: Bi = {
  en: 'Is the Salmon’s Sea Still Where It Was?',
  jp: '鮭の海はまだ同じ場所にあるか',
};

export const SS_SUBTITLE: Bi = {
  en: 'A scroll-driven piece that starts from a slice of salmon and arrives at 45 years of sea temperature in the North Pacific.',
  jp: '1枚の切り身から始まり、北太平洋の45年分の水温へたどり着く、スクロールで読む作品です。',
};

export const SS_HERO_ALT: Bi = {
  en: 'The opening of the piece: a painted slice of salmon beside the title',
  jp: '作品の冒頭。題名の横に、絵で描いた鮭の切り身が1枚ある',
};

export const SS_OVERVIEW: Bi[] = [
  {
    jp: '鮭は日常的に食べているのに、どんな海で生きているのかは知りませんでした。作品はその食卓から始まります。並んだ料理が切り身に戻り、体になり、生簀の影になって消えたあと、シロザケが暮らす北太平洋の地図が現れます。',
    en: 'I eat salmon routinely, yet I did not know what sea they live in. The piece starts at that table. The dishes turn back into slices, the slices into a body, and the body into shadows in a sea pen. Once those fade, a map of the North Pacific appears, where chum salmon live.',
  },
  {
    jp: '地図の線は、9月の海面水温が15.6℃になる境目です。シロザケが見つかる水温の上限とされています。1982年から2026年まで、1年に1本ずつ重ねました。はじめの10年と最近の10年の平均を比べると、境目は約240km北にあります。',
    en: 'Each line on the map is where the September sea surface is 15.6 °C, taken as the warmest water chum are found in. There is one line for each year from 1982 to 2026. Between the average of the first ten years and that of the last ten, the edge moved about 240 km north.',
  },
  {
    jp: 'この線は水温の境目で、鮭の居場所や通り道ではありません。日本に帰る鮭が減った理由もまだ決着していないので、水温が原因だとは言っていません。作品の終わりに、何を選び、何が言えないのかをまとめています。',
    en: 'The line is an edge in temperature. It does not show where salmon are or the routes they take. Why fewer salmon return to Japan is not settled, so the piece does not say temperature is the cause. It ends by listing what it chose and what the line cannot tell you.',
  },
];

export const SS_SCENES: Array<{ img: string; alt: Bi; caption: Bi }> = [
  {
    img: 'dishes',
    alt: { en: 'A table of painted salmon dishes', jp: '絵で描いた鮭料理が並ぶ場面' },
    caption: { en: '25 ways of eating salmon, painted in code', jp: '25種の鮭の食べ方。絵はコードで描いています' },
  },
  {
    img: 'lines',
    alt: { en: 'Map of the North Pacific with one line for each year up to 2026', jp: '北太平洋の地図に、2026年までの線が1年に1本ずつ重なる場面' },
    caption: { en: 'One line for each September, left where it was drawn', jp: '1本が1年の9月。引いた線は動かしません' },
  },
  {
    img: 'unseen',
    alt: { en: 'A cut from river to open sea where only the sea surface is painted blue', jp: '川から沖までの断面で、沖の海面だけが青く塗られた場面' },
    caption: { en: 'Only the surface temperature is in colour. Other causes stay unpainted', jp: '色があるのは水温だけ。ほかの要因は塗らずに残しました' },
  },
];

export const SS_MAKING: Bi = {
  jp: '何を問い、何を見せ、何を見せないかは私が決め、試作を見ては直すことを繰り返しました。コードを書いたのは Claude Code です。切り身や料理の絵も、画像生成ではなくコードで描いています。',
  en: 'I decided what to ask, what to show and what to leave out, and kept reviewing and revising prototypes. Claude Code wrote the code. The slice and the dishes are also drawn by that code, not by an image generator.',
};

export const SS_SOURCES: Array<{ label: Bi; href?: string; note: Bi }> = [
  {
    label: { en: 'NOAA OISST v2.1', jp: 'NOAA OISST v2.1' },
    href: 'https://www.ncei.noaa.gov/products/optimum-interpolation-sst',
    note: { en: 'Sea surface temperature, 1982 to 2026', jp: '海面水温（1982〜2026年）' },
  },
  {
    label: { en: 'Azumaya et al. 2007', jp: 'Azumaya et al. 2007' },
    href: 'https://www.npafc.org/wp-content/uploads/Bulletins/Bulletin-4/179-187Azumaya.pdf',
    note: { en: 'The temperatures chum are found in', jp: 'シロザケが見つかる水温' },
  },
  {
    label: { en: 'International Pacific Salmon Data Legacy v1.5.1', jp: 'International Pacific Salmon Data Legacy v1.5.1' },
    href: 'https://doi.org/10.23849/t1wb-y481',
    note: { en: 'Surveys from 2008 to 2023 (CC BY 4.0)', jp: '2008〜2023年の調査（CC BY 4.0）' },
  },
  {
    label: { en: 'Natural Earth', jp: 'Natural Earth' },
    note: { en: 'Land', jp: '陸地' },
  },
];

/** 制作過程の記事（note / Medium）。公開したら足す。空のあいだは、見出しごと表示しない */
export const SS_ARTICLES: Array<{ label: string; href: string }> = [];
