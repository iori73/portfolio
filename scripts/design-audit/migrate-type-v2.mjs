// One-off codemod (2026-12-20): move site class strings onto the 8 styles of
// src/design/type-scale.js. usage: node scripts/design-audit/migrate-type-v2.mjs [--write]
// Prints a report of everything it could not decide (left for hand edits).
import fs from 'node:fs';
import path from 'node:path';

const WRITE = process.argv.includes('--write');
// One-off: it reads class names in their pre-v2 meaning (old text-title = 24px → subtitle).
// Run on v2 code it demotes every text-title, so refuse once the 8 styles are live.
if (fs.readFileSync('tailwind.config.js', 'utf8').includes('type-scale') && !process.argv.includes('--pre-v2-tree')) {
  console.error('migrate-type-v2: already migrated (tailwind.config.js uses type-scale.js). Not running again.');
  process.exit(1);
}
const PASS2 = process.argv.includes('--pass2'); // single-line strings that still hold an old name
const ROOTS = ['app', 'src', 'components'];
const SKIP = /node_modules|\/print\/|app\/print|src\/print|components\/ui\/|app\/\[locale\]\/proto\/|app\/preview|src\/design\/|\.backup$/;

const NAMED = {
  display: 'display', headline: 'headline', 'title-lg': 'title', title: 'subtitle', 'title-sm': 'subtitle',
  'body-lg': 'body-lg', 'body-lg-jp': 'body-lg', body: 'body', 'body-sm': 'body-sm', label: 'label', caption: 'label',
  'body-xs': 'body-sm', 'body-base': 'body', 'body-xl': 'body-lg', 'body-2xl': 'subtitle', 'body-3xl': 'subtitle', 'body-4xl': 'title',
  'heading-sm': 'subtitle', 'heading-base': 'subtitle', 'heading-lg': 'subtitle', 'heading-xl': 'title',
  'heading-2xl': 'headline', 'heading-3xl': 'headline', 'heading-4xl': 'display',
  'caption-xs': 'label', 'caption-sm': 'label', 'caption-base': 'label', 'caption-lg': 'label', 'caption-xl': 'label', 'caption-2xl': 'label',
};
const TW = { xs: 'body-sm', sm: 'body-sm', base: 'body', lg: 'body-lg', xl: 'subtitle', '2xl': 'subtitle', '3xl': 'title', '4xl': 'headline', '5xl': 'headline', '6xl': 'display', '7xl': 'display', '8xl': 'display', '9xl': 'display' };
const byPx = (px) => (px <= 15 ? 'body-sm' : px <= 18 ? 'body' : px <= 22 ? 'body-lg' : px <= 28 ? 'subtitle' : px <= 36 ? 'title' : px <= 56 ? 'headline' : 'display');
const RANK = ['', 'sm', 'md', 'lg', 'xl', '2xl'];

const DROP_WITH_TYPE = /^(leading-.+|tracking-.+|font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black|system|space-mono|space-grotesk|noto-sans-jp|sans|serif|mono|helvetica-neue|switzer|merriweather)|font-\[.+\]|uppercase|normal-case)$/;
const MONO = /(^|\s)(?:[a-z0-9-]+:)*font-(space-mono|mono|space-grotesk)(\s|$)/;
const TOKEN = /^((?:[a-z0-9-]+:)*)text-(.+)$/;

const report = [];
let changedFiles = 0, changedStrings = 0;

function mapSize(v, mono) {
  if (NAMED[v]) return NAMED[v] === 'body-sm' && mono ? 'label' : NAMED[v];
  if (TW[v]) return (v === 'xs' || v === 'sm') && mono ? 'label' : TW[v];
  const m = v.match(/^\[(\d+(?:\.\d+)?)(px|rem)\]$/);
  if (m) {
    const px = m[2] === 'rem' ? +m[1] * 16 : +m[1];
    if (px <= 12) return null; // illustration scale: hand-check
    const n = byPx(px);
    return n === 'body-sm' && mono ? 'label' : n;
  }
  return undefined; // not a size (color, align, …)
}

