/**
 * データ可視化の作品 — /experiment/data-visualization（一覧）と、その下の詳細ページの内容。
 *
 * 作品そのものは public/experiment/data-visualization/<slug>/piece/ にある（手で直さない）。
 * 新しい版は `node scripts/import-data-piece.mjs <slug> <フォルダ>` で入れ替える。
 * 作品を足すとき: DATA_PIECES の先頭に足す（新しい順）、siteRoutes.ts に経路を足す、import-data-piece.mjs に題名を足す。
 * 数値と出典は、作品の中の「この作品が選んだこと」と同じものだけを使う。
 * - 鮭の海: 線は海面水温 15.6℃ の境目。鮭の位置や通り道ではない。鮭が減った原因とも書かない
 * - 471円の遡上: 値段はぶりの切り身 100g の全国平均、内訳はぶり類の平均（時期が違う）。買った切り身そのものの内訳でも、鮭の値段でもない
 */
import type { Bi } from '@/src/data/bilingualBooks';

export const DV_PATH = '/experiment/data-visualization';

/** 見出しで改行してよい切れ目（「やってみ／た」で切れないように） */
export const DV_TITLE_PARTS = {
  en: ['Trying Out ', 'Data Visualization'],
  jp: ['データ可視化を', 'やってみた'],
} as const;

export const DV_TITLE: Bi = { en: DV_TITLE_PARTS.en.join(''), jp: DV_TITLE_PARTS.jp.join('') };

export const DV_DESCRIPTION: Bi = {
  en: 'Pieces that take a question from everyday life and follow it through data and pictures. You read them by scrolling.',
  jp: '身近な疑問を、データと絵でたどる作品です。スクロールして読みます。',
};

export const DV_TAGS = ['Data Visualization', 'Scrollytelling'] as const;

export type DataPiece = {
  slug: string;
  /** YYYY-MM */
  date: string;
  title: Bi;
  /** 日本語の題名を改行してよい切れ目。つなげると title.jp になること（1行に収まる題名なら要らない） */
  titlePartsJp?: readonly string[];
  subtitle: Bi;
  heroAlt: Bi;
  overview: Bi[];
  /** <img>-<en|jp>.webp, 1800x1125 */
  scenes: Array<{ img: string; alt: Bi; caption: Bi }>;
  making: Bi;
  sources: Array<{ label: Bi; href?: string; note: Bi }>;
  /** 制作過程の記事（note / Medium）。公開したら足す。空のあいだは、見出しごと表示しない */
  articles: Array<{ label: string; href: string }>;
};

