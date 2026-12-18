// The owner's Notion "Books" database, read once a day for the Reading Log experiment (/experiment/reading-forest).
// Needs NOTION_BOOKS_TOKEN: a read-only Notion integration that the owner connects to both the Books database and
// the genre database that Books' Genre relation points to (set in Vercel, never in the repo). Without access to the
// genre database Notion returns empty relations, so the read is rejected. Without the token, or if Notion fails,
// the pages draw the 2026-12-15 snapshot.
// Only these fields are read into the site: Name, Author, Genre, Status, Total Pages, Completed, Acquired (else created),
// and for the progress ring: Kindle Progress Percent / Kindle Synced At, Audible Progress Percent / Audible Synced At,
// Current Page, Total Pages (else a numeric Progress).
// Recommenders, tags, notes, ratings and links are never copied.
import { unstable_cache } from 'next/cache';
import { toBooks, type BookData } from '@/src/components/proto/interests/data/books';
import { plain, rowsFromPages, type Page } from './notionBooksParse';

const API = 'https://api.notion.com/v1';
const VERSION = '2022-06-28';
const DB = process.env.NOTION_BOOKS_DB_ID || '755779f0860541a79a34c0452d8f0f46';
async function notion<T>(path: string, token: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Notion-Version': VERSION, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store', // the whole read is cached once a day by unstable_cache below
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Notion ${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

/** throws on any failure, so a failed read is never cached */
async function readNotion(token: string): Promise<BookData> {
  const pages: Page[] = [];
  let cursor: string | undefined;
  do {
    const r = await notion<{ results: Page[]; has_more: boolean; next_cursor: string | null }>(`/databases/${DB}/query`, token, { page_size: 100, start_cursor: cursor });
    pages.push(...r.results);
    cursor = r.has_more ? r.next_cursor ?? undefined : undefined;
  } while (cursor);
  // genre names: Genre is a relation to the genre pages, so read each genre page's title once
  const ids = [...new Set(pages.flatMap((p) => ((p.properties.Genre?.relation as { id: string }[]) ?? []).map((r) => r.id)))];
  const names = new Map<string, string>();
  await Promise.all(ids.map(async (id) => {
    const g = await notion<Page>(`/pages/${id}`, token);
    names.set(id, plain(Object.values(g.properties).find((p) => p.type === 'title')));
  }));
  const books = toBooks(rowsFromPages(pages, (id) => names.get(id)));
  if (!books.length) throw new Error('no books');
  // an empty Genre on most books means the integration cannot see the genre database: don't cache an all-grey garden
  const withGenre = books.filter((b) => b.category !== 'none').length;
  if (withGenre < books.length / 2) throw new Error(`genres missing (${withGenre}/${books.length}): share the genre database with the integration`);
  return { books, asOf: new Date().toISOString().slice(0, 10), live: true };
}

const cachedRead = unstable_cache(readNotion, ['notion-books-v4'], { revalidate: 86400, tags: ['notion-books'] });

/** the live Books data, read from Notion at most once a day; null → draw the snapshot */
export async function getLiveBookData(): Promise<BookData | null> {
  const token = process.env.NOTION_BOOKS_TOKEN;
  if (!token) return null;
  try { return await cachedRead(token); }
  catch (e) { console.error('[notionBooks] falling back to the snapshot:', (e as Error).message); return null; }
}