const OLD = /(^|[\s:])text-(xs|sm|base|lg|xl|[2-9]xl|body-(xs|base|xl|[2-4]xl)|heading-|caption|title-lg|title-sm|body-lg-jp|\[)/;
function transform(str, file) {
  if (PASS2 && !OLD.test(str)) return str;
  const parts = str.split(/(\s+)/);
  const toks = parts.filter((p, i) => i % 2 === 0 && p);
  const mono = MONO.test(str);
  const sizes = [];
  for (const t of toks) {
    const m = t.match(TOKEN);
    if (!m) continue;
    const r = mapSize(m[2], mono);
    if (r === undefined) continue;
    if (r === null) { report.push(`${file}: tiny size kept → ${t}`); continue; }
    sizes.push({ t, bp: m[1].split(':').filter(Boolean).find((x) => RANK.includes(x)) ?? '', other: m[1].split(':').filter((x) => x && !RANK.includes(x)), to: r });
  }
  const mono2 = mono && sizes.length === 0 && !/text-/.test(str) ? true : false;
  if (!sizes.length && !mono2) return str;
  let keep = null;
  if (sizes.length) {
    // the widest breakpoint wins (desktop intent); state variants (hover:) are dropped
    const plain = sizes.filter((s) => s.other.length === 0);
    keep = (plain.length ? plain : sizes).reduce((a, b) => (RANK.indexOf(b.bp) > RANK.indexOf(a.bp) ? b : a));
    const distinct = new Set(sizes.map((s) => s.to));
    if (distinct.size > 1) report.push(`${file}: ${sizes.map((s) => s.t).join(' ')} → text-${keep.to}`);
  }
  const sizeTokens = new Set(sizes.map((s) => s.t));
  const out = [];
  let placed = false;
  for (const t of toks) {
    const bare = t.replace(/^(?:[a-z0-9-]+:)*/, '');
    if (sizeTokens.has(t)) { if (!placed) { out.push(`text-${keep.to}`); placed = true; } continue; }
    if (DROP_WITH_TYPE.test(bare)) continue;
    out.push(t);
  }
  if (mono2) { out.unshift('text-label'); report.push(`${file}: mono without size → text-label: ${str}`); }
  return out.join(' ');
}

function processFile(f) {
  const rel = path.relative('.', f);
  const src = fs.readFileSync(f, 'utf8');
  const out = PASS2
    ? src.replace(/(["'`])((?:\\.|(?!\1)[^\\\n])*?)\1/g, (w, q, b) => (isClassy(b) && !b.includes('${') && /^[\w\s:\-\[\]\/.%#()]*$/.test(b) ? q + transformLoose(b, rel) + q : w))
    : scan(src, rel);
  if (out !== src) { changedFiles++; if (WRITE) fs.writeFileSync(f, out); }
}
const isClassy = (b) => /(^|[\s:])(text-|font-|leading-|tracking-)/.test(b);
// Walk code; rewrite string literals and template chunks. ${...} is scanned recursively.
function scan(code, rel) {
  let out = '', i = 0;
  while (i < code.length) {
    const c = code[i], n = code[i + 1];
    if (c === '/' && n === '/') { const e = code.indexOf('\n', i); const j = e < 0 ? code.length : e; out += code.slice(i, j); i = j; continue; }
    if (c === '/' && n === '*') { const e = code.indexOf('*/', i + 2); const j = e < 0 ? code.length : e + 2; out += code.slice(i, j); i = j; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1; while (j < code.length && code[j] !== c && code[j] !== '\n') { if (code[j] === '\\') j++; j++; }
      if (code[j] !== c) { out += c; i++; continue; } // not a string (JSX text apostrophe)
      const body = code.slice(i + 1, j);
      out += c + (isClassy(body) && /^[\w\s:\-\[\]\/.%#()]*$/.test(body) ? transformLoose(body, rel) : body) + c; i = j + 1; continue;
    }
    if (c === '`') {
      let j = i + 1, chunk = '', res = '`';
      while (j < code.length && code[j] !== '`') {
        if (code[j] === '\\') { chunk += code[j] + code[j + 1]; j += 2; continue; }
        if (code[j] === '$' && code[j + 1] === '{') {
          res += isClassy(chunk) ? transformLoose(chunk, rel) : chunk; chunk = '';
          let d = 1, k = j + 2; while (k < code.length && d) { if (code[k] === '{') d++; else if (code[k] === '}') d--; if (d) k++; }
          res += '${' + scan(code.slice(j + 2, k), rel) + '}'; j = k + 1; continue;
        }
        chunk += code[j]; j++;
      }
      res += (isClassy(chunk) ? transformLoose(chunk, rel) : chunk) + '`'; out += res; i = j + 1; continue;
    }
    out += c; i++;
  }
  return out;
}
function transformLoose(s, file) {
  const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
  const core = s.trim();
  if (!core) return s;
  const r = transform(core, file);
  if (r !== core) changedStrings++;
  return lead + r + trail;
}

const files = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (SKIP.test(p)) continue; e.isDirectory() ? walk(p) : /\.(tsx|ts|jsx|js)$/.test(e.name) && files.push(p); } };
ROOTS.forEach(walk);
files.forEach(processFile);
console.log(`files changed ${changedFiles}, strings ${changedStrings}${WRITE ? '' : ' (dry run)'}`);
console.log(report.join('\n'));