/** 新しいものから上に */
export const DATA_PIECES: DataPiece[] = [
  {
    slug: '471-yen-run',
    date: '2027-01',
    title: { en: 'The 471-Yen Run', jp: '471円の遡上' },
    subtitle: {
      en: 'Where the money paid for fish goes. 471 yen for yellowtail becomes 47 salmon and swims from the shop up to the sea.',
      jp: '魚に払ったお金のゆくえです。ぶりに払った471円が47匹の鮭になり、店から海へさかのぼります。',
    },
    heroAlt: {
      en: 'The opening of the piece, with the title beside a fish counter on ice',
      jp: '作品の冒頭。題名の横に、氷を敷いた魚売り場がある',
    },
    overview: [
      {
        jp: '魚は海から店へ来ます。代金は逆に、店から海へさかのぼります。作品では、ぶりの切り身100gの値段471円を10円玉47枚と1円玉1枚に替え、10円玉1枚を鮭1匹として、そのお金が誰に届くのかをたどります。',
        en: 'Fish come from the sea to the shop. The payment goes the other way, from the shop up to the sea. The piece takes 471 yen, the price of 100 g of yellowtail fillet, and changes it into 47 ten-yen coins and a single yen. Each ten-yen coin becomes one salmon, and you follow who the money reaches.',
      },
      {
        jp: '14匹は店に残り、仲卸に5匹、町の市場に2匹、産地の出荷業者に4匹、港の市場に1匹が残ります。海にいる漁業者と養殖業者に着くのは21匹です。',
        en: '14 stay at the shop, 5 with the broker, 2 at the city market, 4 with the packer at the port and 1 at the port market. 21 reach the fishers and farmers at sea.',
      },
      {
        jp: '471円は2026年12月の全国平均です。内訳には2024年度のぶり類の平均を使ったので、買った切り身そのものの内訳ではありません。21匹も利益ではなく、船や燃料や餌の費用を引く前の受取額です。受け取る額が多いか少ないかは、この数字だけでは言えません。',
        en: 'The 471 yen is the average across Japan in December 2026. The breakdown uses the average for yellowtail in fiscal 2024, so it is not the breakdown of the very fillet you bought. The 21 are not profit either. They are what producers receive before paying for boats, fuel and feed. These figures alone cannot say whether a share is too large or too small.',
      },
    ],
    scenes: [
      {
        img: 'shop',
        alt: { en: 'Salmon swimming upstream past the shop', jp: '鮭の群れが店の横を通ってさかのぼる場面' },
        caption: { en: 'One salmon is one ten-yen coin', jp: '鮭1匹が10円玉1枚です' },
      },
      {
        img: 'packer',
        alt: { en: 'Salmon passing the packer at the port', jp: '鮭の群れが産地の出荷業者を通る場面' },
        caption: { en: 'The river is as wide as the number still swimming', jp: '川の幅は、まだ泳いでいる鮭の数に合わせました' },
      },
      {
        img: 'all',
        alt: { en: 'All 47 salmon lined up by where they stayed', jp: '47匹の鮭を、残った場所ごとに並べた場面' },
        caption: { en: 'Where all 47 went', jp: '47匹の行き先' },
      },
    ],
    making: {
      jp: '何を問い、何を見せ、何を見せないかは私が決め、試作を見ては直すことを繰り返しました。コードを書いたのは Claude Code です。魚も人も道具も、画像生成ではなくコードで描いています。',
      en: 'I decided what to ask, what to show and what to leave out, and kept reviewing and revising prototypes. Claude Code wrote the code. The fish, people and tools are also drawn by that code, not by an image generator.',
    },
    sources: [
      {
        label: { en: 'Food price trend survey, fish and seafood, December 2026', jp: '食品価格動向調査（魚介類）2026年12月' },
        href: 'https://www.maff.go.jp/j/zyukyu/anpo/kouri/k_gyuniku/fish/index.html',
        note: {
          en: 'Ministry of Agriculture, Forestry and Fisheries of Japan (in Japanese). The price of yellowtail, averaged over 470 shops',
          jp: '農林水産省。ぶりの値段、全国470店の平均',
        },
      },
      {
        label: {
          en: 'Food price formation survey, fishery products, fiscal 2024',
          jp: '令和6年度 食品流通段階別価格形成調査（水産物調査）',
        },
        href: 'https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&lid=000001490071',
        note: {
          en: 'The same ministry (in Japanese). How the price is split, from figure 2 of the final report of 18 September 2026',
          jp: '農林水産省。代金の内訳、2026年9月18日公表の確報 図2',
        },
      },
    ],
    articles: [],
  },
  {
    slug: 'salmon-sea',
    date: '2027-01',
    title: {
      en: 'Is the Salmon’s Sea Still Where It Was?',
      jp: '鮭の海はまだ同じ場所にあるか',
    },
    titlePartsJp: ['鮭の海は', 'まだ同じ場所に', 'あるか'],
    subtitle: {
      en: 'A scroll-driven piece that starts from a slice of salmon and arrives at 45 years of sea temperature in the North Pacific.',
      jp: '1枚の切り身から始まり、北太平洋の45年分の水温へたどり着く、スクロールで読む作品です。',
    },
    heroAlt: {
      en: 'The opening of the piece: a painted slice of salmon beside the title',
      jp: '作品の冒頭。題名の横に、絵で描いた鮭の切り身が1枚ある',
    },
    overview: [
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
    ],
    scenes: [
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
    ],
    making: {
      jp: '何を問い、何を見せ、何を見せないかは私が決め、試作を見ては直すことを繰り返しました。コードを書いたのは Claude Code です。切り身や料理の絵も、画像生成ではなくコードで描いています。',
      en: 'I decided what to ask, what to show and what to leave out, and kept reviewing and revising prototypes. Claude Code wrote the code. The slice and the dishes are also drawn by that code, not by an image generator.',
    },
    sources: [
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
    ],
    articles: [],
  },
];

export const getDataPiece = (slug: string): DataPiece | undefined => DATA_PIECES.find((p) => p.slug === slug);

export const piecePath = (slug: string): string => `${DV_PATH}/${slug}`;

/** 作品を、ページと同じ言語で開く。素の HTML なので next/link ではなく <a> で開く */
export const pieceUrl = (slug: string, locale: string): string =>
  `${DV_PATH}/${slug}/piece/index.html?lang=${locale === 'jp' ? 'ja' : 'en'}`;

export const pieceImage = (slug: string, name: string, locale: string): string =>
  `${DV_PATH}/${slug}/${name}-${locale === 'jp' ? 'jp' : 'en'}.webp`;

/** 見出しに出す題名の切れ目。Safari は日本語を語の途中で折るので、切れ目を決めておく */
export const titleParts = (piece: DataPiece, lang: 'en' | 'jp'): readonly string[] =>
  (lang === 'jp' && piece.titlePartsJp) || [piece.title[lang]];
