// PROTOTYPE (not for main, 2026-12-14): the owner's own data, drawn by hand as nature — the three ideas from Figma 'ideas'.
// Each also has its own page: ./books, ./github, ./activity.
import BooksForest from '@/src/components/proto/interests/BooksForest';
import GithubSpiral from '@/src/components/proto/interests/GithubSpiral';
import ActivityBloom from '@/src/components/proto/interests/ActivityBloom';

export default function InterestsProtoPage() {
  return (
    <main className="mx-auto mt-[var(--site-header-height)] flex w-full max-w-[1280px] flex-col gap-24 px-4 pb-24 pt-10 md:px-8 md:pt-14">
      <section id="books" className="scroll-mt-28"><BooksForest /></section>
      <section id="github" className="scroll-mt-28"><GithubSpiral /></section>
      <section id="activity" className="scroll-mt-28"><ActivityBloom /></section>
    </main>
  );
}
