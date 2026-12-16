// PROTOTYPE data: one English line per book, shown under the original title on /en (owner, 2026-12-15).
//   original        — a Japanese translation of a book first published in English: its original title
//   english-edition — a Japanese book with a published English edition: that edition's title
//   translated      — no English edition: the owner's own translation of the title
//   english         — already in English
// The label in the tooltip says which, so the English line is never read as "I read the English edition".

export type EnTitleKind = 'original' | 'english-edition' | 'translated' | 'english';

export const EN_TITLES: Record<string, { kind: EnTitleKind; en: string }> = {
  "UXデザインの法則 ―最高のプロダクトとサービスを支える心理学": {
    "kind": "original",
    "en": "Laws of UX"
  },
  "データ と デザイン　人とデータのつなぎかた": {
    "kind": "translated",
    "en": "Data and Design: Connecting People and Data"
  },
  "はじめてのUIデザイン 改訂版": {
    "kind": "translated",
    "en": "First Steps in UI Design (Revised Edition)"
  },
  "100 Things Every Designer Needs to Know About People First Edition": {
    "kind": "english",
    "en": "100 Things Every Designer Needs to Know About People"
  },
  "Introduction to Design Thinking for UX Beginners: 5 Steps to Creating a Digital Experience That Engages Users with UX Design, UI Design, and User Research. Start Building Your UX Career ペーパーバック – 2023/3/16": {
    "kind": "english",
    "en": "Introduction to Design Thinking for UX Beginners"
  },
  "The Elements of User Experience ~5段階モデルで考えるUXデザイン 単行本（ソフトカバー） – 2022/5/25": {
    "kind": "original",
    "en": "The Elements of User Experience"
  },
  "はじめてのグラフィックレコーディング 考えを図にする、会議を絵にする。": {
    "kind": "translated",
    "en": "Graphic Recording for Beginners: Drawing Ideas, Picturing Meetings"
  },
  "デザイン仕事に必ず役立つ 図解力アップドリル 単行本 – 2010/9/2": {
    "kind": "translated",
    "en": "Diagramming Drills for Design Work"
  },
  "UI/UXデザインの原則": {
    "kind": "translated",
    "en": "Principles of UI/UX Design"
  },
  "AI 2041: Ten Visions for Our Future (English Edition)": {
    "kind": "english",
    "en": "AI 2041: Ten Visions for Our Future"
  },
  "苦しかったときの話をしようか": {
    "kind": "translated",
    "en": "Let Me Tell You About the Hard Times"
  },
  "ジャーニーシフト　デジタル社会を生き抜く前提条件 2022": {
    "kind": "translated",
    "en": "Journey Shift: Prerequisites for Thriving in a Digital Society"
  },
  "サイロ・エフェクト　高度専門化社会の罠 (文春文庫)": {
    "kind": "original",
    "en": "The Silo Effect"
  },
  "オブジェクト指向UIデザイン──使いやすいソフトウェアの原理 WEB+DB PRESS plus": {
    "kind": "translated",
    "en": "Object-Oriented UI Design: Principles of Usable Software"
  },
  "Creative Selection: Inside Apple's Design Process During the Golden Age of Steve Jobs (English Edition)": {
    "kind": "english",
    "en": "Creative Selection: Inside Apple's Design Process During the Golden Age of Steve Jobs"
  },
  "デザイン思考が世界を変える": {
    "kind": "original",
    "en": "Change by Design"
  },
  "なるほどデザイン": {
    "kind": "translated",
    "en": "Design That Makes Sense"
  },
  "いちばんやさしい SQL 入門教室 単行本 – 2019/5/23": {
    "kind": "translated",
    "en": "The Easiest Introduction to SQL"
  },
  "くらしのアナキズム": {
    "kind": "translated",
    "en": "Anarchism in Everyday Life"
  },
  "のんさん：機械カニバリズム": {
    "kind": "translated",
    "en": "Non-san: Machine Cannibalism"
  },
  "デザイン、学びのしくみ": {
    "kind": "translated",
    "en": "How Design Is Learned"
  },
  "デザイン、学びのしくみ ニューヨークの美大講師が考える創造力の伸ばし方 (Jap...": {
    "kind": "translated",
    "en": "How Design Is Learned: A New York Art School Instructor on Growing Creativity"
  },
  "About Face: The Essentials of Interaction Design ペーパーバック – 2014/9/2": {
    "kind": "english",
    "en": "About Face: The Essentials of Interaction Design"
  },
  "今日からはじめる情報設計": {
    "kind": "translated",
    "en": "Information Architecture, Starting Today"
  },
  "行動を変えるデザイン ―心理学と行動経済学をプロダクトデザインに活用する": {
    "kind": "original",
    "en": "Designing for Behavior Change"
  },
  "イシューからはじめよ": {
    "kind": "translated",
    "en": "Start with the Issue"
  },
  "UIザインの教科書 [ 新版 ] マルチデバイス時代のインターフェース設計": {
    "kind": "translated",
    "en": "The UI Design Textbook: Interface Design for the Multi-Device Era"
  },
  "web技術の基本": {
    "kind": "translated",
    "en": "Web Technology Basics"
  },
  "ビジネスモデル・ジェネレーション: ビジネスモデル設計書 ビジョナリー、イノベーターと挑戦者のためのハンドブック 単行本 – 2012/2/1": {
    "kind": "original",
    "en": "Business Model Generation"
  },
  "コンセプトの教科書 あたらしい価値のつくりかた 単行本（ソフトカバー） – 2023/5/31": {
    "kind": "translated",
    "en": "The Concept Textbook: How to Create New Value"
  },
  "問いかけの作法 チームの魅力と才能を引き出す技術": {
    "kind": "translated",
    "en": "The Art of Asking Questions: Drawing Out a Team's Appeal and Talent"
  },
  "データ入門　佐々木亮": {
    "kind": "translated",
    "en": "Introduction to Data"
  },
  "システムを作らせる技術": {
    "kind": "translated",
    "en": "The Art of Getting Systems Built"
  },
  "融けるデザイン ハード×ソフト×ネット時代の新たな設計論": {
    "kind": "translated",
    "en": "Melting Design: A New Design Theory for the Age of Hardware, Software, and Network"
  },
  "Design Systems ―デジタルプロダクトのためのデザインシステム実践ガイド": {
    "kind": "original",
    "en": "Design Systems: A Practical Guide to Creating Design Languages for Digital Products"
  },
  "お金のむこうに人がいる――元ゴールドマン・サックス金利トレーダーが書いた": {
    "kind": "translated",
    "en": "Behind Money There Are People"
  },
  "単純な脳、複雑な「私」 (ブルーバックス)": {
    "kind": "translated",
    "en": "A Simple Brain, a Complex \"Me\""
  },
  "意識の脳科学 「デジタル不老不死」の扉を開く(講談社現代新書) (Japanese Editi...": {
    "kind": "translated",
    "en": "The Neuroscience of Consciousness: Opening the Door to Digital Immortality"
  },
  "未来を築くデザインの思想-ポスト人間中心デザインへ向けて読むべき24のテキスト": {
    "kind": "translated",
    "en": "Design Thinking for the Future: 24 Texts Toward Post-Human-Centered Design"
  },
  "未来を築くデザインの思想―ポスト人間中心デザインへ向けて読むべき24のテキス...": {
    "kind": "translated",
    "en": "Design Thinking for the Future: 24 Texts Toward Post-Human-Centered Design"
  },
  "コンヴィヴィアル・テクノロジー 人間とテクノロジーが共に生きる社会へ": {
    "kind": "translated",
    "en": "Convivial Technology: Toward a Society Where People and Technology Live Together"
  },
  "ちいさくはじめるデザインシステム": {
    "kind": "translated",
    "en": "Starting Small with Design Systems"
  },
  "夢を叶えるために脳はある　「私という現象」、高校生と脳を語り尽くす": {
    "kind": "translated",
    "en": "The Brain Exists to Make Dreams Come True: Talking with High School Students About the Brain"
  },
  "データ視覚化のデザイン": {
    "kind": "translated",
    "en": "Designing Data Visualizations"
  },
  "データ視覚化の人類史――グラフの発明から時間と空間の可視化まで": {
    "kind": "original",
    "en": "A History of Data Visualization and Graphic Communication"
  },
  "面白くて眠れなくなる植物学": {
    "kind": "translated",
    "en": "Botany So Fascinating You Can't Sleep"
  },
  "ノンデザイナーズ・デザインブック [第4版]": {
    "kind": "original",
    "en": "The Non-Designer's Design Book"
  },
  "文庫 生き物の死にざま (草思社文庫 い 5-2)": {
    "kind": "translated",
    "en": "How Living Things Die"
  },
  "Eloquent Javascript": {
    "kind": "english",
    "en": "Eloquent JavaScript"
  },
  "ABOUT FACE インタラクションデザインの本質": {
    "kind": "original",
    "en": "About Face: The Essentials of Interaction Design"
  },
  "The Elements of User Experience[固定版]: 5段階モデルで考えるUXデザイン (Japa...": {
    "kind": "original",
    "en": "The Elements of User Experience"
  },
  "生物から見た世界(岩波文庫)": {
    "kind": "english-edition",
    "en": "A Foray into the Worlds of Animals and Humans"
  },
  "植物学「超」入門 キーワードから学ぶ不思議なパワーと魅力 (サイエンス・アイ新書)": {
    "kind": "translated",
    "en": "A Super Introduction to Botany"
  },
  "植物はそこまで知っている 感覚に満ちた世界に生きる植物たち (河出文庫) (Japan...": {
    "kind": "original",
    "en": "What a Plant Knows"
  },
  "外資系コンサルの知的生産術～プロだけが知る「99の心得」～": {
    "kind": "translated",
    "en": "The Intellectual Productivity of a Consultant: 99 Lessons Only Pros Know"
  },
  "TOEIC(R) L&Rテスト精選模試 リーディング3": {
    "kind": "translated",
    "en": "TOEIC L&R Practice Tests: Reading 3"
  },
  "センスメイキング――本当に重要なものを見極める力": {
    "kind": "original",
    "en": "Sensemaking"
  },
  "問い続ける力 (ちくま新書)": {
    "kind": "translated",
    "en": "The Power to Keep Asking"
  },
  "Hajimete no UI design kaiteiban": {
    "kind": "translated",
    "en": "First Steps in UI Design (Revised Edition)"
  },
  "プロダクトマネジメントのすべて 事業戦略・IT開発・UXデザイン・マーケティング...": {
    "kind": "translated",
    "en": "Everything About Product Management"
  },
  "会計クイズを解くだけで財務3表がわかる 世界一楽しい決算書の読み方 (Japane...": {
    "kind": "translated",
    "en": "Understand the Three Financial Statements Just by Solving Accounting Quizzes"
  },
  "Hontoni zero karano bokisankyuu FukushimaMasayuki no boki nyuumon (Japa...": {
    "kind": "translated",
    "en": "Bookkeeping Level 3 from Absolute Zero"
  },
  "UIデザインの教科書 [新版] マルチデバイス時代のインターフェース設計 (Japane...": {
    "kind": "translated",
    "en": "The UI Design Textbook: Interface Design for the Multi-Device Era"
  },
  "Al 2041: Ten Visions for Our Future": {
    "kind": "english",
    "en": "AI 2041: Ten Visions for Our Future"
  },
  "オブジェクト指向UIデザイン・ 使いやすいソフトウェアの原理 WEB+DB PRESS ...": {
    "kind": "translated",
    "en": "Object-Oriented UI Design: Principles of Usable Software"
  },
  "AI分析でわかったトップ5%社員の習慣トップ5%シリーズ": {
    "kind": "translated",
    "en": "Habits of the Top 5% of Employees, Revealed by AI Analysis"
  },
  "はじめてのUXリサーチユーザーとともに価値あるサービスを作り続けるために (Ja...": {
    "kind": "translated",
    "en": "UX Research for Beginners"
  },
  "なぜか好かれる人がやっている100の習慣": {
    "kind": "translated",
    "en": "100 Habits of People Who Are Somehow Liked"
  },
  "Build: An Unorthodox Guide to Making Things Worth Working": {
    "kind": "english",
    "en": "Build: An Unorthodox Guide to Making Things Worth Making"
  },
  "イシューからはじめよ――知的生産の「シンプルな本質」": {
    "kind": "translated",
    "en": "Start with the Issue: The Simple Essence of Intellectual Productivity"
  },
  "人間中心設計入門 HCDライブラリー0巻": {
    "kind": "translated",
    "en": "Introduction to Human-Centered Design"
  },
  "システムを作らせる技術 エンジニアではないあなたへ (日本経済新聞出版) (Japan...": {
    "kind": "translated",
    "en": "The Art of Getting Systems Built: For Those Who Aren't Engineers"
  },
  "First database design: E-R Diagram Creation": {
    "kind": "english",
    "en": "First Database Design: E-R Diagram Creation"
  },
  "メタ思考トレーニング 発想力が飛躍的にアップする34問 PHPビジネス新書 (Japan...": {
    "kind": "translated",
    "en": "Meta-Thinking Training: 34 Problems to Boost Your Creativity"
  },
  "未来に先回りする思考法": {
    "kind": "translated",
    "en": "Thinking Ahead of the Future"
  },
  "コンサルを超える問題解決と価値創造の全技法": {
    "kind": "translated",
    "en": "Every Technique for Problem Solving and Value Creation, Beyond Consulting"
  },
  "仕事が速い人は、「これ」しかやらない ラクして速く成果を出す 「7つの原則」 (Ja...": {
    "kind": "translated",
    "en": "Fast Workers Do Only This: 7 Principles for Fast, Easy Results"
  },
  "夢を叶えるために脳はある 「私という現象」、高校生と脳を語り尽くす (Japanese ...": {
    "kind": "translated",
    "en": "The Brain Exists to Make Dreams Come True: Talking with High School Students About the Brain"
  },
  "ChoZyouhouSyakaiNi Okeru SabaibaruZyutu lihito Senryaku": {
    "kind": "translated",
    "en": "Survival Skills for the Hyper-Information Society: The \"Nice Person\" Strategy"
  },
  "コンサル一年目が学ぶこと新人・就活生からベテラン社員まで一生役立つ究極のべ...": {
    "kind": "translated",
    "en": "What First-Year Consultants Learn"
  },
  "イノベーション・スキルセット~世界が求めるBTC型人材とその手引き (Japanese ...": {
    "kind": "translated",
    "en": "Innovation Skillset: The BTC Talent the World Needs"
  },
  "図解 コンサル一年目が学ぶこと": {
    "kind": "translated",
    "en": "What First-Year Consultants Learn, Illustrated"
  },
  "データ視覚化の人類史――グラフの発明から時間と空間の可視化まで (Japanese E...": {
    "kind": "original",
    "en": "A History of Data Visualization and Graphic Communication"
  },
  "「風の谷」という希望――残すに値する未来をつくる": {
    "kind": "translated",
    "en": "The Hope Called \"Valley of the Wind\": Building a Future Worth Leaving Behind"
  },
  "Lonely Planet Lost Japan": {
    "kind": "english",
    "en": "Lost Japan"
  },
  "建築と造園をつなぐ ランドスケープデザイン入門": {
    "kind": "translated",
    "en": "Introduction to Landscape Design: Connecting Architecture and Gardens"
  },
  "森と木と建築の日本史 (岩波新書)": {
    "kind": "translated",
    "en": "A Japanese History of Forests, Wood, and Architecture"
  },
  "日本人だけが知らない世界基準の「質問力」": {
    "kind": "translated",
    "en": "The World-Standard Art of Asking Questions"
  },
  "日本の装飾と文様": {
    "kind": "translated",
    "en": "Japanese Ornament and Patterns"
  },
  "モードレスデザイン 意味空間の創造": {
    "kind": "translated",
    "en": "Modeless Design: Creating Spaces of Meaning"
  },
  "デザインのデザイン": {
    "kind": "english-edition",
    "en": "Designing Design"
  },
  "みんなで考えるAIとバイオテクノロジーの未来社会": {
    "kind": "translated",
    "en": "A Future Society of AI and Biotechnology, Thought Through Together"
  },
  "問題解決ラボ": {
    "kind": "translated",
    "en": "Problem-Solving Lab"
  },
  "はじめての生態学": {
    "kind": "translated",
    "en": "Ecology for Beginners"
  },
  "知性の核心は知覚にある": {
    "kind": "translated",
    "en": "The Core of Intelligence Is Perception"
  },
  "おもしろい地域には、おもしろいデザイナーがいる:地域×デザイン": {
    "kind": "translated",
    "en": "Interesting Regions Have Interesting Designers: Region × Design"
  },
  "データビジュアライゼーションの教科書": {
    "kind": "translated",
    "en": "The Data Visualization Textbook"
  },
  "波紋と螺旋とフィボナッチ (角川ソフィア文庫)": {
    "kind": "translated",
    "en": "Ripples, Spirals, and Fibonacci"
  },
  "海藻の歴史 (「食」の図書館)": {
    "kind": "original",
    "en": "Seaweed: A Global History"
  },
  "魚ビジネス 食べるのが好きな人から専門家まで楽しく読める魚の教養": {
    "kind": "translated",
    "en": "The Fish Business: Fish Literacy for Eaters and Experts Alike"
  },
  "僕は君たちに武器を配りたい": {
    "kind": "translated",
    "en": "I Want to Hand You Weapons"
  },
  "武器としての交渉思考": {
    "kind": "translated",
    "en": "Negotiation Thinking as a Weapon"
  },
  "ピークではなく、谷を歩く。Walking the Valley — A Life Built with Failure": {
    "kind": "translated",
    "en": "Walking the Valley — A Life Built with Failure"
  },
  "武器としての決断思考 (星海社 e-SHINSHO)": {
    "kind": "translated",
    "en": "Decision Thinking as a Weapon"
  },
  "自分の中に孤独を抱け": {
    "kind": "translated",
    "en": "Embrace the Solitude Within You"
  },
  "データビジュアライゼーションのためのデザイン原則": {
    "kind": "translated",
    "en": "Design Principles for Data Visualization"
  },
  "聞き流すだけで英語をマスター：ピーターラビット": {
    "kind": "translated",
    "en": "Master English by Just Listening: Peter Rabbit"
  },
  "ネイティブがよく使う! 英会話 瞬間返しフレーズ100": {
    "kind": "translated",
    "en": "100 Instant-Response English Phrases Natives Use"
  },
  "［図解］池上彰の 政治と選挙のニュースが面白いほどわかる本": {
    "kind": "translated",
    "en": "Ikegami Akira's Illustrated Guide to Political and Election News"
  },
  "起きてから寝るまで英語表現1000": {
    "kind": "translated",
    "en": "1,000 English Expressions from Waking Up to Bedtime"
  },
  "AI時代の人生戦略 「STEAM」が最強の武器である": {
    "kind": "translated",
    "en": "Life Strategy for the AI Era: STEAM Is the Strongest Weapon"
  },
  "知略を養う 戦争と外交の世界史": {
    "kind": "translated",
    "en": "Cultivating Strategy: A World History of War and Diplomacy"
  },
  "起きてから寝るまでネコ英語表現": {
    "kind": "translated",
    "en": "English Expressions from Waking Up to Bedtime, with Cats"
  },
  "中国、朝鮮、ベトナム、日本――極東アジアの地政学": {
    "kind": "translated",
    "en": "China, Korea, Vietnam, Japan: The Geopolitics of Far East Asia"
  },
  "【限定特典付】Web3とDAO 誰もが主役になれる「新しい経済」": {
    "kind": "translated",
    "en": "Web3 and DAOs: A New Economy Where Everyone Can Lead"
  },
  "ENGLISH JOURNAL（イングリッシュジャーナル） 2021年11月号（アルク）": {
    "kind": "translated",
    "en": "English Journal, November 2021"
  },
  "VOAニュースフラッシ2021年度版": {
    "kind": "translated",
    "en": "VOA News Flash 2021"
  },
  "人工知能は人間を超えるか ディープラーニングの先にあるもの": {
    "kind": "translated",
    "en": "Will AI Surpass Humans? What Lies Beyond Deep Learning"
  },
  "海外ドラマはたった350の単語でできている": {
    "kind": "translated",
    "en": "TV Dramas Are Made of Just 350 Words"
  },
  "完全改訂版 起きてから寝るまで 子育て英語表現600": {
    "kind": "translated",
    "en": "600 English Expressions for Parenting, from Waking Up to Bedtime"
  },
  "世界はいつでも不安定 - 国際ニュースの正しい読み方 -": {
    "kind": "translated",
    "en": "The World Is Always Unstable: How to Read International News"
  },
  "お金の流れでわかる世界の歴史 富、経済、権力……はこう「動いた」": {
    "kind": "translated",
    "en": "World History Through the Flow of Money"
  },
  "「説明が上手い人」がやっていることを1冊にまとめてみた": {
    "kind": "translated",
    "en": "Everything Good Explainers Do, in One Book"
  },
  "ＮＦＴの教科書　ビジネス・ブロックチェーン・法律・会計まで　デジタルデータが資産になる未来": {
    "kind": "translated",
    "en": "The NFT Textbook: Business, Blockchain, Law, and Accounting"
  },
  "【草蕾龍瑞朗読】反応しない練習 特別版～自分の心を失わないために～": {
    "kind": "translated",
    "en": "The Practice of Not Reacting (Audiobook)"
  },
  "ジェームズ・クリアー式 複利で伸びる１つの習慣": {
    "kind": "original",
    "en": "Atomic Habits"
  },
  "超加速経済アフリカ": {
    "kind": "translated",
    "en": "Africa: The Hyper-Accelerating Economy"
  },
  "【限定特典付き】 反応しない練習 あらゆる悩みが消えていくブッダの超・合理的な「考え方」": {
    "kind": "translated",
    "en": "The Practice of Not Reacting: The Buddha's Rational Way of Thinking"
  },
  "エネルギーをめぐる旅――文明の歴史と私たちの未来": {
    "kind": "translated",
    "en": "A Journey Through Energy: The History of Civilization and Our Future"
  },
  "2030年すべてが加速する未来に備える投資法": {
    "kind": "translated",
    "en": "Investing for 2030, When Everything Accelerates"
  },
  "１３歳からの地政学": {
    "kind": "translated",
    "en": "Geopolitics for 13-Year-Olds"
  },
  "ビジュアル版　経済・戦争・宗教から見る教養の世界史": {
    "kind": "translated",
    "en": "A Visual World History Through Economics, War, and Religion"
  },
  "すみません、金利ってなんですか？": {
    "kind": "translated",
    "en": "Sorry, What Exactly Is an Interest Rate?"
  },
  "努力不要論": {
    "kind": "translated",
    "en": "Against Effort"
  },
  "グリーン・ジャイアント 脱炭素ビジネスが世界経済を動かす": {
    "kind": "translated",
    "en": "Green Giants: How Decarbonization Business Moves the World Economy"
  },
  "今さら聞けない! 政治のキホンが2時間で全部頭に入る": {
    "kind": "translated",
    "en": "The Basics of Politics in Two Hours"
  },
  "ジェイソン流お金の増やし方": {
    "kind": "translated",
    "en": "Jason's Way to Grow Your Money"
  },
  "起きてから寝るまで英語表現1000オフィス編": {
    "kind": "translated",
    "en": "1,000 English Expressions from Waking Up to Bedtime: Office Edition"
  },
  "ニュースの\"なぜ？\"は世界史に学べ　日本人が知らない100の疑問": {
    "kind": "translated",
    "en": "Learn the \"Why\" of the News from World History"
  },
  "科学者たちが語る食欲": {
    "kind": "original",
    "en": "Eat Like the Animals"
  },
  "世界を変えた10冊の本": {
    "kind": "translated",
    "en": "Ten Books That Changed the World"
  },
  "2025年を制覇する破壊的企業": {
    "kind": "translated",
    "en": "The Disruptive Companies That Will Dominate 2025"
  },
  "改訂第二版　起きてから寝るまで英単語帳": {
    "kind": "translated",
    "en": "English Vocabulary from Waking Up to Bedtime"
  },
  "知らないと損する　経済とおかねの超基本１年生": {
    "kind": "translated",
    "en": "Economics and Money Basics for First-Timers"
  },
  "起きてから寝るまで英語表現1000　海外旅行編": {
    "kind": "translated",
    "en": "1,000 English Expressions from Waking Up to Bedtime: Travel Edition"
  },
  "プロの思考整理術": {
    "kind": "translated",
    "en": "A Professional's Way to Organize Thinking"
  },
  "大富豪が実践しているお金の哲学": {
    "kind": "translated",
    "en": "The Philosophy of Money Practiced by the Super-Rich"
  },
  "最短の時間で最大の成果を手に入れる 超効率勉強法": {
    "kind": "translated",
    "en": "Super-Efficient Study: Maximum Results in Minimum Time"
  },
  "この社会で戦う君に「知の世界地図」をあげよう": {
    "kind": "translated",
    "en": "A World Map of Knowledge for You Who Fight in This Society"
  },
  "［図解］池上彰の　経済のニュースが面白いほどわかる本": {
    "kind": "translated",
    "en": "Ikegami Akira's Illustrated Guide to Economic News"
  },
  "世界史とつなげて学べ 超日本史 日本人を覚醒させる教科書が教えない歴史": {
    "kind": "translated",
    "en": "Super Japanese History, Linked to World History"
  },
  "進化のからくり　現代のダーウィンたちの物語": {
    "kind": "translated",
    "en": "The Mechanisms of Evolution: Stories of Today's Darwins"
  },
  "イラスト＆図解 知識ゼロでも楽しく読める！ たんぱく質のしくみ": {
    "kind": "translated",
    "en": "How Proteins Work, Illustrated"
  },
  "「具体⇄抽象」トレーニング 思考力が飛躍的にアップする29問": {
    "kind": "translated",
    "en": "Concrete ⇄ Abstract Training: 29 Problems to Boost Your Thinking"
  },
  "学び直し高校物理　挻折者のための超入門": {
    "kind": "translated",
    "en": "Relearning High School Physics: A Super Introduction for Those Who Gave Up"
  },
  "PLURALITY": {
    "kind": "original",
    "en": "Plurality"
  },
  "外資系コンサルが教えるプロジェクトマネジメント": {
    "kind": "translated",
    "en": "Project Management Taught by a Consultant"
  },
  "「腸と脳」の科学　脳と体を整える、腸の知られざるはたらき": {
    "kind": "translated",
    "en": "The Science of the Gut and the Brain"
  },
  "外資系コンサルが教える 読書を仕事につなげる技術": {
    "kind": "translated",
    "en": "Turning Reading into Work, Taught by a Consultant"
  },
  "筋肥大の3原理・5原則: 筋肥大に、裏ワザはない。": {
    "kind": "translated",
    "en": "Three Principles and Five Rules of Muscle Growth"
  },
  "植物たちに心はあるのか": {
    "kind": "translated",
    "en": "Do Plants Have Minds?"
  },
  "脳の闇": {
    "kind": "translated",
    "en": "The Dark Side of the Brain"
  },
  "脳は耳で感動する": {
    "kind": "translated",
    "en": "The Brain Is Moved Through the Ears"
  },
  "自分とか、ないから。教養としての東洋哲学": {
    "kind": "translated",
    "en": "There Is No Self: Eastern Philosophy as a Liberal Art"
  },
  "１分で話せ 世界のトップが絶賛した大事なことだけシンプルに伝える技術": {
    "kind": "translated",
    "en": "Say It in One Minute"
  },
  "図解 PFCバランス超入門/健康、ダイエット、筋トレの超基本": {
    "kind": "translated",
    "en": "An Illustrated Introduction to PFC Balance"
  },
  "進化しすぎた脳": {
    "kind": "translated",
    "en": "The Brain That Evolved Too Far"
  },
  "脳を司る「脳」　最新研究で見えてきた、驚くべき脳のはたらき": {
    "kind": "translated",
    "en": "The Brain That Governs the Brain"
  },
  "運動の神話　下": {
    "kind": "original",
    "en": "Exercised"
  },
  "生命とは何か: 物理的にみた生細胞": {
    "kind": "original",
    "en": "What Is Life?"
  },
  "本当に役立つ栄養学　肥満、病気、老化予防のカギとなる食べものの科学": {
    "kind": "translated",
    "en": "Truly Useful Nutrition: The Science of Food for Preventing Obesity, Disease, and Aging"
  },
  "睡眠の起源": {
    "kind": "translated",
    "en": "The Origin of Sleep"
  },
  "生物学的に、しょうがない！": {
    "kind": "translated",
    "en": "Biologically, It Can't Be Helped!"
  },
  "養老先生が人生考えます！": {
    "kind": "translated",
    "en": "Professor Yoro Thinks About Life"
  },
  "世界の「頭のいい人」がやっていることを1冊にまとめてみた": {
    "kind": "translated",
    "en": "Everything the World's Smartest People Do, in One Book"
  },
  "Algorithms to Live": {
    "kind": "english",
    "en": "Algorithms to Live By"
  },
  "落ち込まない 考えすぎない気持ちの整理術": {
    "kind": "translated",
    "en": "Sorting Out Your Feelings Without Getting Down or Overthinking"
  },
  "筋トレビジネスエリートがやっている最強の食べ方": {
    "kind": "translated",
    "en": "The Best Way to Eat, from Business Elites Who Lift"
  },
  "ゆかいな知性": {
    "kind": "translated",
    "en": "A Delightful Intellect"
  },
  "トイドクー問いから始まる読書ラジオー": {
    "kind": "translated",
    "en": "Toidoku: A Reading Radio That Starts with Questions"
  },
  "時間をかけて考える": {
    "kind": "translated",
    "en": "Taking Time to Think"
  },
  "「複雑系」入門　カオス、フラクタルから生命の謎まで": {
    "kind": "translated",
    "en": "Introduction to Complex Systems: From Chaos and Fractals to the Mystery of Life"
  },
  "ゼロからつくるビジネスモデル": {
    "kind": "translated",
    "en": "Building a Business Model from Zero"
  },
  "フルライフ 今日の仕事と 10 年先の目標と 100 年の人生をつなぐ時間戦略": {
    "kind": "translated",
    "en": "Full Life: A Time Strategy Linking Today's Work, 10-Year Goals, and a 100-Year Life"
  },
  "人類と気候の10万年史": {
    "kind": "translated",
    "en": "100,000 Years of Humans and Climate"
  },
  "ずっと受けたかったソフトウェアエンジニアリングの新人研修 第3版": {
    "kind": "translated",
    "en": "The Software Engineering Training I Always Wanted"
  },
  "疲れない脳をつくる生活習慣―働く人のためのマインドフルネス講座": {
    "kind": "translated",
    "en": "Habits for a Brain That Doesn't Tire: Mindfulness for Working People"
  },
  "ＡＩガバナンス入門──リスクマネジメントから社会設計まで": {
    "kind": "translated",
    "en": "Introduction to AI Governance: From Risk Management to Social Design"
  },
  "第14回 ウェルビーイング ～旅する博士と落語するアナウンサー～ EPISODE14": {
    "kind": "translated",
    "en": "Well-Being, Episode 14"
  },
  "思い通りに人を動かすヤバい話し方": {
    "kind": "translated",
    "en": "Outrageous Ways of Talking That Move People"
  },
  "土と生命の４６億年史　土と進化の謎に迫る": {
    "kind": "translated",
    "en": "4.6 Billion Years of Soil and Life"
  },
  "頭のいい人が話す前に考えていること": {
    "kind": "translated",
    "en": "What Smart People Think Before They Speak"
  },
  "データ思考入門": {
    "kind": "translated",
    "en": "Introduction to Data Thinking"
  },
  "自分を傷つけずにはいられない　自傷から回復するためのヒント": {
    "kind": "translated",
    "en": "Unable to Stop Hurting Myself: Hints for Recovering from Self-Harm"
  },
  "瞬時に「言語化できる人」が、うまくいく。": {
    "kind": "translated",
    "en": "People Who Can Put Things into Words Instantly Succeed"
  },
  "決算書ナゾトキトレーニング 7つのストーリーで学ぶファイナンス入門": {
    "kind": "translated",
    "en": "Financial Statement Puzzle Training: Finance Through 7 Stories"
  },
  "銃・病原菌・鉄 上": {
    "kind": "original",
    "en": "Guns, Germs, and Steel"
  },
  "心の病気はどう治す？": {
    "kind": "translated",
    "en": "How Are Mental Illnesses Treated?"
  },
  "世界は贈与でできている　資本主義の「すきま」を埋める倫理学": {
    "kind": "translated",
    "en": "The World Is Made of Gifts: An Ethics for the Gaps in Capitalism"
  },
  "[第4弾] 世界のエリートが学んでいる 教養書必読100冊を1冊にまとめてみた": {
    "kind": "translated",
    "en": "100 Essential Books of the World's Elite, in One Book"
  },
  "情報を正しく選択するための認知バイアス事典": {
    "kind": "translated",
    "en": "A Dictionary of Cognitive Biases"
  },
  "新しい階級社会　最新データが明かす〈格差拡大の果て〉": {
    "kind": "translated",
    "en": "The New Class Society"
  },
  "地球の中身 何があるのか、何が起きているのか": {
    "kind": "translated",
    "en": "Inside the Earth: What Is There and What Is Happening"
  },
  "新版　科学がつきとめた「運のいい人」": {
    "kind": "translated",
    "en": "Lucky People, as Science Found Them (New Edition)"
  },
  "ルポ 人が減る社会で起こること": {
    "kind": "translated",
    "en": "What Happens in a Shrinking Society"
  },
  "ＡＩを生んだ１００のＳＦ": {
    "kind": "translated",
    "en": "100 Science Fiction Works That Gave Birth to AI"
  },
  "朗読街道(142)日本人の自然観": {
    "kind": "translated",
    "en": "The Japanese View of Nature"
  },
  "庭の話": {
    "kind": "translated",
    "en": "On Gardens"
  },
  "現代語訳 風姿花伝": {
    "kind": "translated",
    "en": "Fushikaden, in Modern Japanese"
  },
  "多様性の科学 画一的で凋落する組織、複数の視点で問題を解決する組織": {
    "kind": "original",
    "en": "Rebel Ideas"
  },
  "認知バイアス　心に潜むふしぎな働き": {
    "kind": "translated",
    "en": "Cognitive Bias: The Strange Workings Hidden in the Mind"
  },
  "ビジネスモデルの教科書": {
    "kind": "translated",
    "en": "The Business Model Textbook"
  },
  "なぜ重力は存在するのか　世界の「解像度」を上げる物理学超入門": {
    "kind": "translated",
    "en": "Why Does Gravity Exist?"
  },
  "自律神経の科学　「身体が整う」とはどういうことか": {
    "kind": "translated",
    "en": "The Science of the Autonomic Nervous System"
  },
  "あなたという習慣を断つ ― 脳科学が教える新しい自分になる方法": {
    "kind": "original",
    "en": "Breaking the Habit of Being Yourself"
  },
  "陰翳礼讃": {
    "kind": "english-edition",
    "en": "In Praise of Shadows"
  },
  "どう生きるか つらかったときの話をしよう 自分らしく生きていくために必要な22のこと": {
    "kind": "translated",
    "en": "How to Live: When Times Were Hard"
  },
  "アースダイバー　神社編": {
    "kind": "translated",
    "en": "Earth Diver: Shrines"
  },
  "日本とユダヤの古代史＆世界史": {
    "kind": "translated",
    "en": "Ancient and World History of Japan and the Jews"
  },
  "残り97%の脳の使い方【ポケット版】": {
    "kind": "translated",
    "en": "How to Use the Remaining 97% of Your Brain"
  },
  "センスの哲学": {
    "kind": "translated",
    "en": "The Philosophy of Sense"
  },
  "仕事はうかつに始めるな ―働く人のための集中力マネジメント講座": {
    "kind": "translated",
    "en": "Don't Start Work Carelessly: Focus Management for Working People"
  },
  "ウェルビーイング ～旅する博士と落語するアナウンサー～": {
    "kind": "translated",
    "en": "Well-Being"
  },
  "日本・中国の文様事典 みみずく アート シリーズ": {
    "kind": "translated",
    "en": "Dictionary of Japanese and Chinese Patterns"
  },
  "頭のよさとは何か": {
    "kind": "translated",
    "en": "What Is Intelligence?"
  },
  "「本当の教科書」シリーズ１―「脳科学／脳科学が教える日本社会で賢く生き残る方法」": {
    "kind": "translated",
    "en": "What Neuroscience Teaches About Surviving Smartly in Japanese Society"
  },
  "遊廓と日本人": {
    "kind": "translated",
    "en": "The Pleasure Quarters and the Japanese"
  },
  "森林ビジネス": {
    "kind": "translated",
    "en": "The Forest Business"
  },
  "人間の建設（新潮文庫）": {
    "kind": "translated",
    "en": "The Construction of the Human"
  },
  "慶應MCC夕学セレクション 「話が通じない人の思考」": {
    "kind": "translated",
    "en": "How People Who Can't Be Reached Think"
  },
  "Inspired (2nd Edition): How to Create Tech Products Customers Love": {
    "kind": "english",
    "en": "Inspired: How to Create Tech Products Customers Love"
  },
  "茶の本(和文・英文セット)": {
    "kind": "original",
    "en": "The Book of Tea"
  },
  "経理以外の人のための日本一やさしくて使える会計の本 (ディスカヴァー携書)": {
    "kind": "translated",
    "en": "The Easiest, Most Useful Accounting Book for Non-Accountants"
  },
  "新版　人は、なぜ他人を許せないのか？": {
    "kind": "translated",
    "en": "Why Can't People Forgive Others? (New Edition)"
  },
  "入門 シュンペーター": {
    "kind": "translated",
    "en": "Introduction to Schumpeter"
  },
  "女性脳の特性と行動": {
    "kind": "original",
    "en": "The Female Brain"
  },
  "感情に振り回されないレッスン": {
    "kind": "translated",
    "en": "Lessons for Not Being Ruled by Emotions"
  },
  "脳はどこまでコントロールできるか?": {
    "kind": "translated",
    "en": "How Far Can We Control the Brain?"
  },
  "日本文化の核心　「ジャパン・スタイル」を読み解く": {
    "kind": "translated",
    "en": "The Core of Japanese Culture: Reading \"Japan Style\""
  },
  "今週のスゴい人（2011年12月　エンジェル投資家・瀧本哲史） 新刊ラジオ第2部プレミアム": {
    "kind": "translated",
    "en": "This Week's Remarkable Person: Angel Investor Takimoto Tetsufumi"
  },
  "頭に来てもアホとは戦うな! 人間関係を思い通りにし、最高のパフォーマンスを実現する方法": {
    "kind": "translated",
    "en": "Don't Fight Fools, Even When You're Angry"
  },
  "世界観をつくる 「感性×知性」の仕事術": {
    "kind": "translated",
    "en": "Building a Worldview: Work at the Intersection of Sensibility and Intellect"
  },
  "みんなの高校地学　おもしろくて役に立つ、地球と宇宙の全常識": {
    "kind": "translated",
    "en": "High School Earth Science for Everyone"
  },
  "クリティカル・ビジネス・パラダイム：社会運動とビジネスの交わるところ": {
    "kind": "translated",
    "en": "The Critical Business Paradigm: Where Social Movements Meet Business"
  },
  "キレる！": {
    "kind": "translated",
    "en": "Snapping!"
  },
  "失敗の科学 失敗から学習する組織、学習できない組織": {
    "kind": "original",
    "en": "Black Box Thinking"
  },
  "48 Laws of Power": {
    "kind": "english",
    "en": "The 48 Laws of Power"
  },
  // The merged titles (SAME_BOOK in books.ts): the tree is shown under the shorter title, so the English line must be keyed by it too
  "UIデザインの教科書 [新版]": {
    "kind": "translated",
    "en": "The UI Design Textbook: Interface Design for the Multi-Device Era"
  },
  "オブジェクト指向UIデザイン": {
    "kind": "translated",
    "en": "Object-Oriented UI Design: Principles of Usable Software"
  },
  "未来を築くデザインの思想": {
    "kind": "translated",
    "en": "Design Thinking for the Future: 24 Texts Toward Post-Human-Centered Design"
  },
  "夢を叶えるために脳はある": {
    "kind": "translated",
    "en": "The Brain Exists to Make Dreams Come True: Talking with High School Students About the Brain"
  },
  "データ視覚化の人類史": {
    "kind": "original",
    "en": "A History of Data Visualization and Graphic Communication"
  },
  "コンサル一年目が学ぶこと": {
    "kind": "translated",
    "en": "What First-Year Consultants Learn"
  },
  "反応しない練習": {
    "kind": "translated",
    "en": "The Practice of Not Reacting: The Buddha's Rational Way of Thinking"
  },
  "The Elements of User Experience": {
    "kind": "original",
    "en": "The Elements of User Experience"
  }
};

