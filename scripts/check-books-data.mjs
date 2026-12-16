// Reading Log data check (owner, 2026-12-16): every book on the page reads in full and in English.
//   node scripts/check-books-data.mjs   (Node 23.6+ reads the .ts data files directly)
// Fails if a shown title or author is cut off ("..."), if a Japanese title has no English line, or if a
// Japanese-script author has no English spelling. Prints the readings still to be checked by the owner.
import { SNAPSHOT_DATA } from '../src/components/proto/interests/data/books.ts';
import { enTitleFor, titleLines } from '../src/components/proto/interests/data/books-en.ts';
import { AUTHOR_EN, AUTHOR_EN_UNSURE } from '../src/components/proto/interests/data/authors-en.ts';

const ja = /[぀-ヿ㐀-鿿＀-￯]/;
const cut = /(\.\.\.|…)$/;
const books = SNAPSHOT_DATA.books;
const problems = [];
for (const b of books) {
  if (cut.test(b.title)) problems.push(`title cut off: ${b.title}`);
  if (cut.test(b.author)) problems.push(`author cut off: ${b.author} (${b.title})`);
  if (/単行本|ペーパーバック|Japanese Edition/.test(b.title)) problems.push(`Amazon text in title: ${b.title}`);
  if (ja.test(b.title) && !enTitleFor(b)?.en) problems.push(`no English title: ${b.title}`);
  for (const en of [true, false]) {
    const t = titleLines(b, en);
    // the same title must not be shown twice (owner 12-16: なんで同じタイトルが2回表示なの？)
    if (t.sub && t.sub.toLowerCase().replace(/\W/g, '') === t.main.toLowerCase().replace(/\W/g, '')) problems.push(`title shown twice: ${t.main}`);
    if (!ja.test(b.title) && t.sub && enTitleFor(b)?.kind !== 'translated') problems.push(`English title with an English line under it: ${b.title}`);
    if (/\(?(English|First|1st|2nd|Second|Kindle) Edition\)?/i.test(t.main)) problems.push(`Amazon edition text in shown title: ${t.main}`);
  }
  if (ja.test(b.author) && !AUTHOR_EN[b.author]) problems.push(`no English author: ${b.author} (${b.title})`);
}
const unsure = [...new Set(books.map((b) => b.author).filter((a) => AUTHOR_EN_UNSURE.has(a)))];
console.log(`${books.length} books; ${problems.length} problems; ${unsure.length} author readings for the owner to check`);
for (const p of problems) console.log('  ✗ ' + p);
for (const a of unsure) console.log(`  ? ${a} → ${AUTHOR_EN[a]}`);
process.exit(problems.length ? 1 : 0);
