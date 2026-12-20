// app/print/[locale]/portfolio/page.tsx — the PDF document.
//
// Server component by design: this route is excluded from middleware.ts, so the
// locale comes from the URL segment rather than request detection. No
// NextIntlClientProvider, no useTranslations, no useFonts anywhere below here.
//
// Every page is a fixed-height .pdf-page so the baked footer numbers are always
// correct. scripts/generate-portfolio-pdf.mjs asserts that no page overflows and
// that the real PDF page count matches the number of .pdf-page elements — so
// growth in cvData surfaces as a loud failure, never a silent clip.
//
// Contents are work only (no personal projects), with clients kept anonymous
// behind industry labels, matching the public site.
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { cvData } from '@/src/data/cvData';
import PdfPage from '@/src/print/PdfPage';
import { PdfExperience, PdfEducationSkills } from '@/src/print/PdfResume';
import { bodyFontClass } from '@/src/cv/fontClasses';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'Portfolio (print)',
  robots: { index: false, follow: false },
};

const TOTAL = 8;

/** Section label in the shared caps style. */
function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-space-grotesk text-pdf-label font-semibold text-ink-tertiary uppercase tracking-[0.06em] mb-2">
      {children}
    </div>
  );
}

export default async function PrintPortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as 'en' | 'jp')) {
    notFound();
  }

  // Keep /print off the deployed site unless explicitly enabled. The generator
  // script sets this on the server it spawns.
  if (process.env.NODE_ENV === 'production' && process.env.ENABLE_PRINT_ROUTES !== '1') {
    notFound();
  }

  setRequestLocale(locale);
  const lang = locale as 'en' | 'jp';
  const t = await getTranslations({ locale });
  const body = bodyFontClass(lang);
  const { personalInfo } = cvData;

  // Pulled once so PdfResume stays free of next-intl.
  const labels = {
    workExperience: t('cv.workExperience'),
    education: t('cv.education'),
    skills: t('cv.skills'),
    caseContext: t('cv.caseContext'),
    caseGoal: t('cv.caseGoal'),
    caseDeliverables: t('cv.caseDeliverables'),
    caseOutcome: t('cv.caseOutcome'),
  };

  return (
    <div className="pdf-doc" data-lang={lang === 'jp' ? 'ja' : 'en'}>
      {/* ── 1. Cover ─────────────────────────────────────────────── */}
      <PdfPage n={1} total={TOTAL} lang={lang} kicker="">
        <div className="h-full flex flex-col">
          <Kicker>{lang === 'jp' ? 'ポートフォリオ' : 'Portfolio'}</Kicker>
          <h1 className="text-pdf-display leading-[1.05] mb-3">{personalInfo.name[lang]}</h1>
          <p className={`text-pdf-title ${body} text-ink-secondary mb-8`}>{personalInfo.title[lang]}</p>

          <div className="max-w-[150mm]">
            <p className={`text-pdf-body ${body} text-ink-secondary leading-[1.7]`}>
              {personalInfo.summary[lang]}
            </p>
          </div>

          <div className={`text-pdf-body-sm ${body} text-ink-tertiary mt-auto`}>
            <p>{personalInfo.location[lang]}</p>
            <p>
              <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
            </p>
            <p>
              <a href={personalInfo.website}>{personalInfo.website}</a>
            </p>
          </div>
        </div>
      </PdfPage>

      {/* ── 2–7. Résumé ──────────────────────────────────────────────
          Page breaks are explicit rather than auto-flowed so the baked footer
          numbers stay correct; the generator asserts no page overflows.
          The current employer spans three pages since each project carries
          role and decisions blocks. */}
      <PdfPage n={2} total={TOTAL} lang={lang} kicker={labels.workExperience}>
        <PdfExperience
          lang={lang}
          labels={labels}
          ids={['work-accenture-song']}
          projectIds={['acn-entertainment-electronics', 'acn-transportation']}
        />
      </PdfPage>

      <PdfPage n={3} total={TOTAL} lang={lang} kicker={labels.workExperience}>
        <PdfExperience
          lang={lang}
          labels={labels}
          ids={['work-accenture-song']}
          heading={false}
          showEntryHeader={false}
          projectIds={['acn-retail', 'acn-finance', 'acn-finance-proposal']}
        />
      </PdfPage>

      <PdfPage n={4} total={TOTAL} lang={lang} kicker={labels.workExperience}>
        <PdfExperience
          lang={lang}
          labels={labels}
          ids={['work-accenture-song']}
          heading={false}
          showEntryHeader={false}
          projectIds={['acn-retail-ec', 'acn-retail-ai-chat', 'acn-university', 'acn-airline']}
        />
      </PdfPage>

      <PdfPage n={5} total={TOTAL} lang={lang} kicker={labels.workExperience}>
        <PdfExperience lang={lang} labels={labels} ids={['work-yumemi']} heading={false} />
      </PdfPage>

      <PdfPage n={6} total={TOTAL} lang={lang} kicker={labels.workExperience}>
        <PdfExperience
          lang={lang}
          labels={labels}
          ids={['work-yumemi-intern']}
          heading={false}
          projectIds={['yumemi-internal-survey', 'yumemi-design-system-docs']}
        />
      </PdfPage>

      <PdfPage n={7} total={TOTAL} lang={lang} kicker={labels.workExperience}>
        <PdfExperience
          lang={lang}
          labels={labels}
          ids={['work-yumemi-intern']}
          heading={false}
          showEntryHeader={false}
          projectIds={['yumemi-voice-push-1', 'yumemi-brand-lp']}
        />
        {/* Kibidango has no project entries, so it rides along at the end of the
            last work-experience page rather than claiming a sheet of its own. */}
        <PdfExperience lang={lang} labels={labels} ids={['work-kibidango']} heading={false} />
      </PdfPage>

      <PdfPage n={8} total={TOTAL} lang={lang} kicker={labels.education}>
        <PdfEducationSkills lang={lang} labels={labels} />
      </PdfPage>
    </div>
  );
}
