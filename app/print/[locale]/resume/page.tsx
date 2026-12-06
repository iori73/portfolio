// app/print/[locale]/resume/page.tsx — the application résumé PDF.
//
// Sibling of ./portfolio/, same rules: server component, locale from the URL
// segment, no next-intl client provider below here.
//
// The two locales are deliberately NOT the same document translated. An English
// résumé merges 履歴書 and 職務経歴書 into one short sheet and leaves motivation to
// the cover letter, so EN is one page. A Japanese 職務経歴書 is expected to carry
// per-project 課題 / 担当 / 成果, so JP runs to two and reuses the detail blocks
// that already exist in cvData.
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import PdfPage from '@/src/print/PdfPage';
import { cvData } from '@/src/data/cvData';
import {
  ResumeHeader,
  ResumeSummary,
  ResumeExperience,
  ResumeSelectedWork,
  ResumeEducation,
  ResumeSkills,
} from '@/src/print/PdfResumeDoc';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'Résumé (print)',
  robots: { index: false, follow: false },
};

export default async function PrintResumePage({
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

  const labels = {
    summary: t('cv.summary'),
    workExperience: t('cv.workExperience'),
    selectedWork: t('cv.selectedWork'),
    education: t('cv.education'),
    skills: t('cv.skills'),
    certifications: t('cv.certifications'),
    caseContext: t('cv.caseContext'),
    caseGoal: t('cv.caseGoal'),
    caseRole: t('cv.caseRole'),
    caseDecisions: t('cv.caseDecisions'),
    caseDeliverables: t('cv.caseDeliverables'),
    caseOutcome: t('cv.caseOutcome'),
  };

  // EN: one sheet.
  if (lang === 'en') {
    return (
      <div className="pdf-doc pdf-resume" data-lang="en">
        <PdfPage n={1} total={1} lang={lang} kicker="Résumé" docName="Résumé">
          <ResumeHeader lang={lang} />
          <ResumeSummary lang={lang} labels={labels} />
          <ResumeExperience lang={lang} labels={labels} variant="compact" />
          <ResumeSelectedWork lang={lang} labels={labels} />
          <ResumeEducation lang={lang} labels={labels} />
          <ResumeSkills lang={lang} labels={labels} />
        </PdfPage>
      </div>
    );
  }

  // JP: 職務経歴書. Four featured projects carry 背景 / 役割 / 判断 / 成果;
  // the rest of the current role is one line each, so the depth sits where the
  // interviewer will ask and the range still shows. Earlier roles stay compact.
  const featured = [
    'acn-entertainment-electronics',
    'acn-transportation',
    'acn-finance',
    'acn-airline',
  ];
  const acnProjects =
    cvData.workExperience.find((w) => w.id === 'work-accenture-song')?.projects ?? [];
  const acnIds = acnProjects.map((p) => p.id);
  const brief = acnIds.filter((id) => !featured.includes(id));
  // Page 1 runs to the procedures app; the rest of the role continues on page 2.
  const firstPage = acnIds.slice(0, acnIds.indexOf('acn-finance') + 1);

  return (
    <div className="pdf-doc pdf-resume" data-lang="ja">
      <PdfPage n={1} total={2} lang={lang} kicker="職務経歴書" docName="職務経歴書">
        <ResumeHeader lang={lang} />
        <ResumeSummary lang={lang} labels={labels} />
        <ResumeExperience
          lang={lang}
          labels={labels}
          variant="detailed"
          ids={['work-accenture-song']}
          projectIds={firstPage}
          briefProjectIds={brief}
        />
      </PdfPage>

      <PdfPage n={2} total={2} lang={lang} kicker="職務経歴書" docName="職務経歴書">
        <ResumeExperience
          lang={lang}
          labels={labels}
          variant="detailed"
          ids={['work-accenture-song']}
          heading={false}
          showEntryHeader={false}
          projectIds={acnIds.filter((id) => !firstPage.includes(id))}
          briefProjectIds={brief}
        />
        <ResumeExperience
          lang={lang}
          labels={labels}
          variant="compact"
          ids={['work-yumemi', 'work-yumemi-intern', 'work-kibidango']}
          heading={false}
        />
        <ResumeSelectedWork lang={lang} labels={labels} />
        <ResumeEducation lang={lang} labels={labels} />
        <ResumeSkills lang={lang} labels={labels} />
      </PdfPage>
    </div>
  );
}
