// Data for the Reading Log experiment (/experiment/reading-forest) and its thumbnail on /experiment.
//
// REAL DATA: a snapshot of the owner's Notion "Books" database, read from its public Notion Site on 2026-12-15
// (the Notion connector can read that workspace's schema but not its rows). Only these fields are kept:
// Name, Author, Genre (a relation, so a book can have several), Status, Total Pages, Completed, Acquired (else the
// page's created date). Books entered more than once (same title, or listed in SAME_BOOK) are merged into one; HIDDEN rows are not shown. Recommenders, tags, notes, ratings and links are left out on purpose.
// Regenerate with the same fields when the list changes; the component reads nothing else.

export type BookStatus = 'To Read' | 'Reading' | 'Read' | 'Paused' | 'Archived';

export type Genre =
  | 'design' | 'science' | 'business' | 'selfdev' | 'technology' | 'psychology' | 'nature' | 'productivity'
  | 'finance' | 'language' | 'history' | 'culture' | 'society' | 'philosophy' | 'relationships' | 'fiction' | 'none';

export type Book = {
  title: string;
  author: string;
  /** first genre; 'none' when the book has no genre yet */
  category: Genre;
  /** further genres */
  also: Genre[];
  status: BookStatus;
  /** Total Pages — filled in for only a few books */
  pages: number | null;
  /** how far through a book being read, 0–1 (Notion "Progress", or pages read ÷ Total Pages); null when not recorded */
  progress: number | null;
  /** Completed date if read, otherwise the date it was added (YYYY-MM-DD) */
  date: string;
  /** when it was added to the list (Acquired, else created) */
  added: string;
  /** every title the book was entered under, before tidying and merging; the English line may be keyed by any of them */
  aliases?: string[];
};

export const BOOKS_ARE_SAMPLE = false;
export const BOOKS_SNAPSHOT = '2026-12-15';

