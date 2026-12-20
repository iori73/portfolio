// One-off codemod (type system v2): on elements that carry a text style and hold one text
// child, add lang so English-only text keeps the EN style on JP pages (and is read as English).
//   <h2 className="text-headline">{t('x')}</h2>  ->  <h2 lang={latinLang(t('x'))} className=…>
//   <h1 className="text-headline">About</h1>    ->  <h1 lang="en" className=…>
// usage: node scripts/design-audit/mark-latin.mjs [--write]
import fs from 'node:fs';
import path from 'node:path';
const WRITE = process.argv.includes('--write');
const SKIP = /node_modules|\/print\/|app\/\[locale\]\/proto\/|components\/ui\/|app\/preview|backup/;
const CJK = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
const RE = /<([a-z][a-z0-9]*)(\s(?:(?!=>)[^<>])*?className=(?:(?!=>)[^<>])*?\btext-(?:display|headline|title|subtitle|body-lg|body|body-sm)\b(?:(?!=>)[^<>])*?)>(\{[^{}<>]+\}|[^<>{}\n]*[A-Za-z][^<>{}\n]*)<\/\1>/g;
let files = 0, marks = 0;
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (SKIP.test(p)) continue; if (e.isDirectory()) walk(p); else if (/\.tsx$/.test(e.name)) one(p); } };
function one(f) {
  const src = fs.readFileSync(f, 'utf8'); let needImport = false;
  let out = src.replace(RE, (m, tag, attrs, child) => {
    if (/\slang=/.test(attrs) || /^\s*\/\//.test(m)) return m;
    if (child.startsWith('{')) {
      const expr = child.slice(1, -1).trim();
      if (/^(\/\*|')/.test(expr) || /^[A-Z]/.test(expr)) return m;
      needImport = true; marks++;
      return `<${tag} lang={latinLang(${expr})}${attrs}>${child}</${tag}>`;
    }
    if (CJK.test(child) || !child.trim()) return m;
    marks++;
    return `<${tag} lang="en"${attrs}>${child}</${tag}>`;
  });
  // skip commented-out lines that got touched
  out = out.split('\n').map((l, i) => (/^\s*\/\//.test(l) ? src.split('\n')[i] ?? l : l)).join('\n');
  if (needImport && !/import \{[^}]*\blatinLang\b/.test(out)) {
    const lines = out.split('\n'); let last = -1;
    lines.forEach((l, i) => { if (/^import .* from /.test(l)) last = i; });
    lines.splice(last + 1, 0, "import { latinLang } from '@/src/lib/locale';");
    out = lines.join('\n');
  }
  if (out !== src) { files++; if (WRITE) fs.writeFileSync(f, out); console.log(path.relative('.', f)); }
}
['app', 'src', 'components'].forEach(walk);
console.log(`files ${files}, marks ${marks}${WRITE ? '' : ' (dry run)'}`);
