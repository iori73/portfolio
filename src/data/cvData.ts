// CVデータの型定義
export interface CVData {
  personalInfo: {
    name: { en: string; jp: string };
    title: { en: string; jp: string };
    location: { en: string; jp: string };
    email: string;
    website?: string;
    summary: { en: string; jp: string };
    /**
     * Résumé-only opening. The site summary is a position statement; a résumé
     * is screened in about thirty seconds, so this one states scope instead.
     */
    resumeSummary?: { en: string; jp: string };
  };
  workExperience: WorkExperience[];
  education: Education[];
  skills: SkillCategory[];
  projects: Project[];
  certifications?: Certification[];
}

// 職歴内の1案件。閉じた状態では summary のみ、展開すると detail の各ブロックを表示する
export interface WorkProject {
  id: string;
  label: { en: string; jp: string }; // 業界ラベル（NDAのためクライアント実名は使わない）
  period: { start: string; end: string | 'Present' };
  summary: { en: string; jp: string };
  /**
   * One-line condensation for the résumé PDF, where a full summary does not fit.
   * Omit and the résumé falls back to the first sentence of `summary`.
   */
  resumeLine?: { en: string; jp: string };
  detail?: {
    context?: { en: string[]; jp: string[] }; // 背景・課題
    goal?: { en: string[]; jp: string[] }; // プロジェクトゴール
    role?: { en: string[]; jp: string[] }; // 役割（チーム・自分の持ち場・担当外）
    decisions?: { en: string[]; jp: string[] }; // 判断（選択肢・選んだもの・理由）
    deliverables?: { en: string[]; jp: string[] }; // 成果物
    outcome?: { en: string[]; jp: string[] }; // アウトカム
  };
}

export interface WorkExperience {
  id: string;
  company: { en: string; jp: string };
  position: { en: string; jp: string };
  employmentType?: { en: string; jp: string }; // インターン等。正社員は未指定
  location: { en: string; jp: string };
  startDate: string; // "2024-01"
  endDate: string | 'Present'; // "2024-12" or "Present"
  summary: { en: string; jp: string };
  projects?: WorkProject[];
  technologies?: string[];
}

export interface Education {
  id: string;
  institution: { en: string; jp: string };
  degree: { en: string; jp: string };
  field: { en: string; jp: string };
  startDate: string;
  endDate: string | 'Present';
  description?: { en: string; jp: string };
}

export interface SkillCategory {
  category: { en: string; jp: string };
  /** Localised: the JP 職務経歴書 should not carry English skill names. */
  items: { en: string; jp: string }[];
}

export interface Project {
  id: string;
  title: { en: string; jp: string };
  description: { en: string; jp: string };
  period: { en: string; jp: string };
  technologies?: string[];
  link?: string;
  /** true にすると /cv のプロジェクト一覧から除外される（データは残す） */
  hidden?: boolean;
}

export interface Certification {
  id: string;
  name: { en: string; jp: string };
  issuer: { en: string; jp: string };
  date: string;
  link?: string;
}

