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
      en: 'UI/UX designer designing digital services across a range of industries, along with the tooling that supports how they are run. Works from information design through to how the finished product is actually experienced. Bilingual Japanese/English.',
      jp: '様々な業界のデジタルサービスのデザインと、その運用を支えるツールを設計する UI/UX デザイナー。情報設計から、実際に人がどう体験するかまでを担当領域とする。日英バイリンガル。',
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
        en: 'Design system, proposal, and mockup work across aviation, education, retail, finance, and transportation, plus user research support.',
        jp: '航空、教育、小売、金融、交通の各領域で、デザインシステム、提案、モック制作、ユーザー調査の支援に従事。',
      },
      projects: [
        {
          id: 'acn-entertainment-electronics',
          label: { en: 'Entertainment / Electronics', jp: 'エンターテインメント・電機' },
          period: { start: '2026-11', end: '2026-11' },
          summary: {
            en: "Supported user research for a staged renewal of a global entertainment and electronics company's corporate site, testing how a new design is received. Took notes and wrote bilingual (JA/EN) interview summaries for six remote depth interviews, and standardized the interview board and an anonymization workflow that replaces names before anyone reads a log.",
            jp: '大手エンターテインメント・電機メーカーのコーポレートサイトの段階リニューアルに向けた、新デザインの受容を確かめるユーザー調査を支援。リモートで行った6名（日英）のデプスインタビューで、ノートテイクと日英のインタビュー要旨の作成を担当し、インタビューボードの標準化と、氏名をログの段階で置換する匿名化の手順を整えた。',
          },
          resumeLine: {
            en: 'Supported user research for a corporate-site renewal: led note-taking and wrote bilingual (JA/EN) summaries for six remote depth interviews, and standardized the interview board and anonymization workflow.',
            jp: 'コーポレートサイトのリニューアルに向けたユーザー調査を支援。リモートインタビュー6名のノートテイクと日英の要旨を担当し、インタビューボードと匿名化の手順を標準化。',
          },
        },
        {
          id: 'acn-transportation',
          label: { en: 'Transportation', jp: '交通' },
          period: { start: '2026-08', end: '2026-08' },
          summary: {
            en: "Supported an RFP response for a transport operator's app redesign: VoC and analytics review, as-is/to-be information architecture, and concept direction.",
            jp: '交通事業者のアプリ刷新に向けたRFPへの提案を支援。VoC・アナリティクスの分析、現状／将来の情報設計（IA）、コンセプト方向性の検討を担当。',
          },
        },
        {
          id: 'acn-finance',
          label: { en: 'Finance', jp: '金融' },
          period: { start: '2026-05', end: '2026-06' },
          summary: {
            en: 'Designed the procedure-selection home of a banking app so one layout holds in Japanese and a second language; created the account-inquiry icon set and merged components into the existing design system.',
            jp: '銀行アプリの手続き選択ホームを設計。日本語と第2言語の両方で同一レイアウトが成立する構造とし、口座照会アイコンの制作と既存デザインシステムへのコンポーネント統合も担当。',
          },
        },
        {
          id: 'acn-retail',
          label: { en: 'Retail', jp: '小売' },
          period: { start: '2026-04', end: '2026-06' },
          summary: {
            en: "Led UI mockups for an inbound-tourist area app (map, trip plan, membership wallet) and supported a proposal for a retailer's e-commerce renewal.",
            jp: '訪日客向けエリアアプリ（地図・プラン・会員証ウォレット）のUIモックを主担当し、小売事業者のEC刷新提案を支援。',
          },
        },
        {
          id: 'acn-university',
          label: { en: 'University', jp: '大学' },
          period: { start: '2026-04', end: '2026-04' },
          summary: {
            en: 'Owned the Figma prototype design for a university alumni app. Designed full-screen flows from LINE-integrated onboarding through donation program participation and completion.',
            jp: '大学OB・OG向け校友アプリのFigmaプロトタイプ設計を担当。LINE連携オンボーディングから寄付プログラム参加・完了まで全画面フローを設計。',
          },
          resumeLine: {
            en: 'Owned the Figma prototype design for an alumni donation app in 2.5 weeks, with a team of 6 across 4 organizations.',
            jp: '校友向け寄付アプリのFigmaプロトタイプ設計を2.5週間で担当。4組織6名のチームで推進。',
          },
        },
        {
          id: 'acn-airline',
          label: { en: 'Airline', jp: '航空' },
          period: { start: '2025-12', end: '2026-03' },
          summary: {
            en: 'Built the token foundation and tooling for the airline\'s design system: a two-layer token architecture spanning color, typography, and spacing with multi-theme support, and custom Figma plugins for token setup, design-lint fixing, and variable migration. Sequencing migration after lint cut manual re-binding significantly.',
            jp: '航空会社のデザインシステムのトークン基盤とツールを構築。カラー・タイポグラフィ・スペーシングを対象に、マルチテーマ対応の2層トークンアーキテクチャを設計し、トークンの自動セットアップ・デザインLint修正・変数マイグレーションを担うFigmaプラグイン群を開発。「Lint→Migrate」の順序設計により、手作業の再バインドを大幅に削減した。',
          },
          resumeLine: {
            en: 'Built the token foundation of a multi-platform design system, with light/dark modes and targeting WCAG AA, along with the tooling that supports its day-to-day use.',
            jp: 'マルチプラットフォームのデザインシステムのトークン基盤を構築。ライト／ダークモードに対応し、WCAG AAを目標とした。日常運用を支えるツールも整備。',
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
        en: 'Joined full-time after graduating.',
        jp: '大学卒業後、正社員として参画。',
      },
      projects: [
        {
          id: 'yumemi-voice-push-2',
          label: { en: 'Consumer Electronics', jp: '大手電機' },
          period: { start: '2025-06', end: '2025-10' },
          summary: {
            en: 'Designed the UI for a smart-home voice push-notification service across two tracks (in-house hub + third-party speaker setup). Validated a character-count-aware responsive text system with HTML prototypes.',
            jp: 'スマートホーム音声プッシュ通知のUIを2トラック（自社ハブ＋他社スピーカー設定）で設計。文字数対応のレスポンシブ設計をHTMLプロトで検証。',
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
          period: { start: '2025-01', end: '2025-04' },
          summary: {
            en: 'Self-initiated: redesigned the quarterly internal employee survey report and built the visualization pipeline behind it.',
            jp: '自ら起案。四半期ごとの社内従業員サーベイのレポートを再設計し、その裏側の可視化パイプラインを構築。',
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
        {
          en: 'User Research Support (Interview Note-taking, Synthesis)',
          jp: 'ユーザー調査の支援（インタビューのノートテイク、シンセサイズ）',
        },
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
        { en: 'English (business level)', jp: '英語（ビジネスレベル）' },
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

