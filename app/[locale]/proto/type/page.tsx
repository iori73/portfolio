// Proto (do not link): type system v2 applied to real content, EN and JP side by side.
// Styles come only from src/design/type-scale.js, scoped to .type-v2 so the live site is untouched.
import type { Metadata } from 'next';
import en from '@/messages/en.json';
import jp from '@/messages/jp.json';
import { cvData } from '@/src/data/cvData';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const typeScale = require('@/src/design/type-scale.js');

export const metadata: Metadata = { title: 'Type v2 (proto)', robots: { index: false, follow: false } };

type Lang = 'en' | 'jp';
const M = { en, jp } as const;
const tag = (l: Lang) => (l === 'jp' ? 'ja' : 'en');

const STYLE_NAMES = Object.keys(typeScale.STYLES) as string[];
const SAMPLE: Record<Lang, string> = {
  en: 'Curiosity drives my work',
  jp: '好奇心が私の仕事を動かす',
};

/** EN | JP in two columns on pc, stacked on sp. */
function Pair({ children }: { children: (l: Lang) => React.ReactNode }) {
  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-16">
      {(['en', 'jp'] as Lang[]).map((l) => (
        <div key={l} lang={tag(l)} className="min-w-0">
          {children(l)}
        </div>
      ))}
    </div>
  );
}

function Section({ id, name, children }: { id: string; name: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-line-section py-16 md:py-24">
      <p className="text-label mb-10 text-ink-tertiary" lang="en">
        {name}
      </p>
      {children}
    </section>
  );
}

export default function TypeProtoPage() {
  const acn = cvData.workExperience[0];
  const proj = acn.projects?.[0];
  return (
    <main className="type-v2 mx-auto max-w-[1240px] px-6 pb-32 pt-[calc(var(--site-header-height)+2rem)] text-ink md:px-12">
      <style dangerouslySetInnerHTML={{ __html: typeScale.toCSS('.type-v2') }} />

      <header lang="en" className="pb-16">
        <p className="text-label text-ink-tertiary">Proto · type system v2 · not linked</p>
        <h1 className="text-headline mt-4">8 styles, one scale</h1>
        <p className="text-body-lg mt-6 max-w-[38em] text-ink-secondary">
          Base 17px, ratio 1.25: 14 · 17 · 21 · 27 · 33 · 42 · 52 · 65 · 81. Each name sets size, line-height,
          letter-spacing, weight and family together. Japanese is the same name — it switches by language.
        </p>
      </header>

      {/* 1. The scale */}
      <Section id="scale" name="The styles">
        <div className="grid gap-y-10">
          {STYLE_NAMES.map((n) => {
            const s = typeScale.STYLES[n];
            return (
              <div key={n} className="grid gap-3 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10">
                <div lang="en">
                  <p className="text-label">{n}</p>
                  <p className="text-label text-ink-tertiary">
                    {s.en.sp}/{s.en.pc}px · {s.en.lh} · {s.en.weight}
                    <br />
                    JP {s.jp.sp}/{s.jp.pc}px · {s.jp.lh} · {s.jp.weight}
                  </p>
                </div>
                <Pair>{(l) => <p className={`text-${n}`}>{SAMPLE[l]}</p>}</Pair>
              </div>
            );
          })}
        </div>
      </Section>

      {/* 2. Home hero */}
      <Section id="hero" name="Home — hero">
        <Pair>
          {(l) => (
            <>
              {/* Latin-only text is English on every page: lang="en" keeps the EN style (SF 600) under :lang(ja). */}
              <h2 className="text-display" lang="en">
                {M[l].hero.name}
              </h2>
              <p className="text-body-lg mt-6 text-ink-secondary">{M[l].hero.description1}</p>
              <p className="text-body-lg text-ink-secondary">{M[l].hero.description2}</p>
            </>
          )}
        </Pair>
      </Section>

      {/* 3. Case study */}
      <Section id="case" name="Work — case study (Ukiyoe)">
        <Pair>
          {(l) => {
            const t = M[l];
            return (
              <>
                <h2 className="text-headline">{t.ukiyoe.title}</h2>
                <p className="text-body-lg mt-4 text-ink-secondary">{t.ukiyoe.subtitle}</p>
                <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5">
                  {[
                    ['Timeline', t.projects.ukiyoe.timeline],
                    ['Type', t.common.personalProject],
                    ['Deliverables', t.projects.ukiyoe.deliverables],
                    ['My Skills', t.projects.ukiyoe.skills],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-label text-ink-tertiary" lang="en">
                        {k}
                      </dt>
                      <dd className="text-body-sm mt-1">{v}</dd>
                    </div>
                  ))}
                </dl>
                <h3 className="text-title mt-16">{t.work.overview}</h3>
                <p className="text-body-lg mt-5">{t.ukiyoe.overviewText1}</p>
                <h4 className="text-subtitle mt-12">{t.ukiyoe.culturalResearchTitle}</h4>
                <p className="text-body mt-3 text-ink-secondary">{t.ukiyoe.researchIntro}</p>
                <p className="text-label mt-6 text-ink-tertiary">{t.projects.ukiyoe.meta}</p>
              </>
            );
          }}
        </Pair>
      </Section>

      {/* 4. CV */}
      <Section id="cv" name="CV — work experience">
        <Pair>
          {(l) => (
            <>
              <h2 className="text-title">{M[l].cv.workExperience}</h2>
              <div className="mt-8 border-t border-line-subtle pt-6">
                <p className="text-label text-ink-tertiary">
                  {l === 'en' ? 'December 2025 – Present' : '2025年12月 – 現在'}
                </p>
                <h3 className="text-subtitle mt-2">{acn.position[l]}</h3>
                <p className="text-body text-ink-secondary">
                  {acn.company[l]} · {acn.location[l]}
                </p>
                <p className="text-body mt-4">{acn.summary[l]}</p>
                {proj && (
                  <div className="mt-6 bg-surface-muted p-5">
                    <p className="text-label text-ink-tertiary">{proj.label[l]}</p>
                    <p className="text-body-sm mt-2">{proj.summary[l]}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </Pair>
      </Section>
    </main>
  );
}
