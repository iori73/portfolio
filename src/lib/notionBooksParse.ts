// Pure parsing of Notion API pages into book rows (no fetching), so it can be tested without a token.
import type { BookRow, BookStatus, Genre } from '../components/proto/interests/data/books';

const GENRE_KEY: Record<string, Genre> = {
  Design: 'design', Science: 'science', Business: 'business', 'Self Development': 'selfdev', Technology: 'technology',
  Psychology: 'psychology', Nature: 'nature', Productivity: 'productivity', Finance: 'finance', Language: 'language',
  History: 'history', Culture: 'culture', Society: 'society', Philosophy: 'philosophy', Relationships: 'relationships', Fiction: 'fiction',
};
const STATUSES: BookStatus[] = ['To Read', 'Reading', 'Read', 'Paused', 'Archived'];

export type Prop = { type: string; [k: string]: unknown };
export type Page = { id: string; created_time: string; properties: Record<string, Prop> };

export const plain = (p?: Prop): string => {
  if (!p) return '';
  const rich = (p.title ?? p.rich_text) as { plain_text: string }[] | undefined;
  if (rich) return rich.map((t) => t.plain_text).join('');
  if (p.type === 'select' || p.type === 'status') return (p[p.type] as { name: string } | null)?.name ?? '';
  if (p.type === 'multi_select') return ((p.multi_select as { name: string }[]) ?? []).map((o) => o.name).join(', ');
  return '';
};
const dateOf = (p?: Prop, full = false) => { const d = (p?.date as { start: string } | null)?.start ?? null; return d && !full ? d.slice(0, 10) : d; };
const num = (p?: Prop) => (typeof p?.number === 'number' ? (p.number as number) : null);
/** 0–1, from the progress the owner's Kindle / Audible sync already writes (percent, 0–100; the most recently synced one wins),
 *  else Current Page ÷ Total Pages, else a numeric "Progress" (a 0–1 formula result, or 0–100) */
const pct = (p?: Prop) => { const n = num(p); return n === null ? null : Math.max(0, Math.min(1, n / 100)); };
const progressOf = (pr: Record<string, Prop>): number | null => {
  const synced = [[pct(pr['Kindle Progress Percent']), dateOf(pr['Kindle Synced At'], true)], [pct(pr['Audible Progress Percent']), dateOf(pr['Audible Synced At'], true)]] as const;
  const got = synced.filter(([v]) => v !== null).sort((a, b) => (b[1] ?? '').localeCompare(a[1] ?? ''));
  if (got.length) return got[0][0];
  const read = num(pr['Current Page']) ?? num(pr['Pages Read']), total = num(pr['Total Pages']);
  if (read !== null && total) return Math.max(0, Math.min(1, read / total));
  const f = pr.Progress?.type === 'formula' ? (pr.Progress.formula as { type: string; number?: number | null } | null) : null;
  const p = f?.type === 'number' && typeof f.number === 'number' ? f.number : num(pr.Progress);
  return p === null ? null : Math.max(0, Math.min(1, p > 1 ? p / 100 : p));
};

/** rows in the same shape as the snapshot (BookRow), exported for the parser test */
export function rowsFromPages(pages: Page[], genreName: (id: string) => string | undefined): BookRow[] {
  return pages.map((pg) => {
    const pr = pg.properties;
    const ids = ((pr.Genre?.relation as { id: string }[]) ?? []).map((r) => r.id);
    const genres = ids.map((id) => GENRE_KEY[genreName(id) ?? '']).filter(Boolean);
    const st = plain(pr.Status) as BookStatus;
    return [
      plain(pr.Name), plain(pr.Author), genres.length ? genres : ['none'],
      STATUSES.includes(st) ? st : 'To Read',
      typeof pr['Total Pages']?.number === 'number' ? (pr['Total Pages'].number as number) : null,
      dateOf(pr.Completed), dateOf(pr.Acquired) ?? pg.created_time.slice(0, 10), progressOf(pr),
    ] as BookRow;
  }).filter((r) => r[0]);
}

