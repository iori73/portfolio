#!/usr/bin/env node
/**
 * Fail if any confidential client name appears in what the site publishes.
 *
 *   pnpm check:client-names
 *
 * The PDF generator checks the rendered PDFs; this checks the sources the site
 * itself is built from (data, messages, pages, components, public text files).
 * The name list is confidential and never lives in this repository; see
 * generate-portfolio-pdf.mjs for where it is looked up. Matches are reported by
 * file and line only, never by the name itself, so the output is safe to share.
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

const candidates = [
  process.env.PORTFOLIO_CLIENT_DENYLIST,
  path.join(__dirname, 'client-denylist.local.json'),
  process.env.HOME && path.join(process.env.HOME, '.config', 'portfolio', 'client-denylist.json'),
].filter(Boolean);
const listFile = candidates.find((f) => existsSync(f));
if (!listFile) {
  console.error(`No client denylist found (${candidates.join(', ')}). Nothing was checked.`);
  process.exit(2);
}
const names = JSON.parse(readFileSync(listFile, 'utf8'));
if (!Array.isArray(names) || names.length === 0) {
  console.error(`${listFile} has no names. Nothing was checked.`);
  process.exit(2);
}
// Latin-script names match as whole words only, so a short name cannot fire
// inside an unrelated longer word. Other scripts (Japanese) match as substrings.
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matchers = names.map((n) => {
  const name = String(n);
  return /^[\x00-\x7F]+$/.test(name)
    ? new RegExp(`(^|[^A-Za-z0-9])${escape(name)}(?![A-Za-z0-9])`, /^[A-Z0-9]{2,4}$/.test(name) ? '' : 'i')
    : new RegExp(escape(name), 'i');
});

// Everything in this public repository that people can read: the site sources
// and the records (progress, lessons, docs, skills). A name slipped into
// progress.txt once because only the site sources were checked.
const DIRS = ['src', 'app', 'components', 'messages', 'public', 'docs', 'scripts', '.claude'];
const ROOT_FILES = ['progress.txt', 'lessons.md', 'CLAUDE.md', 'README.md'];
const EXT = /\.(tsx?|jsx?|mjs|json|md|mdx|txt|html|svg|xml)$/i;
const SKIP = new Set(['node_modules', '.next', '.git']);
// Third-party content that is not about this portfolio's client work: titles
// and summaries of public podcast episodes the author listened to.
const SKIP_FILES = new Set(['public/data/podcast-notes.json']);

const hits = [];
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const full = path.join(dir, entry);
    const rel = path.relative(ROOT, full);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else if (EXT.test(entry) && !SKIP_FILES.has(rel)) {
      const lines = readFileSync(full, 'utf8').split('\n');
      lines.forEach((line, i) => {
        matchers.forEach((re, k) => {
          if (re.test(line)) hits.push(`${rel}:${i + 1} (name #${k + 1})`);
        });
      });
    }
  }
}
for (const d of DIRS) if (existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));
for (const f of ROOT_FILES) {
  const full = path.join(ROOT, f);
  if (!existsSync(full)) continue;
  readFileSync(full, 'utf8').split('\n').forEach((line, i) => {
    matchers.forEach((re, k) => {
      if (re.test(line)) hits.push(`${f}:${i + 1} (name #${k + 1})`);
    });
  });
}

if (hits.length) {
  console.error(`Client names found in ${hits.length} place(s):`);
  hits.forEach((h) => console.error(`  ${h}`));
  process.exit(1);
}
console.log(
  `OK: none of the ${names.length} names appear in ${[...DIRS, ...ROOT_FILES].join(', ')} (skipped: ${[...SKIP_FILES].join(', ')}).`,
);