export const cvData: CVData = {
  personalInfo: {
    name: { en: 'Iori Kawano', jp: '河野いおり' },
    title: {
      en: 'UI/UX Designer',
      jp: 'UI/UXデザイナー',
    },
    location: { en: 'Tokyo, Japan', jp: '東京都' },
    email: 'iorikawano.design@gmail.com',
    website: 'https://iori-kawano.vercel.app',
    summary: {
      en: 'AI has made iteration fast. It has not made the two ends easier: deciding what is worth making in the first place, and the craft at the end that determines whether it holds up. Those ends, and how the result is actually experienced, are where I put most of my energy. I currently design digital services across a range of industries, along with the tooling that supports how they are run.',
      jp: 'AIによって反復は速くなりました。一方で、何をつくる価値があるのかを決める最初の部分と、それが本当に成立するかを決める最後のクラフトは簡単にはなっていません。この両端と、それを人がどう体験するかに最もエネルギーを注いでいます。現在は様々な領域のデジタルサービスのデザインと、その運用を支えるツールを設計しています。',
    },
    resumeSummary: {
      en: 'UI/UX designer who reads the unspoken context behind user behavior and the environment of use, and designs down to the detail. Bilingual in Japanese and English.',
      jp: 'ユーザーの行動や関心が無意識に生まれる背景と、使う環境を読み取り、細部まで設計する UI/UX デザイナー。日英バイリンガル。',
    },
  },
  workExperience: [
    {
      id: 'work-accenture-song',
      company: {
        en: 'Accenture Song',
        jp: 'アクセンチュア・ソング',
      },
      position: {
        en: 'UI/UX Designer',
        jp: 'UI/UXデザイナー',
      },
      location: { en: 'Tokyo, Japan', jp: '東京都' },
      startDate: '2025-12',
      endDate: 'Present',
      summary: {
        en: 'Design systems, proposals, UI design, and user research support across six industries.',
        jp: '航空、教育、小売、金融、交通、エンターテインメントの各領域で、デザインシステム、提案、UI設計、調査の支援に従事。',
      },
      projects: [
        {
          id: 'acn-entertainment-electronics',
          label: { en: 'Entertainment / Electronics', jp: 'エンターテインメント・電機' },
          period: { start: '2026-11', end: '2026-11' },
          summary: {
            en: "Supported user research for a staged renewal of an entertainment and electronics company's corporate site, testing how a new design is received. Took notes and wrote bilingual (JA/EN) interview summaries for six remote depth interviews, and standardized the interview board. On my own initiative, also proposed an anonymization workflow that replaces names before anyone reads a log.",
            jp: '大手エンターテインメント・電機メーカーのコーポレートサイトの段階リニューアルに向けた、新デザインの受容を確かめるユーザー調査を支援。リモートで行った6名（日英）のデプスインタビューで、ノートテイクと日英のインタビュー要旨の作成を担当し、インタビューボードの標準化を担当。個人の発案として、氏名をログの段階で置換する匿名化の手順も提案した。',
          },
          resumeLine: {
            en: 'Took notes and wrote bilingual summaries for six remote depth interviews.',
            jp: 'コーポレートサイトのリニューアルに向けたユーザー調査を支援。リモートインタビュー6名のノートテイクと日英の要旨を担当し、インタビューボードを標準化し、個人の発案として匿名化の手順を提案。',
          },
          detail: {
            context: {
              en: ['A test of how a new design for the corporate site is received: remote depth interviews with six participants in Japanese and English, 60 minutes each, over three days, after two dry runs.'],
              jp: ['コーポレートサイトの新デザインの受容を確かめる調査。リモートのデプスインタビューを6名（日英、1名60分、実査3日間）に実施し、事前にドライランを2回行った。'],
            },
            role: {
              en: [
                'Main note-taker in a team with an interviewer (a senior researcher) and a second note-taker; wrote the bilingual summaries for all six participants.',
                'Study design, script, moderation, and the final report were outside my role; I assisted with synthesis.',
              ],
              jp: [
                'インタビュアー（社内のリサーチ担当の先輩）、サブのノートテイクとのチームで、メインのノートテイクと、6名分の日英の要旨の作成を担当。',
                '調査設計・台本・進行・最終レポートは担当外。シンセサイズは補助。',
              ],
            },
            decisions: {
              en: [
                'Built a FigJam board from the interview script for live sticky-note transcription, designed around efficiency, comfort and visual flow; each note was written to make sense on its own.',
                'In the summaries, added what transcripts and interpretation miss: pauses, likes and dislikes heard in tone, and English-Japanese nuance.',
                'On my own initiative, proposed replacing participant names with codes before anyone reads a log, and reading it only after confirming none remained.',
              ],
              jp: [
                '台本（Excel）から、付箋でリアルタイムに書き起こしやすいFigJamボードを作成。作業効率・快適性・視線誘導に配慮し、付箋は1枚で意味が通る単位で書いた。',
                '要旨には、文字起こしや通訳で拾いきれない、発言の間や声のトーンから読み取れる好悪、日英で伝わりきらないニュアンスを補足した。',
                '個人の発案として、ログを読む前に氏名をコードに置換し、残りが0件になったことを確かめてから読む手順を提案した。',
              ],
            },
            outcome: {
              en: ['Bilingual summaries for all six participants (about 270 questions and follow-ups, roughly 30,000 characters of answers), handed over with the final report. My assignment ended after fieldwork.'],
              jp: ['6名分の日英の要旨（設問・追加質問で約270、回答約3万字）を作成し、最終レポートとセットで渡す形にした。担当は実査の後で終了。'],
            },
          },
        },
        {
          id: 'acn-transportation',
          label: { en: 'Transportation', jp: '交通' },
          period: { start: '2026-08', end: '2026-09' },
          summary: {
            en: "Worked on a proposal for a transport operator's app redesign as the UI/UX designer in an eight-person team: current-state analysis, competitor evaluation, and concept direction, plus the UI design of the proposed screens (current and improved).",
            jp: '交通事業者のアプリ刷新の提案コンペに、8名のチームのUI/UXデザイナーとして参画。現状分析、競合評価、コンセプト方向性の実務に加え、提案する画面（現状と改善後）のUIデザインを担当。',
          },
          resumeLine: {
            en: 'Scored five competitor apps and designed the proposed screens for an app-redesign pitch.',
            jp: 'アプリ刷新の提案で、競合5アプリの7観点での評価と、提案する画面（現状と改善後）のUIデザインを担当。',
          },
          detail: {
            context: {
              en: ['The app covered the basics, but UI/UX complaints were driving users away. The client wanted a redesign that looked ahead to urban MaaS and multilingual use by overseas visitors.'],
              jp: ['UI/UXへの指摘が離脱の要因だった。都市型MaaSと訪日客の多言語対応を見据えた刷新。'],
            },
            role: {
              en: ['One of eight (seven in-house plus a client contact), and the only UI designer. Hands-on in current-state analysis (VoC and analytics), competitor evaluation, where I was the lead author, concept direction, and the UI design of the proposed screens; not involved in estimates or phasing.'],
              jp: ['社内7名とクライアント窓口1名のチームで、UIデザイナーは1名。現状分析（VoC・アクセス解析）、競合評価、コンセプト方向性の実務と、提案する画面のUIデザインを担当し、競合評価は筆頭。見積もりとフェーズ設計は担当外。'],
            },
            decisions: {
              en: [
                'Two of the five apps could not be tested on a device from Japan because of regional limits. Rather than force one method on all five, I evaluated those two from reference material and labelled every score as hands-on or desk-based.',
                'Structured the screen architecture (current and improved) from hands-on use of the app, and designed the UI of the proposed screens on that structure.',
              ],
              jp: [
                '5アプリのうち2つは、地域の制限で日本からは実機で評価できなかった。全アプリを同じ方法でそろえる案を捨て、2つは資料の参照による評価に切り替え、評価の種別（実機／机上）を明記した。',
                '実機での観察から画面構成（現状と改善後）を構造化し、提案する画面のUIをデザイン。',
              ],
            },
            outcome: {
              en: ['The proposal was submitted at the end of August. In September I walked the presenter through the scoring question by question and prepared the presentation version.'],
              jp: ['提案書は8月末に提出。9月は、登壇者への採点根拠の説明（一問一答）と、提示用の提案書を担当。'],
            },
          },
        },
        {
          id: 'acn-retail',
          label: { en: 'Retail', jp: '小売' },
          period: { start: '2026-06', end: '2026-06' },
          summary: {
            en: 'Led the UI/UX mockups for a premium area-app concept for affluent inbound visitors: area switching by location in multiple languages, and a card-based flow to book high-end restaurants beyond the stores themselves. Consolidated scattered screens into 32, ordered by the experience flow, in about a week.',
            jp: '訪日外国人の富裕層向けプレミアム体験アプリのコンセプト案で、UI/UXモックを主担当。位置情報と多言語でのエリア切り替えと、レストラン予約の導線を設計し、約1週間で32画面に集約。',
          },
          resumeLine: {
            en: 'Led the UI/UX mockups of a premium inbound-visitor area app, in 32 screens.',
            jp: '訪日客向けプレミアム体験アプリのコンセプト案で、UI/UXモックを主担当し、32画面に集約。',
          },
          detail: {
            decisions: {
              en: [
                'Decided on a manual check-in flow, showing the member card, rather than an automatic notification.',
                'Rebound colors to theme variables instead of setting them per screen, and aligned five main screens to the home screen, so they follow all six theme modes.',
                'Swapped in real stores from the target area instead of reusing ones from another area, labelled as illustrative because no partnership had been confirmed.',
              ],
              jp: [
                'チェックインは、自動の通知ではなく、会員証を提示する手動のフローに確定。',
                '配色をテーマ変数に再バインドし、主要5画面をホーム基準でそろえ、6モードに追従させた。',
                '別地域の店舗の流用をやめ、対象エリアの実在の店舗に差し替えた。提携は未確認のため「イメージ」と明記。',
              ],
            },
            outcome: {
              en: ['The main screens were approved in review, and the final version was used in an executive briefing.'],
              jp: ['レビューで主要画面が承認され、最終版は役員報告の資料として使われた。'],
            },
          },
        },
        {
          id: 'acn-finance',
          label: { en: 'Finance', jp: '金融' },
          period: { start: '2026-05', end: '2026-06' },
          summary: {
            en: "Joined a bank's procedures app on a spot basis: options for its procedure-selection home, the app's face, and the final design deck. The screens hold up in both Japanese and Myanmar, whose text runs much longer, as one part of the work.",
            jp: '銀行の窓口の手続きをアプリで完結させるサービスに、スポットで参加。手続き選択ホームのバリエーションと最終デザイン資料を担当。日本語と、文字量の多いミャンマー語の両方で成立する画面にした（多言語対応は全体の一部）。',
          },
          resumeLine: {
            en: "Joined a bank's procedures app on a spot basis: home-screen options and the final design deck.",
            jp: '銀行の手続きアプリにスポットで参加し、手続き選択ホームの3案と最終デザイン資料を担当。',
          },
          detail: {
            context: {
              en: ['A next-release update to an app that lets customers complete branch procedures on their phone: a better procedure-selection home and icons for new procedures.'],
              jp: ['窓口の手続きをアプリで完結させるサービスの、次期リリースに向けた更新。手続き選択ホームの改善と、新しい手続きのアイコンの追加。'],
            },
            role: {
              en: ['The only designer, for about a month, working with a designer-manager in the in-house experience team and a client operations lead. Owned the icon, the home layout options, the multilingual layout, and the component clean-up.'],
              jp: ['デザイナーは1名、期間は約1か月。社内のデザイナー兼マネージャーが窓口。アイコン、ホームのレイアウト案、多言語に対応する可変レイアウト、コンポーネントの整理を担当。'],
            },
            decisions: {
              en: [
                'Presented three home layouts (category headings, a compact two-column grid, a flat main-plus-sub list), compared on the current menu height and how much shows on one screen. After an internal check and two client reviews, the client and the team chose the two-column grid.',
                'Myanmar runs up to about twice as long, wrapping headings and buttons to two or three lines. Instead of waiting for final copy, I fixed a wrap-tolerant structure first, so copy could be finalized as late as just before development.',
              ],
              jp: [
                'ホームは、カテゴリ見出し型・2カラムのコンパクト型・メイン＋サブのフラット型の3案を、現状のメニューの高さと1画面で見える範囲で比べて提示。社内確認と検討会2回を経て、クライアントと窓口が2カラム型に決めた。',
                'ミャンマー語は文字量が最大で約2倍になり、見出しとボタンが2〜3行に折り返す。文言の確定を待たず、折り返しを前提にした可変の構造を先に固め、文言の確定を開発の直前まで遅らせられるようにした。',
              ],
            },
            outcome: {
              en: ['Final designs delivered. In Myanmar the screen grows from 1496px to 1629px tall with the same structure; the new icon is applied across 11 frames.'],
              jp: ['最終版のデザインを納品。ミャンマー語では画面の高さが1496pxから1629pxに伸びるが、同じ構造のまま成立。アイコンは11フレームに適用。'],
            },
          },
        },
        {
          id: 'acn-finance-proposal',
          label: { en: 'Finance', jp: '金融' },
          period: { start: '2026-05', end: '2026-05' },
          summary: {
            en: "Worked closely with a senior designer as the main UI designer on a bank's website redesign proposal: top-page options for desktop and mobile, the mobile global navigation, the account-opening flow, and an AI chat screen, built with reference to the existing design system. Also produced the proposal deck in PowerPoint.",
            jp: '銀行のWebサイトの新デザイン提案で、先輩のデザイナーと協働しUIデザインの主担当。PC・SPのトップ、SPのグローバルナビ、口座開設、AIチャットの画面と、提案書（PowerPoint）を作成。',
          },
          resumeLine: {
            en: 'Main UI designer, with a senior designer, on a bank website proposal; built the deck.',
            jp: '銀行のWebサイトの提案で、先輩と協働しUIデザインの主担当。トップ、ナビ、口座開設、AIチャットの画面と提案書を作成。',
          },
          detail: {
            decisions: {
              en: [
                'Designed the mobile global navigation with first- and second-level expansion, and the account-opening flow (desktop, option B).',
                'Built the proposal visuals with reference to the existing design system.',
              ],
              jp: [
                'スマホのグローバルナビ（第1・第2階層の展開）と、口座開設（PC・B案）のUIを作成。',
                '既存のデザインシステムを参照して、提案用のビジュアルを制作。',
              ],
            },
          },
        },
        {
          id: 'acn-retail-ec',
          label: { en: 'Retail', jp: '小売' },
          period: { start: '2026-04', end: '2026-05' },
          summary: {
            en: 'Designed one of three concepts in an e-commerce proposal for an electronics retailer: every mobile screen of the concept (home, AI chat, listings, product detail, family sharing), its UI copy, and the prototype, through to the client presentation in about three weeks.',
            jp: '家電量販店のEC刷新提案で、3案のうちB案（独自のEC体験）を担当。SP版の全画面（トップ、AIチャット、商品一覧・詳細、家族共有）、UIコピー、プロトタイプを、約3週間でクライアントへのプレゼンまで仕上げた。',
          },
          resumeLine: {
            en: 'Designed every mobile screen and the prototype of one of three e-commerce pitch concepts.',
            jp: '家電量販店のEC提案で、3案のうち1案のSP版の全画面とプロトタイプを担当。',
          },
          detail: {
            role: {
              en: ['A team of three with the project lead and another designer. The concept started from a colleague’s prototype that I was asked to rebuild in Figma and raise in quality.'],
              jp: ['プロジェクトリーダー、社内の別デザイナーとの3名。B案は、同僚の作ったプロトタイプをFigmaに移して品質を上げる依頼から始まった。'],
            },
            decisions: {
              en: [
                'Tied seven features into one purchase flow (smart filter, AI spec advice, after-sales, family sharing, live information, purchase) so the store’s strength in face-to-face advice carries over online.',
                'The filter sorts by living conditions (room size, housing type, sunlight); avoided dark patterns by removing the price-drop alert button and banning pressure copy.',
              ],
              jp: [
                '7つの機能を、スマートフィルター → AIでのスペック相談 → アフターサポートの提示 → 家族共有 → リアルタイム情報 → 購入、という一本の購買フローにまとめた。店頭の接客の強みをECで再現するため。',
                'フィルターは「暮らしの条件」（部屋の広さ・住まいの種類・日当たり）で並び替える形にし、ダークパターン（価格下落通知ボタン、煽り文言）は外した。',
              ],
            },
            outcome: {
              en: ['Applied all ten fixes from the final internal review the same day; the proposal, prototype, and client presentation were all completed.'],
              jp: ['最終の社内レビューで出た修正10件を当日中に反映し、提案書・プロトタイプの提出とクライアントへのプレゼンまで完了。'],
            },
          },
        },
        {
          id: 'acn-retail-ai-chat',
          label: { en: 'Retail', jp: '小売' },
          period: { start: '2026-04', end: '2026-04' },
          summary: {
            en: "Created the AI chat UI (messenger-style chat) for a department store's OMO × AI proposal deck: seven wireframes, the later screens following the deck's flow, and the wireframe specification.",
            jp: '百貨店のOMO×AIの提案資料で、メッセンジャー風のAIチャットUIのワイヤー7画面と仕様書を作成。',
          },
          resumeLine: {
            en: "Created seven AI chat wireframes for a department store's OMO × AI proposal.",
            jp: '百貨店のOMO×AIの提案で、AIチャットUIのワイヤー7画面を制作。',
          },
        },
        {
          id: 'acn-university',
          label: { en: 'University', jp: '大学' },
          period: { start: '2026-04', end: '2026-04' },
          summary: {
            en: "Built the prototype of a university alumni app meant to grow annual giving ahead of the university's 150th anniversary, leading the Figma mockups in a team of six across four organizations: seven screens from onboarding to completing a donation program, two prototypes, and two demo videos, informed by a survey of 118 alumni.",
            jp: '大学の創立150周年に向け、年間寄付を伸ばす卒業生向けアプリのプロトタイプを制作。4組織6名のチームでFigmaモックを主担当し、7画面、プロトタイプ2本、デモ動画2本を作成。118名の卒業生アンケートを設計に反映。',
          },
          resumeLine: {
            en: 'Led the mockups for an alumni app pitch: seven screens, two prototypes, two demo videos.',
            jp: '校友向けアプリの提案でFigmaモックを主担当し、7画面、プロトタイプ2本、デモ動画2本を約2.5週間で制作。',
          },
          detail: {
            role: {
              en: ['A team of six across four organizations. The other UI/UX designer reviewed the mockups and set the layer structure; the service designer checked object definitions and the card color rules.'],
              jp: ['4組織6名のチーム。もう1名のUI/UX担当がモックのレビューとレイヤー整理の指示を、サービスデザイン担当がオブジェクト定義とカードの色の方針の確認を担った。'],
            },
            decisions: {
              en: [
                'Kept the word "donation" off the home screen, putting programs to take part in at the top and community below, after the project lead’s feedback that leading with donation puts people off. Removed a support banner that duplicated a route.',
                'Gave items their own section instead of folding them into a program, as the service designer confirmed per-item screens were more appealing.',
                'Built the design system with 12 semantic colors and 176 variable bindings.',
              ],
              jp: [
                'ホームには「寄付」という語を出さず、体験（プログラム）を上段、交流を下段に置いた。寄付を前面に出すと冷める、というPLのフィードバックによる。動線が重なる「応援しましょう」バナーは削除。',
                'アイテムはプログラムに含めず、独立したセクションにした。商品ごとに見られるほうが魅力的、というサービスデザイン担当の確認から。',
                'セマンティックカラー12色と176の変数バインディングで、デザインシステムを構築。',
              ],
            },
          },
        },
        {
          id: 'acn-airline',
          label: { en: 'Airline', jp: '航空' },
          period: { start: '2025-12', end: '2026-03' },
          summary: {
            en: "Joined an airline's multi-platform design system mid-project. Took on most of the UI kit file, customizing a licensed shadcn kit to the airline's look starting from the tokens (color, typography, spacing), with frequent feedback from a senior designer. In the booking flow, designed the components that make up the screens (such as the flight and fare list) and the home and passenger-details screens for desktop and mobile; the senior designer finalized each screen's overall composition. Also designed the app's home screen UI, a mobile demo screen and UI options for concept review, and built a shared input component.",
            jp: '航空会社のデザインシステム構築に途中から参画。既製のUIキット（shadcn）を複製し、トークンの作成から航空会社の見た目に合わせるUIキットのファイルを、先輩のフィードバックを受けながら主に担当。予約フローの部品（便・運賃の一覧など）と、トップ・搭乗者情報入力画面のPC・SPをデザイン（画面全体の構成は先輩が確定）。ほかに、アプリのホーム画面、検討用のデモ画面とUI案、共通の入力部品を制作。',
          },
          resumeLine: {
            en: 'Customized a shadcn UI kit from the tokens up for an airline design system; designed booking and app screens.',
            jp: '航空会社のデザインシステムで、既製のUIキットをトークンの作成からカスタマイズし、予約フローとアプリのホーム画面、共通の入力部品をデザイン。',
          },
        },
      ],
      technologies: ['Figma', 'Design Systems', 'Design Tokens'],
    },
    {
      id: 'work-yumemi',
      company: {
        en: 'YUMEMI Inc.',
        jp: '株式会社ゆめみ',
      },
      position: {
        en: 'UI/UX Designer',
        jp: 'UI/UXデザイナー',
      },
      location: { en: 'Tokyo, Japan', jp: '東京都' },
      startDate: '2025-04',
      endDate: '2025-11',
      summary: {
        en: 'Joined full-time after graduating; moved to Accenture Song in the December 2025 merger.',
        jp: '大学卒業後、正社員として参画。2025年12月、アクセンチュアとの統合に伴いアクセンチュア・ソングへ移り、継続中の案件はそのまま担当。',
      },
      projects: [
        {
          id: 'yumemi-voice-push-2',
          label: { en: 'Consumer Electronics', jp: '大手電機' },
          // Continued past the December 2025 merger into Accenture Song.
          period: { start: '2025-06', end: '2026-01' },
          summary: {
            en: 'Designed the UI for a smart-home voice push-notification service across two tracks (in-house hub + third-party speaker setup). Validated a character-count-aware responsive text system with HTML prototypes.',
            jp: 'スマートホーム音声プッシュ通知のUIを2トラック（自社ハブ＋他社スピーカー設定）で設計。文字数対応のレスポンシブ設計をHTMLプロトで検証。',
          },
          resumeLine: {
            en: 'Designed the UI for a smart-home voice push-notification service across two tracks.',
            jp: 'スマートホーム音声プッシュ通知のUIを2トラックで設計。',
          },
        },
        {
          id: 'yumemi-learning-platform',
          label: { en: 'Construction Tech', jp: '建築テック' },
          period: { start: '2025-03', end: '2025-07' },
          summary: {
            en: 'Contributed to the UI renewal of a video learning platform for skilled-trade workers in the housing construction industry, on a three-person design team. Owned the search, in-progress and review, e-learning, and shared loading screens, restructuring objects and actions to rebuild the information architecture, with gamification design, through successive client reviews.',
            jp: '住宅建設業界の技能職（職人）向け動画学習プラットフォームのUIリニューアルに、3名のデザインチームで参画。OOUI手法とゲーミフィケーション設計を用い、検索・受講中/復習・eラーニング・汎用ローディングの各画面を、複数回のクライアントレビューを経て設計した。',
          },
          resumeLine: {
            en: 'Redesigned four screen types of a video-learning platform for construction trades, in a team of three.',
            jp: '職人向け動画学習プラットフォームのUIリニューアルに3名のチームで参画し、4種類の画面を設計。',
          },
          detail: {
            context: {
              en: [
                'A BtoB cloud video learning service for skilled-trade workers in the housing construction industry, sold primarily on corporate contracts.',
                'The existing UI was flagged for not turning learning into results, for creating friction for older tradespeople, and for lacking a structure that worked at the organization level.',
                'Learning progress could not be tracked systematically, making retention and motivation hard to sustain, against an industry backdrop of labor shortage and skill succession.',
              ],
              jp: [
                '住宅建設業界の技能職（職人）向けの、法人契約を主対象としたBtoBクラウド動画学習サービス。',
                '既存UIには「学びが成果につながらない」「年配の職人層がストレスを感じやすい」「組織的に使いやすい設計が不足している」という課題が指摘されていた。',
                '学習状況を体系的に管理できず、定着とモチベーション維持が難しい状態だった。背景には人材不足・技能伝承という業界特有の事情がある。',
              ],
            },
            goal: {
              en: [
                'Organize objects and actions, restructure the information architecture, and rebuild the main flows.',
                'Make learning progress visible and structured through curricula, badges, and team standings.',
                'Balance a modern feel with the flexibility and structure that corporate use demands.',
              ],
              jp: [
                'OOUI観点でオブジェクトとアクションを整理し、情報設計を再構成して主要フローのUIを刷新する。',
                '学習状況を「学習コース」「バッジ」「チーム対抗」といった仕組みで可視化・体系化する。',
                'モダンさと、法人利用に耐えうる柔軟性・体系性を両立させる。',
              ],
            },
            deliverables: {
              en: [
                'UX/UI improvement proposals and renewal designs, from wireframes through visual design.',
                'Moodboard, sitemap, and an object-and-action analysis board.',
                'New feature concepts: learning courses, badges and ranks, team standings, and playlists.',
                'An explicit out-of-scope definition (login/signup, corporate site top, contact, Q&A, manuals) to hold the scope steady.',
              ],
              jp: [
                'UX/UI改善策の抽出とリニューアルデザイン（ワイヤーフレーム〜ビジュアルデザイン）。',
                'ムードボード、サイトマップ、OOUI分析ボード。',
                '新機能の検討（学習コース、バッジ／ランク、チーム対抗、プレイリスト）。',
                'スコープを固定するための除外範囲の明示（ログイン／新規登録、総合サイトTOP、お問い合わせ、Q&A、操作マニュアル）。',
              ],
            },
            outcome: {
              en: [
                'Reorganizing screen granularity and transitions around objects and actions lowered the navigation load on the main flows.',
                'Fixing the scope up front kept review discussions from drifting and reduced rework.',
                'Established a rhythm with the client-side designer, agree then apply immediately, which shortened the UI update lead time.',
                'Turned the structuring method and the review criteria (information architecture, appropriateness of data representation) into a reusable process for later projects.',
              ],
              jp: [
                'OOUIに基づく画面粒度と遷移の整理で、主要フローのナビゲーション負荷を低減。',
                '除外範囲を明示してスコープを固定したことで、レビュー論点のブレを抑え手戻りを削減。',
                'クライアント側デザイナーと「合意→即反映」のループを確立し、UI更新のリードタイムを短縮。',
                'OOUIによる整理とレビュー観点（情報設計・データ表現の妥当性）を、次案件でも流用できるプロセスとして標準化。',
              ],
            },
          },
        },
      ],
      technologies: ['Figma', 'Design Systems', 'Information Architecture', 'Prototyping', 'Lottie'],
    },
    {
      id: 'work-yumemi-intern',
      company: {
        en: 'YUMEMI Inc.',
        jp: '株式会社ゆめみ',
      },
      position: {
        en: 'UI/UX Designer',
        jp: 'UI/UXデザイナー',
      },
      employmentType: {
        en: 'Internship',
        jp: 'インターン',
      },
      location: { en: 'Tokyo, Japan', jp: '東京都' },
      startDate: '2024-06',
      endDate: '2025-03',
      summary: {
        en: 'Joined as a design intern while still at university. Shipped client work across consumer electronics, beauty, and public-sector digital, plus a self-initiated internal data visualization project.',
        jp: '大学在学中にデザインインターンとして参画。大手電機・化粧品・公共デジタル領域のクライアントワークに加え、自ら起案した社内データ可視化プロジェクトを担当。',
      },
      projects: [
        {
          id: 'yumemi-internal-survey',
          label: { en: 'Internal', jp: '社内' },
          // Started during the internship and ran one month into full-time
          // employment (April 2025), per the work records. Not a typo.
          period: { start: '2025-01', end: '2025-04' },
          summary: {
            en: 'Self-initiated: redesigned the quarterly internal employee survey report and built the visualization pipeline behind it.',
            jp: '自ら起案。四半期ごとの社内従業員サーベイのレポートを再設計し、その裏側の可視化パイプラインを構築。',
          },
          resumeLine: {
            en: 'Self-initiated: redesigned the quarterly internal employee survey report and built the visualization pipeline behind it.',
            jp: '社内従業員サーベイのレポートを自ら起案して再設計し、可視化パイプラインを構築。',
          },
          detail: {
            context: {
              en: [
                'The quarterly report slides were hard to read: composition, spacing, and element sizing all worked against the information.',
              ],
              jp: [
                '四半期ごとに作成しているレポートスライドが、構図・余白・各要素のサイズの面で読み取りにくかった。',
              ],
            },
            goal: {
              en: [
                'Make the slides visually easy to follow so more people engage with the survey.',
                'Reduce the version-management and update burden each quarter.',
              ],
              jp: [
                '視覚的に理解しやすいスライドにして、サーベイへの関心を高める。',
                '版管理と更新作業の負担を減らす運用へ改善する。',
              ],
            },
            deliverables: {
              en: [
                'Redesigned report slide deck.',
                'A chart template set built as Figma main components.',
                'Operating manuals for the Google Colab and Figma steps.',
              ],
              jp: [
                '再設計したレポートスライド一式。',
                'Figmaメインコンポーネントとして構築した図表テンプレート一式。',
                'Google ColabとFigmaの作業手順をまとめた運用マニュアル。',
              ],
            },
            outcome: {
              en: [
                'Unified the visualization rules for color, legend, axis, unit, and annotation placement, so readability improved without breaking the existing structure.',
                'Handled the whole chain alone for the first time, from data preparation in Google Colab through to the finished slides.',
                'Quarterly updates became mostly component swaps, cutting the work each cycle. Documenting the process kept it from depending on one person.',
              ],
              jp: [
                '可視化ルール（色・凡例・軸・単位・注記の位置）を統一し、従来の構成を崩さずに可読性を向上。',
                'Google Colabでのデータ整形から完成スライドまで、初めて一人で通しで担当した。',
                '四半期ごとの更新が主にコンポーネント差し替えとなり作業時間を削減。手順をドキュメント化して属人化を防いだ。',
              ],
            },
          },
        },
        {
          id: 'yumemi-design-system-docs',
          label: { en: 'Public Sector Digital', jp: '公共・デジタル' },
          period: { start: '2024-09', end: '2024-10' },
          summary: {
            en: 'Joined a design system build to produce its documentation site: Figma main components for the page designs, and roughly 50 pages assembled in STUDIO.',
            jp: 'デザインシステム構築プロジェクトにドキュメントサイト制作担当として参画。Figmaでのメインコンポーネント設計と、STUDIOでの約50ページのサイト構築を担当。',
          },
          detail: {
            context: {
              en: [
                'A design system build was already underway when the team decided to publish its documentation as a STUDIO site, which required additional hands.',
              ],
              jp: [
                'デザインシステム構築が進行中に、ドキュメントをSTUDIOでサイト化する方針となり、増員が必要になった。',
              ],
            },
            goal: {
              en: [
                'Design multiple Figma main components so page updates could be made in bulk.',
                'Get the STUDIO side to a state where structure and content could be built out quickly.',
              ],
              jp: [
                'Figmaでメインコンポーネントを複数設計し、一括編集性を確保する。',
                'STUDIO側でサイト構造とコンテンツ反映を高速に回せる状態を作る。',
              ],
            },
            deliverables: {
              en: [
                'A STUDIO site of roughly 50 pages.',
                "Sitemap derived from the lead designer's documentation, plus five baseline wireframes.",
                'An internal tips database on working in STUDIO, shared across the company.',
              ],
              jp: [
                'STUDIOサイト一式（約50ページ）。',
                '先輩デザイナーのドキュメントを元にしたサイトマップと、基準となるワイヤーフレーム5画面。',
                'STUDIO操作の学びをまとめた社内共有用のTipsデータベース。',
              ],
            },
            outcome: {
              en: [
                "Mapped out STUDIO's real constraints (CMS line height locked to multiples of the text size, a 790px ceiling on CMS images, fonts limited to those STUDIO supports) and worked around each one.",
                'Where a constraint could not be worked around, proposed the fix upstream in the Figma design system rather than patching it page by page.',
                'Publishing the learnings internally reduced how much STUDIO work depended on any one person.',
              ],
              jp: [
                'STUDIOの実際の制約（CMSの行間がテキストサイズの倍数に固定される、CMS画像は790pxが上限、利用可能フォントが限定される）を検証し、それぞれの回避策を確立。',
                '回避できない制約は、ページ単位で対処せずFigma側のデザインシステム修正として提案し、作業を最適化した。',
                '学びを社内に公開することで、STUDIO編集の属人性を低減。',
              ],
            },
          },
        },
        {
          id: 'yumemi-voice-push-1',
          label: { en: 'Consumer Electronics', jp: '大手電機' },
          period: { start: '2024-07', end: '2025-01' },
          summary: {
            en: 'Refactored the design environment for a smart home voice notification service. Organized scattered specs into a reusable Figma library and documented the naming and layer conventions behind it.',
            jp: 'スマートホーム音声通知サービスの開発環境リファクタリングを担当。分散していた仕様を再利用可能なFigmaライブラリに整理し、その土台となる命名・レイヤー規約をドキュメント化。',
          },
          detail: {
            context: {
              en: [
                'Authentication, settings UI, and operational tooling were being updated in parallel, scattering specs and design assets across the project.',
                'UI parts, annotations, and naming conventions drifted across teams, so every change carried a translation cost before it could be made.',
              ],
              jp: [
                '認証・設定UI・運用オペレーションが並行して更新され、仕様と設計資産がプロジェクト全体に分散していた。',
                'UI部品・注釈・命名規則が横断で揺れ、改修のたびに読み替えコストが発生していた。',
              ],
            },
            goal: {
              en: [
                'Establish a refactoring guide covering naming, layer structure, and dependency handling, plus a reuse-oriented design for UI assets.',
                'Move the team to a workflow where changes are made by swapping components.',
                'Give stakeholders a single screen-flow diagram they can trust as the current source of truth.',
              ],
              jp: [
                '命名・レイヤー構成・依存関係の扱いを網羅したリファクタリングガイドと、UI資産の再利用設計を確立する。',
                '以降の改修を「コンポーネント差し替え」で行える運用に移行する。',
                'ステークホルダーが最新の正として参照できる、包括的な画面遷移図を整備する。',
              ],
            },
            deliverables: {
              en: [
                'Individual page specifications for every screen in the service, plus an overall screen-flow diagram covering the whole product.',
                'Figma main component library: header, footer, list, modal bottom sheet, popup, card, form, sidebar, selection, button, icon, and illustration.',
                'Variant and property architecture, with color and typography tokens.',
                'Operational documentation templates for naming conventions and layer structure.',
              ],
              jp: [
                'サービス全画面分の個別ページ仕様と、プロダクト全体を網羅する画面遷移図。',
                'Figmaメインコンポーネント・ライブラリ（ヘッダー、フッター、リスト、モーダルボトムシート、ポップアップ、カード、フォーム、サイドバー、セレクション、ボタン、アイコン、イラスト）。',
                'バリアント／プロパティ設計と、カラー・フォントトークン。',
                '命名規則とレイヤー構成の運用ドキュメント雛形。',
              ],
            },
            outcome: {
              en: [
                'Applying a change became a few steps instead of a hunt, raising both speed and reproducibility.',
                'Shared terminology and annotation rules let review discussions focus on implementation rather than interpretation.',
                'Each phase, from kickoff through build to release, had one unambiguous latest version to reference.',
              ],
              jp: [
                '改修時の差分適用が数ステップに短縮され、再現性と速度が向上。',
                '用語・注釈の統一が進み、レビューの論点が解釈ではなく実装に集中するようになった。',
                'キックオフ→実装→公開の各フェーズで参照すべき最新版が単一化された。',
              ],
            },
          },
        },
        {
          id: 'yumemi-brand-lp',
          label: { en: 'Beauty', jp: '化粧品' },
          period: { start: '2024-07', end: '2024-09' },
          summary: {
            en: 'Designed feature-introduction landing pages for six brands in a major cosmetics group, built as one template with per-brand variants.',
            jp: '大手化粧品グループ6ブランド向けの機能紹介LPを、共通テンプレート＋ブランド別バリアントの構成で設計。',
          },
          detail: {
            context: {
              en: [
                'Six brands needed landing pages produced at speed without dropping quality.',
                'Each brand had its own copy and visuals, but the set had to stay consistent enough to operate as one system.',
              ],
              jp: [
                '6ブランド分のLPを、品質とスピードを両立して制作する必要があった。',
                '各ブランド固有の文言・ビジュアルを反映しつつ、ひとつの仕組みとして運用できる統一設計が求められた。',
              ],
            },
            goal: {
              en: [
                'Design main components on the assumption of templating, and manage brand differences through variants so all six can be updated together.',
              ],
              jp: [
                'テンプレート化を前提にメインコンポーネントを設計し、ブランド差分をバリアントで管理して6ブランドを一括編集できる体制を整える。',
              ],
            },
            deliverables: {
              en: ['Full design set: shared template plus per-brand variations.'],
              jp: ['デザイン一式（共通テンプレート＋ブランド差分）。'],
            },
            outcome: {
              en: [
                'Templating minimized the cost of swapping brand content and shortened the review-to-revision lead time.',
                'Standardizing the feedback and comment format in Figma kept the handoff with the PM predictable.',
              ],
              jp: [
                'テンプレート化により差し替え負荷を最小化し、レビュー〜反映のリードタイムを短縮。',
                'Figma上のフィードバック・コミュニケーション書式を統一し、PMとのやり取りを円滑化。',
              ],
            },
          },
        },
      ],
      technologies: ['Figma', 'STUDIO', 'Data Visualization'],
    },
    {
      id: 'work-kibidango',
      company: {
        en: 'Kibidango, Inc.',
        jp: '株式会社きびだんご',
      },
      position: {
        en: 'Assistant, Development Department',
        jp: '開発部アシスタント',
      },
      employmentType: {
        en: 'Internship',
        jp: 'インターン',
      },
      location: { en: 'Tokyo, Japan', jp: '東京都' },
      startDate: '2023-07',
      endDate: '2024-03',
      summary: {
        en: 'Worked as an assistant in the development department. Learned the basics of the product development process and team collaboration, which became the foundation for the UI/UX design career that followed.',
        jp: 'インターンとして開発部のアシスタント業務に従事。プロダクト開発の現場で基礎的な開発プロセスとチームワークを学び、後のUI/UXデザインキャリアの基盤となった期間。',
      },
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: {
        en: 'Aoyama Gakuin University',
        jp: '青山学院大学',
      },
      degree: { en: "Bachelor's Degree", jp: '学士' },
      field: {
        en: 'Global Studies and Collaboration',
        jp: '地球社会共生学部',
      },
      startDate: '2021-04',
      endDate: '2025-03',
      description: {
        en: 'An interdisciplinary social-science program spanning politics, economics, business, media, and sociology, with an order-made curriculum, intensive language training, and a semester abroad in Southeast Asia. Independently pursued design through self-study and internships, transitioning from frontend development to UI/UX design.',
        jp: '政治・経済・経営・メディア/空間情報・社会学を横断する社会科学系のグローバル学部。オーダーメイド型カリキュラムと東南アジアでの半期留学を軸に、語学・異文化コミュニケーション・情報活用力を養う。在学中に独学とインターンを通じてフロントエンド開発からUI/UXデザインへ転身。',
      },
    },
  ],
  skills: [
    {
      category: { en: 'Design', jp: 'デザイン' },
      items: [
        { en: 'Design Systems', jp: 'デザインシステム' },
        { en: 'UI/UX Design', jp: 'UI/UXデザイン' },
        { en: 'Information Architecture', jp: '情報設計' },
        { en: 'Prototyping', jp: 'プロトタイピング' },
        { en: 'Data Visualization', jp: 'データ可視化' },
        { en: 'User Research Support', jp: 'ユーザー調査の支援' },
      ],
    },
    {
      category: { en: 'Tools', jp: 'ツール' },
      items: [
        { en: 'Figma', jp: 'Figma' },
        { en: 'FigJam', jp: 'FigJam' },
        { en: 'Claude Code', jp: 'Claude Code' },
      ],
    },
    {
      category: { en: 'Languages', jp: '語学' },
      items: [
        { en: 'Japanese (native)', jp: '日本語（ネイティブ）' },
        { en: 'English (advanced: EIKEN Grade 1, IELTS 7.0)', jp: '英語（上級／EIKEN 1級・IELTS 7.0）' },
      ],
    },
  ],
  projects: [
    {
      // 個人で受託。/cv ではクライアント実名を使わず業界ラベルで書く（実名を出す案件ページは /work/nakahatsu）
      id: 'project-nakahatsu',
      title: {
        en: 'E-commerce Site for a Soy Sauce and Miso Brewery (Personal Contract)',
        jp: '醤油・味噌の醸造元のECサイト制作（個人受託）',
      },
      description: {
        en: 'Taken on personally and handled end to end by one person: proposal, design, Shopify implementation, Japanese/English/French content, and coordination with the client. In progress and not yet public.',
        jp: '個人で受託し、提案・デザイン・Shopify 実装・日英仏の多言語対応・先方との進行まで 1 人で担当。進行中・未公開。',
      },
      period: { en: '2026 - Present', jp: '2026年 - 現在' },
      technologies: ['Shopify', 'Design System', 'Multilingual'],
      link: '/work/nakahatsu',
    },
    {
      id: 'project-ukiyoe',
      title: {
        en: 'Ukiyoe: Layer by Layer',
        jp: 'Ukiyoe: Layer by Layer',
      },
      description: {
        en: 'An interactive exploration of ukiyoe woodblock prints, deconstructing traditional art into its component layers for a modern digital experience.',
        jp: '浮世絵の木版画をレイヤーごとに分解し、伝統芸術をインタラクティブに探索するデジタル体験。',
      },
      period: { en: '2025 - 2026', jp: '2025年 - 2026年' },
      technologies: ['Interaction Design', 'Motion Design'],
      link: '/work/ukiyoe',
    },
    {
      id: 'project-gym',
      title: {
        en: 'Gym Crowd Status Dashboard',
        jp: 'ジム混雑状況ダッシュボード',
      },
      description: {
        en: 'End-to-end system for real-time gym crowd monitoring: automated screenshot capture via Apple Shortcuts, OCR processing with GitHub Actions, and a live dashboard.',
        jp: 'Apple Shortcutsによる自動スクリーンショット取得からGitHub ActionsでのOCR処理、リアルタイムダッシュボードまで、ジム混雑状況をモニタリングするEnd-to-Endシステム。',
      },
      period: { en: '2025', jp: '2025年' },
      technologies: ['GitHub Actions', 'Apple Shortcuts', 'OCR'],
      link: '/work/gym_crowd_status_dashboard',
      // 完成度がまだ低いため /cv では非表示（/work のページ自体は公開のまま）
      hidden: true,
    },
    {
      id: 'project-google-ux',
      title: {
        en: 'Google UX Design Certificate Project',
        jp: 'Google UXデザイン認定プロジェクト',
      },
      description: {
        en: 'A mobile app design project completed as part of the Google UX Design Professional Certificate, focused on helping users navigate the best 100-yen shops in their neighborhood.',
        jp: 'Google UXデザインプロフェッショナル認定の一環として制作したモバイルアプリデザイン。近所のベスト100円ショップを探索するためのアプリ。',
      },
      period: { en: '2024', jp: '2024年' },
      technologies: ['Figma', 'User Research'],
      link: '/work/google_ux_design_certificate_project',
    },
    {
      id: 'project-figma-plugins',
      title: {
        en: 'Figma Plugins & Widgets',
        jp: 'Figmaプラグイン & ウィジェット',
      },
      description: {
        en: 'A collection of custom Figma plugins and widgets built to automate design workflows: token setup, component organization, and legacy migration tools.',
        jp: 'デザインワークフローを自動化するためのカスタムFigmaプラグイン & ウィジェット集。トークン設定、コンポーネント整理、レガシー移行ツールなど。',
      },
      period: { en: '2025 - 2026', jp: '2025年 - 2026年' },
      technologies: ['Figma', 'Workflow Automation'],
      link: '/work/figma-plugins',
    },
  ],
  certifications: [
    {
      id: 'cert-figma-csp',
      name: {
        en: 'Figma Certified Service Partner',
        jp: 'Figma Certified Service Partner',
      },
      issuer: { en: 'Figma', jp: 'Figma' },
      date: '2025-12',
    },
    {
      id: 'cert-eiken-1',
      name: { en: 'EIKEN Grade 1', jp: '実用英語技能検定 1級' },
      issuer: {
        en: 'Eiken Foundation of Japan',
        jp: '日本英語検定協会',
      },
      date: '2022-02',
    },
    {
      id: 'cert-ielts',
      name: { en: 'IELTS 7.0', jp: 'IELTS 7.0' },
      issuer: { en: 'British Council', jp: 'ブリティッシュ・カウンシル' },
      date: '2022-01',
    },
  ],
};

