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
const needles = names.map((n) => String(n).toLowerCase());

const DIRS = ['src', 'app', 'components', 'messages', 'public'];
const EXT = /\.(tsx?|jsx?|mjs|json|md|mdx|txt|html|svg|xml)$/i;
const SKIP = new Set(['node_modules', '.next', '.git']);

const hits = [];
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else if (EXT.test(entry)) {
      const lines = readFileSync(full, 'utf8').split('\n');
      lines.forEach((line, i) => {
        const lower = line.toLowerCase();
        needles.forEach((n, k) => {
          if (lower.includes(n)) hits.push(`${path.relative(ROOT, full)}:${i + 1} (name #${k + 1})`);
        });
      });
    }
  }
}
for (const d of DIRS) if (existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d));

if (hits.length) {
  console.error(`Client names found in ${hits.length} place(s):`);
  hits.forEach((h) => console.error(`  ${h}`));
  process.exit(1);
}
console.log(`OK: none of the ${names.length} names appear in ${DIRS.join(', ')}.`);