const ROWS: BookRow[] = [
  ["UXデザインの法則 ―最高のプロダクトとサービスを支える心理学","Jon Yablonski",["design"],"Read",null,"2024-02-01","2024-05-09"],
  ["データ と デザイン　人とデータのつなぎかた","櫻井稔",["design","technology"],"Read",null,null,"2024-02-18"],
  ["はじめてのUIデザイン 改訂版","",["design"],"Read",null,null,"2024-03-02"],
  ["100 Things Every Designer Needs to Know About People First Edition","Susan Weinschenk",["design"],"To Read",null,null,"2024-03-02"],
  ["Introduction to Design Thinking for UX Beginners: 5 Steps to Creating a Digital Experience That Engages Users with UX Design, UI Design, and User Research. Start Building Your UX Career ペーパーバック – 2023/3/16","",["design"],"To Read",null,null,"2024-03-02"],
  ["Lean UX","Jeff Gothelf, Josh Seiden",["design"],"To Read",null,null,"2024-03-02"],
  ["The Elements of User Experience ~5段階モデルで考えるUXデザイン 単行本（ソフトカバー） – 2022/5/25","Jesse James Garrett",["design"],"To Read",null,null,"2024-03-02"],
  ["はじめてのグラフィックレコーディング 考えを図にする、会議を絵にする。","",["design"],"To Read",null,null,"2024-03-02"],
  ["デザイン仕事に必ず役立つ 図解力アップドリル 単行本 – 2010/9/2","",["design"],"To Read",null,null,"2024-03-02"],
  ["UI/UXデザインの原則","平石大祐",["design"],"Read",null,null,"2024-03-02"],
  ["AI 2041: Ten Visions for Our Future (English Edition)","Kai-Fu Lee, Chen Qiufan",["technology"],"Archived",null,null,"2024-03-02"],
  ["苦しかったときの話をしようか","森岡毅",["selfdev"],"Read",null,null,"2024-03-02"],
  ["ジャーニーシフト　デジタル社会を生き抜く前提条件 2022","",["technology","business"],"To Read",null,null,"2024-03-02"],
  ["サイロ・エフェクト　高度専門化社会の罠 (文春文庫)","",["business"],"To Read",null,null,"2024-03-02"],
  ["オブジェクト指向UIデザイン──使いやすいソフトウェアの原理 WEB+DB PRESS plus","ソシオメディア株式会社",["design"],"Read",null,null,"2024-03-02"],
  ["Creative Selection: Inside Apple's Design Process During the Golden Age of Steve Jobs (English Edition)","Ken Kocienda",["design"],"To Read",null,null,"2024-03-02"],
  ["Build","Tony Fadell",["selfdev","design"],"Archived",null,null,"2024-03-02"],
  ["The Design of Everyday Things","Don Norman",["design"],"To Read",null,null,"2024-03-02"],
  ["デザイン思考が世界を変える","Tim Brown",["design","business"],"To Read",null,null,"2024-03-02"],
  ["なるほどデザイン","筒井 美希",["design"],"Archived",null,null,"2024-03-02"],
  ["いちばんやさしい SQL 入門教室 単行本 – 2019/5/23","",["technology"],"Read",null,null,"2024-03-03"],
  ["After Steve","Tripp Mickle",["business"],"To Read",null,null,"2024-03-04"],
  ["Visual Literacy: A Conceptual Approach to Graphic Problem Solving","Donis A. Dondis",["design"],"To Read",null,null,"2024-03-17"],
  ["くらしのアナキズム","松村圭一郎",["society"],"To Read",null,null,"2024-03-26"],
  ["のんさん：機械カニバリズム","",["technology","psychology"],"To Read",null,null,"2024-03-26"],
  ["デザイン、学びのしくみ","遠藤大輔",["design"],"Archived",null,null,"2024-03-28"],
  ["デザイン、学びのしくみ ニューヨークの美大講師が考える創造力の伸ばし方 (Jap...","遠藤 大輔",["design"],"To Read",null,null,"2024-04-21"],
  ["About Face: The Essentials of Interaction Design ペーパーバック – 2014/9/2","Alan Cooper",["design"],"To Read",null,null,"2024-04-24"],
  ["今日からはじめる情報設計","安藤幸夫",["design"],"To Read",null,null,"2024-04-26"],
  ["行動を変えるデザイン ―心理学と行動経済学をプロダクトデザインに活用する","Stephen Wendel (著), 武山 政直 (監修)",["design","business","psychology"],"Archived",null,null,"2024-05-09"],
  ["イシューからはじめよ","安宅和人",["business","productivity"],"Read",null,null,"2024-05-09"],
  ["UIザインの教科書 [ 新版 ] マルチデバイス時代のインターフェース設計","原田 秀司",["design"],"Read",null,null,"2024-05-09"],
  ["web技術の基本","",["technology"],"Read",null,null,"2024-05-09"],
  ["ビジネスモデル・ジェネレーション: ビジネスモデル設計書 ビジョナリー、イノベーターと挑戦者のためのハンドブック 単行本 – 2012/2/1","Alexander Osterwalder, Yves Pigneur",["business"],"To Read",null,null,"2024-05-24"],
  ["コンセプトの教科書 あたらしい価値のつくりかた 単行本（ソフトカバー） – 2023/5/31","",["business"],"To Read",null,null,"2024-05-24"],
  ["問いかけの作法 チームの魅力と才能を引き出す技術","安斎勇樹",["design","psychology"],"To Read",null,null,"2024-05-27"],
  ["データ入門　佐々木亮","佐々木亮",["technology"],"To Read",null,null,"2024-05-29"],
  ["システムを作らせる技術","白川克, 演本佳史",["technology"],"Archived",null,null,"2024-05-30"],
  ["融けるデザイン ハード×ソフト×ネット時代の新たな設計論","渡邊 恵太",["design"],"To Read",null,null,"2024-06-05"],
  ["Design Systems ―デジタルプロダクトのためのデザインシステム実践ガイド","",["design"],"To Read",null,null,"2024-06-07"],
  ["お金のむこうに人がいる――元ゴールドマン・サックス金利トレーダーが書いた","田内学",["finance"],"To Read",null,null,"2024-07-03"],
  ["単純な脳、複雑な「私」 (ブルーバックス)","池谷裕二",["science"],"Read",null,null,"2024-07-21"],
  ["意識の脳科学 「デジタル不老不死」の扉を開く(講談社現代新書) (Japanese Editi...","渡辺正峰",["science"],"To Read",null,null,"2024-09-03"],
  ["未来を築くデザインの思想-ポスト人間中心デザインへ向けて読むべき24のテキスト","ヘレン・アームスト...",["design"],"To Read",null,null,"2024-09-04"],
  ["未来を築くデザインの思想―ポスト人間中心デザインへ向けて読むべき24のテキス...","ヘレン・アームスト...",["design"],"To Read",null,null,"2024-09-04"],
  ["コンヴィヴィアル・テクノロジー 人間とテクノロジーが共に生きる社会へ","緒方壽人",["design"],"To Read",null,null,"2024-09-05"],
  ["ちいさくはじめるデザインシステム","大塚亜周, 稲葉志奈",["design"],"Read",null,null,"2024-09-27"],
  ["夢を叶えるために脳はある　「私という現象」、高校生と脳を語り尽くす","池谷裕二",["science"],"Paused",716,null,"2024-10-23"],
  ["UI GRAPHICS","",["design"],"Read",null,"2024-10-30","2024-04-08"],
  ["データ視覚化のデザイン","永田ゆかり",["design"],"Paused",206,null,"2024-12-06"],
  ["データ視覚化の人類史――グラフの発明から時間と空間の可視化まで","マイケル フレンドリ...",["design"],"To Read",491,null,"2024-12-06"],
  ["面白くて眠れなくなる植物学","稲垣 栄洋",["nature"],"Paused",null,null,"2024-12-06"],
  ["ノンデザイナーズ・デザインブック [第4版]","Robin Williams",["design"],"Paused",null,null,"2024-12-06"],
  ["文庫 生き物の死にざま (草思社文庫 い 5-2)","稲垣 栄洋",["nature"],"Read",256,"2024-12-14","2024-12-06"],
  ["Eloquent Javascript","Marijn Haverbeke",["technology"],"Archived",null,null,"2025-01-19"],
  ["ABOUT FACE インタラクションデザインの本質","Alan Cooper,Robert ...",["design"],"Paused",620,null,"2025-04-24"],
  ["The Elements of User Experience[固定版]: 5段階モデルで考えるUXデザイン (Japa...","Jesse James Garrett,...",["design"],"To Read",null,null,"2025-06-12"],
  ["生物から見た世界(岩波文庫)","ユクスキュル,クリサ...",["nature"],"To Read",null,null,"2025-07-09"],
  ["植物学「超」入門 キーワードから学ぶ不思議なパワーと魅力 (サイエンス・アイ新書)","",["science"],"To Read",null,null,"2025-08-14"],
  ["植物はそこまで知っている 感覚に満ちた世界に生きる植物たち (河出文庫) (Japan...","ダニエル・チャモヴ...",["nature"],"To Read",null,null,"2025-08-15"],
  ["外資系コンサルの知的生産術～プロだけが知る「99の心得」～","山口周",["productivity"],"To Read",null,null,"2025-08-25"],
  ["Exercised","Daniel Lieberman",["science"],"To Read",null,null,"2025-09-08"],
  ["TOEIC(R) L&Rテスト精選模試 リーディング3","",["language"],"To Read",null,null,"2025-09-08"],
  ["センスメイキング――本当に重要なものを見極める力","Christian Madsbjerg",["business"],"To Read",null,null,"2025-10-18"],
  ["問い続ける力 (ちくま新書)","石川善樹",["selfdev"],"To Read",null,null,"2025-10-20"],
  ["Hajimete no UI design kaiteiban","Ikeda Takuji,Uno Yu,...",["design"],"To Read",null,null,"2025-10-30"],
  ["プロダクトマネジメントのすべて 事業戦略・IT開発・UXデザイン・マーケティング...","及川 卓也,小城久美...",["business"],"To Read",null,null,"2025-10-30"],
  ["会計クイズを解くだけで財務3表がわかる 世界一楽しい決算書の読み方 (Japane...","大手町のランダムウ...",["finance"],"To Read",null,null,"2025-10-30"],
  ["Hontoni zero karano bokisankyuu FukushimaMasayuki no boki nyuumon (Japa...","ふくしままさゆき",["finance"],"To Read",null,null,"2025-10-30"],
  ["UIデザインの教科書 [新版] マルチデバイス時代のインターフェース設計 (Japane...","原田 秀司",["design"],"To Read",null,null,"2025-10-30"],
  ["Al 2041: Ten Visions for Our Future","Lee,Kai-Fu,Qiufan,...",["technology"],"To Read",null,null,"2025-10-30"],
  ["オブジェクト指向UIデザイン・ 使いやすいソフトウェアの原理 WEB+DB PRESS ...","ソシオメディア株式...",["design"],"To Read",null,null,"2025-10-30"],
  ["AI分析でわかったトップ5%社員の習慣トップ5%シリーズ","越川慎司",["business"],"To Read",null,null,"2025-10-30"],
  ["はじめてのUXリサーチユーザーとともに価値あるサービスを作り続けるために (Ja...","松薗美帆,草野孔希",["design"],"To Read",null,null,"2025-10-30"],
  ["なぜか好かれる人がやっている100の習慣","藤本 梨恵子",["relationships"],"To Read",null,null,"2025-10-30"],
  ["Build: An Unorthodox Guide to Making Things Worth Working","Fadell,Tony",["selfdev","design"],"To Read",null,null,"2025-10-30"],
  ["イシューからはじめよ――知的生産の「シンプルな本質」","安宅和人",["productivity"],"To Read",null,null,"2025-10-30"],
  ["人間中心設計入門 HCDライブラリー0巻","山崎 和彦,松原 幸行,...",["design"],"To Read",null,null,"2025-10-30"],
  ["システムを作らせる技術 エンジニアではないあなたへ (日本経済新聞出版) (Japan...","白川克,演本佳史",["technology"],"To Read",null,null,"2025-10-30"],
  ["First database design: E-R Diagram Creation","Tatsuya Matsuda",["technology"],"To Read",null,null,"2025-10-30"],
  ["メタ思考トレーニング 発想力が飛躍的にアップする34問 PHPビジネス新書 (Japan...","細谷功",["productivity"],"To Read",null,null,"2025-10-30"],
  ["未来に先回りする思考法","佐藤航陽",["business"],"To Read",null,null,"2025-10-30"],
  ["コンサルを超える問題解決と価値創造の全技法","名和高司",["business"],"To Read",null,null,"2025-10-30"],
  ["仕事が速い人は、「これ」しかやらない ラクして速く成果を出す 「7つの原則」 (Ja...","石川 和男",["productivity"],"To Read",null,null,"2025-10-30"],
  ["夢を叶えるために脳はある 「私という現象」、高校生と脳を語り尽くす (Japanese ...","池谷裕二",["science"],"To Read",null,null,"2025-10-30"],
  ["ChoZyouhouSyakaiNi Okeru SabaibaruZyutu lihito Senryaku","Toshio Okada FREEex",["selfdev"],"To Read",null,null,"2025-10-30"],
  ["コンサル一年目が学ぶこと新人・就活生からベテラン社員まで一生役立つ究極のべ...","大石哲之",["business"],"To Read",null,null,"2025-10-30"],
  ["イノベーション・スキルセット~世界が求めるBTC型人材とその手引き (Japanese ...","田川欣哉",["business"],"To Read",null,null,"2025-10-30"],
  ["図解 コンサル一年目が学ぶこと","大石哲之",["business"],"To Read",null,null,"2025-10-30"],
  ["データ視覚化の人類史――グラフの発明から時間と空間の可視化まで (Japanese E...","マイケル フレンドリ...",["design"],"To Read",null,null,"2025-10-30"],
  ["New Book","",["design"],"To Read",null,null,"2025-10-30"],
  ["「風の谷」という希望――残すに値する未来をつくる","",["society"],"To Read",null,null,"2025-11-14"],
  ["Lonely Planet Lost Japan","Alex Kerr",["culture"],"To Read",null,null,"2025-11-16"],
  ["建築と造園をつなぐ ランドスケープデザイン入門","",["design"],"To Read",null,null,"2025-12-21"],
  ["Design That Scales","",["design"],"Read",null,null,"2025-12-25"],
  ["森と木と建築の日本史 (岩波新書)","",["history"],"Reading",253,null,"2026-01-20"],
  ["日本人だけが知らない世界基準の「質問力」","大野和基",["selfdev"],"To Read",162,null,"2026-02-23"],
  ["日本の装飾と文様","",["culture"],"To Read",null,null,"2026-03-03"],
  ["モードレスデザイン 意味空間の創造","渡邊恵太",["design"],"To Read",null,null,"2026-03-08"],
  ["デザインのデザイン","原研哉",["design"],"To Read",null,null,"2026-03-11"],
  ["みんなで考えるAIとバイオテクノロジーの未来社会","",["technology"],"To Read",null,null,"2026-03-23"],
  ["問題解決ラボ","佐藤 オオキ",["business"],"To Read",277,null,"2026-03-25"],
  ["はじめての生態学","",["nature"],"To Read",null,null,"2026-04-13"],
  ["知性の核心は知覚にある","安宅和人",["psychology"],"Read",null,null,"2026-04-15"],
  ["おもしろい地域には、おもしろいデザイナーがいる:地域×デザイン","",["design"],"To Read",null,null,"2026-04-19"],
  ["データビジュアライゼーションの教科書","",["design"],"To Read",null,null,"2026-05-19"],
  ["波紋と螺旋とフィボナッチ (角川ソフィア文庫)","",["science"],"To Read",null,null,"2026-06-14"],
  ["海藻の歴史 (「食」の図書館)","",["science"],"To Read",null,null,"2026-06-19"],
  ["魚ビジネス 食べるのが好きな人から専門家まで楽しく読める魚の教養","ながさき 一生",["business"],"To Read",null,null,"2026-06-19"],
  ["僕は君たちに武器を配りたい","瀬本哲史",["business"],"Read",null,null,"2026-07-19"],
  ["武器としての交渉思考","瀬本哲史",["business"],"Read",null,null,"2026-07-20"],
  ["ピークではなく、谷を歩く。Walking the Valley — A Life Built with Failure","",["selfdev"],"To Read",null,null,"2026-07-26"],
  ["武器としての決断思考 (星海社 e-SHINSHO)","瀧本哲史",["selfdev"],"Reading",199,null,"2026-08-09"],
  ["自分の中に孤独を抱け","岡本太郎",["selfdev"],"To Read",157,null,"2026-08-18"],
  ["データビジュアライゼーションのためのデザイン原則","",["design"],"Read",null,null,"2026-08-21"],
  ["Laws of UX","Jon Yablonski",["design"],"To Read",null,null,"2026-08-31"],
  ["聞き流すだけで英語をマスター：ピーターラビット","小分割/和英順方式普及会",["language"],"To Read",null,null,"2026-08-31"],
  ["ネイティブがよく使う! 英会話 瞬間返しフレーズ100","カリン・シールズ",["language"],"To Read",null,null,"2026-08-31"],
  ["［図解］池上彰の 政治と選挙のニュースが面白いほどわかる本","池上彰",["history"],"To Read",null,null,"2026-08-31"],
  ["起きてから寝るまで英語表現1000","荒井貴和, 武藤克彦, 吉田研作",["language"],"To Read",null,null,"2026-08-31"],
  ["AI時代の人生戦略 「STEAM」が最強の武器である","成毛眜",["business"],"To Read",null,null,"2026-08-31"],
  ["知略を養う 戦争と外交の世界史","出口治明",["history"],"To Read",null,null,"2026-08-31"],
  ["起きてから寝るまでネコ英語表現","吉田研作",["language"],"To Read",null,null,"2026-08-31"],
  ["中国、朝鮮、ベトナム、日本――極東アジアの地政学","川島博之",["history"],"To Read",null,null,"2026-08-31"],
  ["【限定特典付】Web3とDAO 誰もが主役になれる「新しい経済」","亀井聰彦, 鈴木雄大, 赤澤直樹",["finance"],"To Read",null,null,"2026-08-31"],
  ["ENGLISH JOURNAL（イングリッシュジャーナル） 2021年11月号（アルク）","アルク",["language"],"To Read",null,null,"2026-08-31"],
  ["VOAニュースフラッシ2021年度版","アルク",["language"],"To Read",null,null,"2026-08-31"],
  ["人工知能は人間を超えるか ディープラーニングの先にあるもの","松尾豊",["technology"],"To Read",null,null,"2026-08-31"],
  ["海外ドラマはたった350の単語でできている","Cozy",["language"],"To Read",null,null,"2026-08-31"],
  ["完全改訂版 起きてから寝るまで 子育て英語表現600","吉田 研作, 春日 聰子",["language"],"To Read",null,null,"2026-08-31"],
  ["世界はいつでも不安定 - 国際ニュースの正しい読み方 -","内藤陽介",["society"],"To Read",null,null,"2026-08-31"],
  ["お金の流れでわかる世界の歴史 富、経済、権力……はこう「動いた」","大村大次郎",["finance"],"To Read",null,null,"2026-08-31"],
  ["「説明が上手い人」がやっていることを1冊にまとめてみた","ハック大学 ぼそ",["productivity"],"To Read",null,null,"2026-08-31"],
  ["ＮＦＴの教科書　ビジネス・ブロックチェーン・法律・会計まで　デジタルデータが資産になる未来","天羽健介, 増田雅史",["finance"],"To Read",null,null,"2026-08-31"],
  ["【草蕾龍瑞朗読】反応しない練習 特別版～自分の心を失わないために～","草薳龍瞬",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["ジェームズ・クリアー式 複利で伸びる１つの習慣","ジェームズ・クリアー",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["超加速経済アフリカ","椒進",["business"],"To Read",null,null,"2026-08-31"],
  ["【限定特典付き】 反応しない練習 あらゆる悩みが消えていくブッダの超・合理的な「考え方」","草薳龍瞬",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["エネルギーをめぐる旅――文明の歴史と私たちの未来","古舘恆介",["science"],"To Read",null,null,"2026-08-31"],
  ["2030年すべてが加速する未来に備える投資法","方波見寧",["finance"],"To Read",null,null,"2026-08-31"],
  ["１３歳からの地政学","田中孝幸",["history"],"To Read",null,null,"2026-08-31"],
  ["ビジュアル版　経済・戦争・宗教から見る教養の世界史","飯田育浩",["history"],"To Read",null,null,"2026-08-31"],
  ["Fundamentals of Software Architecture","Mark Richards, Neal Ford",["technology"],"To Read",null,null,"2026-08-31"],
  ["すみません、金利ってなんですか？","小林義崇",["finance"],"To Read",null,null,"2026-08-31"],
  ["努力不要論","中野信子",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["Designing Data-Intensive Applications","Martin Kleppmann",["technology"],"To Read",null,null,"2026-08-31"],
  ["グリーン・ジャイアント 脱炭素ビジネスが世界経済を動かす","森川潤",["business"],"To Read",null,null,"2026-08-31"],
  ["Silent Spring","Rachel Carson",["nature"],"To Read",null,null,"2026-08-31"],
  ["今さら聞けない! 政治のキホンが2時間で全部頭に入る","馬屋原吉博",["history"],"To Read",null,null,"2026-08-31"],
  ["ジェイソン流お金の増やし方","厚切りジェイソン",["finance"],"To Read",null,null,"2026-08-31"],
  ["起きてから寝るまで英語表現1000オフィス編","アルク, 荒井貴和, 吉田研作, 武藤克彦",["language"],"To Read",null,null,"2026-08-31"],
  ["ニュースの\"なぜ？\"は世界史に学べ　日本人が知らない100の疑問","茂木誠",["history"],"To Read",null,null,"2026-08-31"],
  ["科学者たちが語る食欲","デイヴィッド・ローベンハイマー, スティーヴン・J・シンプソン, 桜井祐子",["science"],"To Read",null,null,"2026-08-31"],
  ["世界を変えた10冊の本","池上彰",["culture"],"To Read",null,null,"2026-08-31"],
  ["2025年を制覇する破壊的企業","山本康正",["business"],"To Read",null,null,"2026-08-31"],
  ["改訂第二版　起きてから寝るまで英単語帳","荒井貴和, 武藤克彦",["language"],"To Read",null,null,"2026-08-31"],
  ["知らないと損する　経済とおかねの超基本１年生","大江英樹",["finance"],"To Read",null,null,"2026-08-31"],
  ["起きてから寝るまで英語表現1000　海外旅行編","吉田研作, 荒井貴和, 武藤克彦",["language"],"To Read",null,null,"2026-08-31"],
  ["プロの思考整理術","和仁達也",["productivity"],"To Read",null,null,"2026-08-31"],
  ["The Great Gatsby","F. Scott Fitzgerald",["fiction"],"To Read",null,null,"2026-08-31"],
  ["大富豪が実践しているお金の哲学","冗田和成",["finance"],"To Read",null,null,"2026-08-31"],
  ["最短の時間で最大の成果を手に入れる 超効率勉強法","メンタリストDaiGo",["productivity"],"To Read",null,null,"2026-08-31"],
  ["この社会で戦う君に「知の世界地図」をあげよう","池上彰",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["［図解］池上彰の　経済のニュースが面白いほどわかる本","池上彰",["finance"],"To Read",null,null,"2026-08-31"],
  ["世界史とつなげて学べ 超日本史 日本人を覚醒させる教科書が教えない歴史","茂木誠",["history"],"To Read",null,null,"2026-08-31"],
  ["進化のからくり　現代のダーウィンたちの物語","千葉聰",["science"],"To Read",null,null,"2026-08-31"],
  ["What Is Life?","Paul Nurse",["science"],"To Read",null,null,"2026-08-31"],
  ["イラスト＆図解 知識ゼロでも楽しく読める！ たんぱく質のしくみ","佐々木一",["science"],"To Read",null,null,"2026-08-31"],
  ["「具体⇄抽象」トレーニング 思考力が飛躍的にアップする29問","細谷功",["productivity"],"To Read",null,null,"2026-08-31"],
  ["Who We Are and How We Got Here","David Reich",["science"],"To Read",null,null,"2026-08-31"],
  ["学び直し高校物理　挻折者のための超入門","田口善弘",["science"],"To Read",null,null,"2026-08-31"],
  ["PLURALITY","オードリー・タン, E・グレン・ワイル, 山形浩生",["technology"],"To Read",null,null,"2026-08-31"],
  ["外資系コンサルが教えるプロジェクトマネジメント","山口周",["business"],"To Read",null,null,"2026-08-31"],
  ["「腸と脳」の科学　脳と体を整える、腸の知られざるはたらき","坪井貴司",["science"],"To Read",null,null,"2026-08-31"],
  ["In Defense of Plants","Matt Candeias",["nature"],"To Read",null,null,"2026-08-31"],
  ["外資系コンサルが教える 読書を仕事につなげる技術","山口周",["productivity"],"To Read",null,null,"2026-08-31"],
  ["筋肥大の3原理・5原則: 筋肥大に、裏ワザはない。","浅見陽輔",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["How Emotions Are Made","Lisa Feldman Barrett",["psychology"],"To Read",null,null,"2026-08-31"],
  ["Design for How People Think","John Whalen",["design"],"To Read",null,null,"2026-08-31"],
  ["植物たちに心はあるのか","田中修",["nature"],"To Read",null,null,"2026-08-31"],
  ["脳の闇","中野信子",["psychology"],"Reading",null,null,"2026-08-31"],
  ["脳は耳で感動する","養老孟司, 久石 譲",["science"],"To Read",null,null,"2026-08-31"],
  ["自分とか、ないから。教養としての東洋哲学","しんめいP",["philosophy"],"To Read",null,null,"2026-08-31"],
  ["１分で話せ 世界のトップが絶賛した大事なことだけシンプルに伝える技術","伊藤羊一",["business"],"To Read",null,null,"2026-08-31"],
  ["A Pocket Guide to Pigeon Watching","Rosemary Mosco",["nature"],"To Read",null,null,"2026-08-31"],
  ["The Mind of a Bee","Lars Chittka",["nature"],"To Read",null,null,"2026-08-31"],
  ["図解 PFCバランス超入門/健康、ダイエット、筋トレの超基本","浅見陽輔",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["進化しすぎた脳","池谷裕二",["science"],"To Read",null,null,"2026-08-31"],
  ["脳を司る「脳」　最新研究で見えてきた、驚くべき脳のはたらき","毛内拡",["science"],"To Read",null,null,"2026-08-31"],
  ["運動の神話　下","ダニエル・リーバーマン, 中里京子",["science"],"To Read",null,null,"2026-08-31"],
  ["生命とは何か: 物理的にみた生細胞","シュレーディンガー, 岡小天, 震目恭夫",["science"],"To Read",null,null,"2026-08-31"],
  ["The WEIRDest People in the World","Joseph Henrich",["psychology"],"To Read",null,null,"2026-08-31"],
  ["本当に役立つ栄養学　肥満、病気、老化予防のカギとなる食べものの科学","佐藤成美",["science"],"To Read",null,null,"2026-08-31"],
  ["睡眠の起源","金谷啟之",["science"],"To Read",null,null,"2026-08-31"],
  ["生物学的に、しょうがない！","石川幹人",["science"],"To Read",null,null,"2026-08-31"],
  ["The Sense of Wonder","Rachel Carson",["nature"],"To Read",null,null,"2026-08-31"],
  ["The Laws of Simplicity","John Maeda",["design"],"To Read",null,null,"2026-08-31"],
  ["養老先生が人生考えます！","VOOX",["culture"],"To Read",null,null,"2026-08-31"],
  ["世界の「頭のいい人」がやっていることを1冊にまとめてみた","中野信子",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["Algorithms to Live","Brian Christian, Tom Griffiths",["productivity"],"To Read",null,null,"2026-08-31"],
  ["Why Fish Don't Exist","Lulu Miller",["nature"],"To Read",null,null,"2026-08-31"],
  ["落ち込まない 考えすぎない気持ちの整理術","和田秀樹",["psychology"],"To Read",null,null,"2026-08-31"],
  ["Hackers & Painters","Paul Graham",["technology"],"To Read",null,null,"2026-08-31"],
  ["筋トレビジネスエリートがやっている最強の食べ方","Testosterone",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["ゆかいな知性","Chronicle",["nature"],"To Read",null,null,"2026-08-31"],
  ["トイドクー問いから始まる読書ラジオー","トイドク",["culture"],"To Read",null,null,"2026-08-31"],
  ["時間をかけて考える","養老孟司",["philosophy"],"To Read",null,null,"2026-08-31"],
  ["Astrophysics for People in a Hurry","Neil deGrasse Tyson",["science"],"To Read",null,null,"2026-08-31"],
  ["「複雑系」入門　カオス、フラクタルから生命の謎まで","金重明",["science"],"To Read",null,null,"2026-08-31"],
  ["Expert Secrets - Critical Thinking","Maxwell Jensen",["productivity"],"To Read",null,null,"2026-08-31"],
  ["ゼロからつくるビジネスモデル","井上達彦",["business"],"To Read",null,null,"2026-08-31"],
  ["フルライフ 今日の仕事と 10 年先の目標と 100 年の人生をつなぐ時間戦略","石川善樹",["productivity"],"To Read",null,null,"2026-08-31"],
  ["人類と気候の10万年史","中川毅",["science"],"To Read",null,null,"2026-08-31"],
  ["ずっと受けたかったソフトウェアエンジニアリングの新人研修 第3版","川添雄彦, 飯村結香子, 大森久美子, 西原琢夫",["technology"],"To Read",null,null,"2026-08-31"],
  ["疲れない脳をつくる生活習慣―働く人のためのマインドフルネス講座","石川善樹",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["ＡＩガバナンス入門──リスクマネジメントから社会設計まで","羽深宏樹",["technology"],"To Read",null,null,"2026-08-31"],
  ["第14回 ウェルビーイング ～旅する博士と落語するアナウンサー～ EPISODE14","吉田尚記, 石川善樹",["psychology"],"To Read",null,null,"2026-08-31"],
  ["思い通りに人を動かすヤバい話し方","Dr.ヒロ",["relationships"],"To Read",null,null,"2026-08-31"],
  ["土と生命の４６億年史　土と進化の謎に迫る","藤井一至",["science"],"To Read",null,null,"2026-08-31"],
  ["頭のいい人が話す前に考えていること","安達裕哉",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["Tidy First?","Kent Beck",["technology"],"To Read",null,null,"2026-08-31"],
  ["The Book of Tea","Okakura Kakuzo",["culture"],"To Read",null,null,"2026-08-31"],
  ["AI Engineering","Chip Huyen",["technology"],"To Read",null,null,"2026-08-31"],
  ["データ思考入門","荧原和樹",["technology"],"To Read",null,null,"2026-08-31"],
  ["In Praise of Shadows","Junichiro Tanizaki",["design"],"To Read",null,null,"2026-08-31"],
  ["自分を傷つけずにはいられない　自傷から回復するためのヒント","松本俊彦",["psychology"],"To Read",null,null,"2026-08-31"],
  ["瞬時に「言語化できる人」が、うまくいく。","荒木俊哉",["productivity"],"To Read",null,null,"2026-08-31"],
  ["決算書ナゾトキトレーニング 7つのストーリーで学ぶファイナンス入門","村上茂久",["finance"],"To Read",null,null,"2026-08-31"],
  ["銃・病原菌・鉄 上","ジャレド ダイアモンド, 倉骨 彰 (翻訳)",["science"],"To Read",null,null,"2026-08-31"],
  ["心の病気はどう治す？","佐藤光展",["psychology"],"To Read",null,null,"2026-08-31"],
  ["世界は贈与でできている　資本主義の「すきま」を埋める倫理学","近内悠太",["philosophy"],"To Read",null,null,"2026-08-31"],
  ["[第4弾] 世界のエリートが学んでいる 教養書必読100冊を1冊にまとめてみた","永井孝尚",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["The Rise of Modern Japan","Mark J. Ravina, The Great Courses",["history"],"To Read",null,null,"2026-08-31"],
  ["情報を正しく選択するための認知バイアス事典","情報文化研究所",["psychology"],"To Read",null,null,"2026-08-31"],
  ["新しい階級社会　最新データが明かす〈格差拡大の果て〉","橋本健二",["society"],"To Read",null,null,"2026-08-31"],
  ["地球の中身 何があるのか、何が起きているのか","廃瀬敲",["science"],"To Read",null,null,"2026-08-31"],
  ["新版　科学がつきとめた「運のいい人」","中野信子",["psychology"],"To Read",null,null,"2026-08-31"],
  ["ルポ 人が減る社会で起こること","工藤哲",["society"],"To Read",null,null,"2026-08-31"],
  ["ＡＩを生んだ１００のＳＦ","宮本道人, 宮本裕人, 大澤博隆, 西條玢奈, 福地健太郎, 長谷敏司",["technology"],"To Read",null,null,"2026-08-31"],
  ["朗読街道(142)日本人の自然観","寺田寅彦",["nature"],"To Read",null,null,"2026-08-31"],
  ["庭の話","宇野常寛",["culture"],"To Read",null,null,"2026-08-31"],
  ["現代語訳 風姿花伝","世阿弥, 水野聡",["culture"],"To Read",null,null,"2026-08-31"],
  ["多様性の科学 画一的で凋落する組織、複数の視点で問題を解決する組織","マシュー・サイド",["business"],"To Read",null,null,"2026-08-31"],
  ["認知バイアス　心に潜むふしぎな働き","鈴木宏昭",["psychology"],"To Read",null,null,"2026-08-31"],
  ["ビジネスモデルの教科書","今枝昌宏",["business"],"To Read",null,null,"2026-08-31"],
  ["なぜ重力は存在するのか　世界の「解像度」を上げる物理学超入門","野村泰紀",["science"],"To Read",null,null,"2026-08-31"],
  ["自律神経の科学　「身体が整う」とはどういうことか","鈴木郁子",["science"],"To Read",null,null,"2026-08-31"],
  ["Articulating Design Decisions","Tom Greever",["design"],"To Read",null,null,"2026-08-31"],
  ["あなたという習慣を断つ ― 脳科学が教える新しい自分になる方法","ジョー・ディスペンザ",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["陰翳礼讃","谷崎潤一郎",["design"],"Reading",null,null,"2026-08-31"],
  ["どう生きるか つらかったときの話をしよう 自分らしく生きていくために必要な22のこと","野口聡一",["selfdev"],"To Read",null,null,"2026-08-31"],
  ["Software Engineering at Google","Titus Winters, Tom Manshreck, Hyrum Wright",["technology"],"To Read",null,null,"2026-08-31"],
  ["アースダイバー　神社編","中沢新一",["culture"],"Reading",null,null,"2026-08-31"],
  ["日本とユダヤの古代史＆世界史","田中英道, 茂木誠",["history"],"To Read",null,null,"2026-08-31"],
  ["残り97%の脳の使い方【ポケット版】","苫米地英人",["psychology"],"To Read",null,null,"2026-08-31"],
  ["センスの哲学","千葉雅也",["philosophy"],"To Read",null,null,"2026-08-31"],
  ["仕事はうかつに始めるな ―働く人のための集中力マネジメント講座","石川善樹",["productivity"],"To Read",null,null,"2026-08-31"],
  ["ウェルビーイング ～旅する博士と落語するアナウンサー～","吉田尚記, 石川善樹",["psychology"],"To Read",null,null,"2026-08-31"],
  ["日本・中国の文様事典 みみずく アート シリーズ","視覚デザイン研究所",["none"],"Reading",330,null,"2026-09-19"],
  ["頭のよさとは何か","中野 信子、和田 秀樹",["none"],"Read",null,null,"2026-09-22"],
  ["「本当の教科書」シリーズ１―「脳科学／脳科学が教える日本社会で賢く生き残る方法」","中野信子、ひろゆき",["none"],"Reading",null,null,"2026-09-25"],
  ["遊廓と日本人","田中 優子",["none"],"Reading",null,null,"2026-09-26"],
  ["森林ビジネス","古川 大輔",["none"],"Reading",null,null,"2026-09-29"],
  ["人間の建設（新潮文庫）","岡潔",["none"],"Reading",130,null,"2026-10-03"],
  ["慶應MCC夕学セレクション 「話が通じない人の思考」","養老 孟司",["none"],"To Read",null,null,"2026-10-03"],
  ["Inspired (2nd Edition): How to Create Tech Products Customers Love","Marty Cagan",["none"],"Reading",null,null,"2026-10-11"],
  ["茶の本(和文・英文セット)","岡倉 天心",["none"],"Reading",null,null,"2026-10-14"],
  ["Never Split the Difference","Chris Voss、Tahl Raz",["none"],"Reading",null,null,"2026-10-20"],
  ["経理以外の人のための日本一やさしくて使える会計の本 (ディスカヴァー携書)","久保 憂希也",["none"],"Reading",null,null,"2026-11-05"],
  ["新版　人は、なぜ他人を許せないのか？","中野 信子",["none"],"To Read",null,null,"2026-11-05"],
  ["The Brain","David Eagleman",["none"],"Reading",null,null,"2026-11-05"],
  ["入門 シュンペーター","中野 剛志",["none"],"To Read",null,null,"2026-11-11"],
  ["女性脳の特性と行動","ローアン・ブリゼンディーン",["none"],"Reading",null,null,"2026-11-11"],
  ["感情に振り回されないレッスン","中野 信子",["none"],"Read",null,"2026-11-13","2026-09-29"],
  ["脳はどこまでコントロールできるか?","中野信子",["psychology"],"Read",null,"2026-11-13","2026-08-31"],
  ["日本文化の核心　「ジャパン・スタイル」を読み解く","松岡正剛",["culture"],"Read",null,"2026-11-13","2026-08-31"],
  ["今週のスゴい人（2011年12月　エンジェル投資家・瀧本哲史） 新刊ラジオ第2部プレミアム","矢島 雅弘、石橋 遊",["none"],"Reading",null,null,"2026-11-14"],
  ["頭に来てもアホとは戦うな! 人間関係を思い通りにし、最高のパフォーマンスを実現する方法","田村 耕太郎",["none"],"Reading",null,null,"2026-11-14"],
  ["世界観をつくる 「感性×知性」の仕事術","山口 周、水野 学",["none"],"Read",null,"2026-11-14","2026-10-08"],
  ["The Strategy of Conflict","Thomas C. Schelling",["none"],"Reading",null,null,"2026-12-05"],
  ["みんなの高校地学　おもしろくて役に立つ、地球と宇宙の全常識","鎌田 浩毅",["none"],"Reading",null,null,"2026-12-05"],
  ["クリティカル・ビジネス・パラダイム：社会運動とビジネスの交わるところ","山口 周",["none"],"Reading",null,null,"2026-12-09"],
  ["キレる！","中野 信子",["none"],"Reading",null,null,"2026-12-13"],
  ["失敗の科学 失敗から学習する組織、学習できない組織","マシュー・サイド",["none"],"To Read",null,null,"2026-12-13"],
  ["48 Laws of Power","Robert Greene",["none"],"To Read",null,null,"2026-12-13"],
];

// Books with no genre in Notion: genres chosen by Claude from the title and author, at the owner's request
// (2026-12-15: 「まだジャンルが決まっていない本は、あなたがカテゴリー付けできるでしょう？」). Kept apart from ROWS
// so the Notion snapshot stays as it is; the list has no "brain science" genre, so brain books are science + psychology.
// Not written back to Notion.
export const GENRE_BY_CLAUDE: Record<string, Genre[]> = {
  '日本・中国の文様事典 みみずく アート シリーズ': ['design', 'culture'],
  '頭のよさとは何か': ['science', 'psychology'],
  '「本当の教科書」シリーズ１―「脳科学／脳科学が教える日本社会で賢く生き残る方法」': ['science', 'psychology'],
  '遊廓と日本人': ['history', 'culture'],
  '森林ビジネス': ['business', 'nature'],
  '人間の建設（新潮文庫）': ['philosophy'],
  '慶應MCC夕学セレクション 「話が通じない人の思考」': ['psychology', 'society'],
  'Inspired (2nd Edition): How to Create Tech Products Customers Love': ['business', 'technology'],
  '茶の本(和文・英文セット)': ['culture', 'philosophy'],
  'Never Split the Difference': ['relationships', 'business'],
  '経理以外の人のための日本一やさしくて使える会計の本 (ディスカヴァー携書)': ['finance'],
  '新版　人は、なぜ他人を許せないのか？': ['psychology', 'science'],
  'The Brain': ['science', 'psychology'],
  '入門 シュンペーター': ['business', 'society'],
  '女性脳の特性と行動': ['science', 'psychology'],
  '感情に振り回されないレッスン': ['psychology', 'selfdev'],
  '今週のスゴい人（2011年12月　エンジェル投資家・瀧本哲史） 新刊ラジオ第2部プレミアム': ['finance', 'business'],
  '頭に来てもアホとは戦うな! 人間関係を思い通りにし、最高のパフォーマンスを実現する方法': ['relationships', 'selfdev'],
  '世界観をつくる 「感性×知性」の仕事術': ['design', 'business'],
  'The Strategy of Conflict': ['society', 'philosophy'],
  'みんなの高校地学　おもしろくて役に立つ、地球と宇宙の全常識': ['science', 'nature'],
  'クリティカル・ビジネス・パラダイム：社会運動とビジネスの交わるところ': ['business', 'society'],
  'キレる！': ['psychology', 'science'],
  '失敗の科学 失敗から学習する組織、学習できない組織': ['psychology', 'business'],
  '48 Laws of Power': ['relationships', 'society'],
  // 2026-12-17: books added after the snapshot that still had no genre in Notion (the 未分類 plot), same rule
  "Winning the Loser's Game": ['finance'],
  'A History of Japan': ['history', 'culture'],
  '外資系コンサルの知的生産術 プロだけが知る「99の心得」': ['business', 'productivity'],
  '自然はすごい': ['nature'],
  'Taming Silicon Valley': ['technology', 'society'],
  'A Theory of Human Motivation': ['psychology'],
  '拝啓人事部長殿(サイボウズ式ブックス)': ['business', 'society'],
  'いっきに学び直す日本史　【合本版】': ['history'],
  '忘れられた日本人': ['culture', 'history'],
  'The McKinsey Way': ['business'],
  'ブラックマーケティング 賢い人でも、脳は簡単にだまされる': ['psychology', 'business'],
  '「空気」の研究': ['society', 'culture'],
  '飽きる美学': ['design', 'philosophy'],
  '具体と抽象': ['productivity', 'philosophy'],
  '書道と茶道（小学館の名作文芸朗読）': ['culture'],
};

// Status changes the owner told me after the snapshot. Applied only while Notion is behind (a less advanced status),
// so once Notion says the same thing they do nothing. completed: the day the owner said so when no date was given.
export const STATUS_BY_OWNER: Record<string, { status: BookStatus; completed?: string }> = {
  'センスの哲学': { status: 'Read', completed: '2026-12-15' }, // owner, 2026-12-15: 「センスの哲学は読み終わりました」
};

export type BookRow = [string, string, Genre[], BookStatus, number | null, string | null, string, (number | null)?];
const RANK: Record<BookStatus, number> = { Read: 4, Reading: 3, Paused: 2, Archived: 1, 'To Read': 0 };

/** One book entered under different titles (Kindle and paper editions, typos, romanised) → one tree. Matched on the start of the title. (bug review of #309) */
const SAME_BOOK: [string, string][] = [
  ['はじめてのUIデザイン', 'はじめてのUIデザイン 改訂版'], ['Hajimete no UI design', 'はじめてのUIデザイン 改訂版'],
  ['The Elements of User Experience', 'The Elements of User Experience'],
  ['AI 2041', 'AI 2041'], ['Al 2041', 'AI 2041'],
  ['オブジェクト指向UIデザイン', 'オブジェクト指向UIデザイン'],
  ['Build', 'Build'], ['デザイン、学びのしくみ', 'デザイン、学びのしくみ'], ['About Face', 'About Face'],
  ['イシューからはじめよ', 'イシューからはじめよ'],
  ['UIザインの教科書', 'UIデザインの教科書 [新版]'], ['UIデザインの教科書', 'UIデザインの教科書 [新版]'],
  ['システムを作らせる技術', 'システムを作らせる技術'], ['未来を築くデザインの思想', '未来を築くデザインの思想'],
  ['夢を叶えるために脳はある', '夢を叶えるために脳はある'], ['データ視覚化の人類史', 'データ視覚化の人類史'],
  ['【草蕾龍瑞朗読】反応しない練習', '反応しない練習'], ['【草薙龍瞬朗読】反応しない練習', '反応しない練習'], ['【限定特典付き】 反応しない練習', '反応しない練習'], ['反応しない練習', '反応しない練習'],
  ['コンサル一年目が学ぶこと', 'コンサル一年目が学ぶこと'],
  // titles that arrived cut off at a fixed length with "..." (from the Amazon import), restored in full (owner, 2026-12-16: 機械的に…で切れるのは human centered じゃない)
  ['Introduction to Design Thinking for UX Beginners', 'Introduction to Design Thinking for UX Beginners'],
  ['意識の脳科学', '意識の脳科学 「デジタル不老不死」の扉を開く'],
  ['植物はそこまで知っている', '植物はそこまで知っている 感覚に満ちた世界に生きる植物たち'],
  ['プロダクトマネジメントのすべて', 'プロダクトマネジメントのすべて 事業戦略・IT開発・UXデザイン・マーケティングからチーム・組織運営まで'],
  ['会計クイズを解くだけで財務3表がわかる', '会計クイズを解くだけで財務3表がわかる 世界一楽しい決算書の読み方'],
  // entered in romaji; the Japanese title as the National Diet Library lists it (owner 12-16: 公開して良いクオリティ？)
  ['Hontoni zero karano bokisankyuu', 'ホントにゼロからの簿記3級'],
  ['ChoZyouhouSyakaiNi Okeru SabaibaruZyutu', '超情報化社会におけるサバイバル術 いいひと戦略'],
  ['はじめてのUXリサーチ', 'はじめてのUXリサーチ ユーザーとともに価値あるサービスを作り続けるために'],
  ['メタ思考トレーニング', 'メタ思考トレーニング 発想力が飛躍的にアップする34問'],
  ['仕事が速い人は、「これ」しかやらない', '仕事が速い人は、「これ」しかやらない ラクして速く成果を出す「7つの原則」'],
  ['イノベーション・スキルセット', 'イノベーション・スキルセット 世界が求めるBTC型人材とその手引き'],
  // typos in the entered title (owner 12-16: 公開して良いクオリティ？)
  ['学び直し高校物理', '学び直し高校物理　挫折者のための超入門'], ['VOAニュースフラッシ', 'VOAニュースフラッシュ 2021年度版'],
];
/** Not shown on the public page: personal topics and things that are not books (radio episodes, a placeholder). The rows stay in the data; the owner decides. (bug review of #309) */
const HIDDEN: string[] = [
  '自分を傷つけずにはいられない', '心の病気はどう治す', '完全改訂版 起きてから寝るまで 子育て英語表現',
  'のんさん：', 'New Book', '朗読街道', '第14回 ウェルビーイング', '今週のスゴい人',
];
/** Author names garbled when the list was read (character mix-ups), or cut off at a fixed length with "..." by the Amazon import; corrected by hand.
 *  Where the rest of a cut list of names is not certain, it ends in ほか ("and others") instead of a guess. */
const AUTHOR_FIX: [string, string][] = [
  ['成毛眜', '成毛眞'], ['草薳龍瞬', '草薙龍瞬'], ['瀬本哲史', '瀧本哲史'], ['廃瀬敲', '廣瀬敬'], ['震目恭夫', '鎮目恭夫'],
  ['西條玢奈', '西條玲奈'], ['椒進', '椿進'], ['冗田和成', '冨田和成'], ['演本佳史', '濵本佳史'], ['荧原和樹', '荻原和樹'],
  ['マイケル フレンドリ...', 'マイケル・フレンドリー, ハワード・ウェイナー'],
  ['ヘレン・アームスト...', 'ヘレン・アームストロング'],
  ['Alan Cooper,Robert ...', 'Alan Cooper, Robert Reimann, David Cronin, Christopher Noessel'],
  ['Jesse James Garrett,...', 'Jesse James Garrett'],
  ['ユクスキュル,クリサ...', 'ユクスキュル, クリサート'],
  ['ダニエル・チャモヴ...', 'ダニエル・チャモヴィッツ'],
  ['Ikeda Takuji,Uno Yu,...', '池田拓司, 宇野雄 ほか'],
  ['及川 卓也,小城久美...', '及川卓也, 曽根原春樹, 小城久美子'],
  ['大手町のランダムウ...', '大手町のランダムウォーカー'],
  ['Lee,Kai-Fu,Qiufan,...', 'Kai-Fu Lee, Chen Qiufan'],
  ['ソシオメディア株式...', 'ソシオメディア株式会社'],
  ['山崎 和彦,松原 幸行,...', '山崎和彦, 松原幸行 ほか'],
  // translators of books written abroad are not the authors (the author is shown alone, as on the other translated books)
  ['オードリー・タン, E・グレン・ワイル, 山形浩生', 'オードリー・タン, E・グレン・ワイル'],
  ['ダニエル・リーバーマン, 中里京子', 'ダニエル・リーバーマン'],
  ['デイヴィッド・ローベンハイマー, スティーヴン・J・シンプソン, 桜井祐子', 'デイヴィッド・ローベンハイマー, スティーヴン・J・シンプソン'],
  ['シュレーディンガー, 岡小天, 鎮目恭夫', 'シュレーディンガー'],
  ['ジャレド ダイアモンド, 倉骨 彰 (翻訳)', 'ジャレド・ダイアモンド'],
  ['Stephen Wendel (著), 武山 政直 (監修)', 'Stephen Wendel'],
  ['Toshio Okada FREEex', '岡田斗司夫, FREEex'],
  // wrong characters in the entered names, checked against library records (CiNii Books, 2026-12-16)
  ['ハック大学 ぼそ', 'ハック大学 ぺそ'], ['安藤幸夫', '安藤幸央'], ['金谷啟之', '金谷啓之'], ['古舘恆介', '古舘恒介'], ['亀井聰彦', '亀井聡彦'],
];
/** Amazon listing text stuck to the end of a title: binding and date, "(Japanese Edition)" */
const tidyTitle = (t: string) => t.replace(/\s*(単行本（ソフトカバー）|単行本|ペーパーバック)\s*–\s*\d{4}\/\d{1,2}\/\d{1,2}$/, '').replace(/\s*\(Japanese Edition\)$/, '')
  // store text, not part of the title (owner 12-16: 公開して良いクオリティ？): sale labels, the paperback series at the end, an author name pasted after it
  .replace(/^【限定特典付き?】\s*/, '').replace(/^文庫\s+/, '')
  .replace(/\s*[（(][^（）()]*(文庫|新書|携書|SHINSHO|ブルーバックス|図書館|和文・英文セット|アルク)[^（）()]*[）)]$/, '')
  .replace(/トップ5%シリーズ$/, '').replace(/^(データ入門)\s+佐々木亮$/, '$1').replace(/（イングリッシュジャーナル）/, '')
  .trim();
/** One way of writing every author list: no (著)/(監修)/(翻訳) tags, ", " between names, no space inside a Japanese name
 *  (a name from abroad in katakana gets ・ instead: ジャレド ダイアモンド → ジャレド・ダイアモンド; before a word in hiragana, such as ほか, the space stays). Used for the /en lookup too. */
export const tidyAuthor = (a: string) => a
  .replace(/\s*[（(](著|監修|翻訳|訳|編)[）)]/g, '').replace(/\s*[、,，]\s*/g, ', ')
  .replace(/([\u3040-\u9fff々]+)\s+(?=[\u3040-\u9fff々])/g, (m, w: string, off: number, all: string) => {
    const next = all.slice(off + m.length).match(/^[\u3040-\u9fff々]+/)?.[0] ?? '';
    const kata = (x: string) => /^[\u30a0-\u30ff]+$/.test(x);
    if (/^[\u3040-\u309f]+$/.test(next)) return w + ' '; // "ほか" (and others), a pen name in hiragana: keep the space
    return kata(w) && kata(next) ? w + '・' : w;
  })
  .trim();
const fixAuthor = (a: string) => tidyAuthor(AUTHOR_FIX.reduce((x, [bad, good]) => x.split(bad).join(good), a));

/** rows (from the snapshot or from Notion) → books: merge books entered twice, then apply the two override lists */
export function toBooks(rows: BookRow[]): Book[] {
  const byTitle = new Map<string, BookRow>();
  const aliases = new Map<string, Set<string>>();
  for (const r0 of rows) {
    if (HIDDEN.some((h) => r0[0].trim().startsWith(h))) continue;
    // the title keeps its own spacing (full-width spaces included); only the merge key is folded
    const entered = r0[0].replace(/\s*\n\s*/g, ' ').trim();
    const r: BookRow = [tidyTitle(entered.replace(/ *Kindle版$/, '')), fixAuthor(r0[1].replace(/[\s\u00a0\u3000]+/g, ' ').trim()), r0[2], r0[3], r0[4], r0[5], r0[6], r0[7] ?? null];
    const tidied = r[0];
    const same = SAME_BOOK.find(([start]) => r[0].startsWith(start));
    if (same) r[0] = same[1];
    const key = r[0].replace(/\s+/g, ' ');
    if (!aliases.has(key)) aliases.set(key, new Set());
    aliases.get(key)!.add(entered).add(entered.replace(/ *Kindle版$/, '')).add(tidied);
    const cur = byTitle.get(key);
    if (!cur) { byTitle.set(key, r); continue; }
    cur[2] = [...new Set([...cur[2].filter((g) => g !== 'none'), ...r[2].filter((g) => g !== 'none')])];
    if (!cur[2].length) cur[2] = ['none'];
    if (RANK[r[3]] > RANK[cur[3]]) cur[3] = r[3];
    cur[1] = cur[1] || r[1]; cur[4] = cur[4] ?? r[4];
    cur[5] = [cur[5], r[5]].filter((x): x is string => !!x).sort().at(-1) ?? null;
    cur[6] = [cur[6], r[6]].sort()[0];
    cur[7] = cur[7] ?? r[7] ?? null;
  }
  return [...byTitle.values()].map(([title, author, g0, status0, pages, completed0, added, progress]) => {
    const al = [...(aliases.get(title.replace(/\s+/g, ' ')) ?? [])];
    // the lists below may be keyed by the shown title or by any title the book was entered under
    const pick = <T,>(m: Record<string, T>) => m[title] ?? al.map((a) => m[a]).find((v) => v !== undefined);
    const byClaude = pick(GENRE_BY_CLAUDE);
    const g = (!g0.length || g0[0] === 'none') && byClaude ? byClaude : g0.length ? g0 : (['none'] as Genre[]);
    const up = pick(STATUS_BY_OWNER);
    const ahead = up && RANK[up.status] > RANK[status0];
    const status = ahead ? up.status : status0, completed = ahead ? up.completed ?? completed0 : completed0;
    return { title, author, category: g[0], also: g.slice(1), status, pages, progress: progress ?? null, date: completed ?? added, added, aliases: al };
  }).sort((x, y) => x.date.localeCompare(y.date));
}

export type BookData = { books: Book[]; asOf: string; live: boolean };

/** the snapshot above: used when the live Notion read is not set up or fails */
export const SNAPSHOT_DATA: BookData = { books: toBooks(ROWS), asOf: BOOKS_SNAPSHOT, live: false };

// The data the pictures draw. The page reads Notion on the server (cached a day) and hands the result to
// <BookDataProvider>, which sets it here before the pictures render, on the server and in the browser alike.
let current: BookData = SNAPSHOT_DATA;
export const bookData = () => current;
export function setBookData(d: BookData) { current = d; }
