// PROTOTYPE data for the reading forest (/proto/interests/books).
//
// SAMPLE DATA — every title and author below is invented. The real Notion "Books" database is published from
// another workspace, and the Notion connector could read its schema but not its rows (2026-12-14). The fields
// and status values copy that schema (Name, Author, Genre, Status, Total Pages, Completed / Acquired dates),
// so a real snapshot can replace this file without touching the component.

export type BookStatus = 'To Read' | 'Reading' | 'Read' | 'Paused' | 'Archived';

export type Genre = 'design' | 'business' | 'science' | 'fiction' | 'humanities' | 'mind' | 'essay';

export type Book = {
  title: string;
  author: string;
  category: Genre;
  /** further genres, when a book belongs to more than one (Notion's Genre is a multi-select) */
  also: Genre[];
  status: BookStatus;
  pages: number;
  /** Completed date if read, otherwise when it was added (YYYY-MM-DD) */
  date: string;
};

export const BOOKS_ARE_SAMPLE = true;

/** sample books that sit in more than one genre */
const ALSO: Record<string, Genre[]> = {
  '手で考える道具たち': ['humanities'],
  '画面の向こうの人': ['mind'],
  '数字の裏の物語': ['science'],
  '森の地下の会話': ['essay'],
  '計算する植物': ['design'],
  '鳥の名前を知らない': ['essay'],
  '道具と文明': ['design', 'science'],
  '習慣は庭に似ている': ['business'],
  '散歩の効用': ['mind'],
  '二拠点の暮らし帖': ['design'],
};

export const BOOKS: (Book & { sample: true })[] = (
  [
    ['余白の設計図', '架空 澄子', 'design', 'Read', 284, '2026-11-20'],
    ['手で考える道具たち', '仮名 修', 'design', 'Read', 232, '2026-10-02'],
    ['色の小さな文法', '見本 みどり', 'design', 'Reading', 318, '2026-12-01'],
    ['ふさわしい形', '架空 一郎', 'design', 'Read', 412, '2025-08-14'],
    ['画面の向こうの人', '仮名 葉子', 'design', 'To Read', 260, '2026-12-08'],
    ['静かなインターフェース', '見本 透', 'design', 'Read', 196, '2024-05-30'],
    ['文字を並べる仕事', '架空 澄子', 'design', 'Read', 356, '2023-11-12'],
    ['小さなチームの航海術', '仮名 健', 'business', 'Read', 304, '2026-09-18'],
    ['数字の裏の物語', '見本 真理', 'business', 'Read', 268, '2025-12-03'],
    ['決める前に聞くこと', '架空 拓', 'business', 'Paused', 336, '2026-06-22'],
    ['長く続く店の帳簿', '仮名 栄', 'business', 'Read', 220, '2024-02-11'],
    ['戦略という名の地図', '見本 剛', 'business', 'To Read', 480, '2026-11-02'],
    ['仕組みで回す', '架空 拓', 'business', 'Read', 252, '2023-06-25'],
    ['粘菌は迷路を解く', '仮名 菌太', 'science', 'Read', 288, '2026-08-07'],
    ['光の速さで考える', '見本 光', 'science', 'Reading', 544, '2026-11-28'],
    ['森の地下の会話', '架空 根子', 'science', 'Read', 376, '2025-10-19'],
    ['計算する植物', '仮名 葉一', 'science', 'Read', 232, '2024-09-09'],
    ['宇宙のはじまりの手紙', '見本 星', 'science', 'To Read', 640, '2026-10-15'],
    ['確率の散歩道', '架空 数子', 'science', 'Read', 304, '2023-09-01'],
    ['海辺の図書館で', '仮名 汐', 'fiction', 'Read', 448, '2026-07-12'],
    ['八月の手紙', '見本 夏美', 'fiction', 'Read', 212, '2026-05-03'],
    ['遠い町の灯り', '架空 灯', 'fiction', 'Reading', 392, '2026-12-10'],
    ['雪の下の庭', '仮名 冬彦', 'fiction', 'Read', 528, '2025-02-20'],
    ['夜行列車の三人', '見本 旅人', 'fiction', 'To Read', 336, '2026-09-30'],
    ['鳥の名前を知らない', '架空 羽子', 'fiction', 'Read', 176, '2024-07-21'],
    ['長い長い夏', '仮名 夏雄', 'fiction', 'Read', 712, '2023-08-16'],
    ['時間の哲学入門', '見本 哲', 'humanities', 'Read', 296, '2026-03-14'],
    ['手紙で読む百年', '架空 史子', 'humanities', 'Read', 432, '2025-05-27'],
    ['道具と文明', '仮名 工', 'humanities', 'To Read', 560, '2026-08-25'],
    ['言葉が生まれる場所', '見本 詞', 'humanities', 'Read', 248, '2024-11-03'],
    ['古い地図の読み方', '架空 図', 'humanities', 'Archived', 384, '2023-04-18'],
    ['疲れない心の使い方', '仮名 和', 'mind', 'Read', 224, '2026-10-28'],
    ['習慣は庭に似ている', '見本 育', 'mind', 'Read', 272, '2025-07-08'],
    ['ひとりの時間', '架空 静', 'mind', 'Paused', 200, '2025-11-15'],
    ['眠りと記憶', '仮名 夢子', 'mind', 'To Read', 320, '2026-11-25'],
    ['よく聞く練習', '見本 耳', 'mind', 'Read', 188, '2024-03-29'],
    ['台所の窓から', '架空 結', 'essay', 'Read', 164, '2026-06-05'],
    ['散歩の効用', '仮名 歩', 'essay', 'Read', 192, '2025-09-11'],
    ['二拠点の暮らし帖', '見本 里', 'essay', 'To Read', 216, '2026-12-05'],
    ['雨の日の本棚', '架空 雫', 'essay', 'Read', 148, '2024-12-20'],
    ['旅の途中の朝ごはん', '仮名 朝子', 'essay', 'Archived', 176, '2023-02-07'],
    ['ゆっくり書く', '見本 筆', 'essay', 'To Read', 208, '2026-10-21'],
  ] as const
).map(([title, author, category, status, pages, date]) => ({ title, author, category, also: ALSO[title] ?? [], status, pages, date, sample: true as const }));
