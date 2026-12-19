// PROTOTYPE (not for main): GitHub contributions as GitHub's own calendar, painted by hand (gouache / pointillist).
// The earlier spiral is at ./spiral.
import GithubCalendar from '@/src/components/proto/interests/GithubCalendar';

export default function GithubCalendarPage() {
  return (
    <main className="mx-auto mt-[var(--site-header-height)] w-full max-w-[1280px] px-4 pb-24 pt-10 md:px-8 md:pt-14">
      <GithubCalendar />
    </main>
  );
}