/** the English line for a book: keyed by its shown title, or by any title it was entered under (merging and tidying change the shown title) */
export function enTitleFor(b: { title: string; aliases?: string[] }) {
  return EN_TITLES[b.title] ?? (b.aliases ?? []).map((a) => EN_TITLES[a]).find(Boolean);
}

const JAPANESE = /[぀-ヿ㐀-鿿＀-￯]/;

/**
 * What a tooltip or list shows for a book's title (owner 12-16: 同じタイトルが2回表示なの？).
 * - A title already in English shows its clean English title once ("First Edition", "(English Edition)"
 *   and other Amazon text gone), with no second line.
 * - A Japanese title on /en shows the English title on a second line; "Original title" / "Published in
 *   English as" mark where it comes from, and our own translation has no label.
 * - A Japanese title that already contains its English title shows only the English part on /en.
 * - A Japanese title written in romaji keeps the entered text on /jp, and on /en shows the English line.
 */
export function titleLines(b: { title: string; aliases?: string[] }, en: boolean): { main: string; sub?: string; label?: string } {
  const t = enTitleFor(b);
  if (!t?.en) return { main: b.title };
  if (!JAPANESE.test(b.title) && t.kind !== 'translated') return { main: t.en };
  if (!en) return { main: b.title };
  // a Japanese title that already carries its English title: /en shows the English part once
  if (b.title.toLowerCase().includes(t.en.toLowerCase())) return { main: t.en };
  const label = t.kind === 'original' ? 'Original title' : t.kind === 'english-edition' ? 'Published in English as' : undefined;
  return { main: b.title, sub: t.en, label };
}
