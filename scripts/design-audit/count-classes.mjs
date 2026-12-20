// Design-system audit: classify every Tailwind-ish token in source files.
// usage: node scripts/design-audit/count-classes.mjs . out.json
// (skips app/print, src/print, components/ui; 2026-12-19 baseline in docs/architecture/design-system-audit-2026-12.md)
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
const dirs = ['app', 'src', 'components'];
const exts = new Set(['.tsx', '.ts', '.jsx', '.js', '.mdx']);
const skip = /node_modules|\.next|_archive|\/print\/|app\/print|src\/print|components\/ui\//;

const files = [];
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (skip.test(p)) continue;
    if (e.isDirectory()) walk(p);
    else if (exts.has(path.extname(e.name))) files.push(p);
  }
}
for (const d of dirs) if (fs.existsSync(path.join(root, d))) walk(path.join(root, d));

// Named tokens defined in tailwind.config.js / globals.css
const namedSize = new Set(['display','headline','title-lg','title','title-sm','body-lg','body-lg-jp','body','body-sm','label','caption']);
const legacySize = new Set(['body-xs','body-base','body-xl','body-2xl','body-3xl','body-4xl','heading-sm','heading-base','heading-lg','heading-xl','heading-2xl','heading-3xl','heading-4xl','caption-xs','caption-sm','caption-base','caption-lg','caption-xl','caption-2xl']);
const twSize = new Set(['xs','sm','base','lg','xl','2xl','3xl','4xl','5xl','6xl','7xl','8xl','9xl']);
const colorTokens = /^(ink|ink-secondary|ink-tertiary|ink-muted|surface|surface-muted|surface-raised|line-subtle|line-section|accent|border|input|ring|background|foreground|primary|secondary|destructive|muted|popover|card)(-foreground)?(\/\d+)?$/;
const twPalette = /^(white|black|transparent|current|inherit|(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})(\/\d+)?$/;
const fontFamilies = new Set(['system','space-mono','noto-sans-jp','space-grotesk','sans','serif','mono']);
const weights = new Set(['thin','extralight','light','normal','medium','semibold','bold','extrabold','black']);
const leadingNamed = new Set(['none','tight','snug','normal','relaxed','loose','3','4','5','6','7','8','9','10']);
const trackingNamed = new Set(['display','heading','label','caps']);
const trackingTw = new Set(['tighter','tight','normal','wide','wider','widest']);
const radiusNamed = new Set(['media','card','pill','lg','md','sm']);
const shadowNamed = new Set(['elevation-1','elevation-2','elevation-3']);

const R = {}; // category -> class -> {n, files:Set}
const add = (cat, k, f) => {
  R[cat] ??= {};
  R[cat][k] ??= { n: 0, files: new Set() };
  R[cat][k].n++;
  R[cat][k].files.add(f);
};
const bp = {};
const hexInCode = {};

const tokenRe = /(?<![\w-])((?:[a-z0-9-]+:|\[[^\]\s]+\]:)*)(-?)([a-z][a-z0-9]*(?:-[a-z0-9./]+)*(?:-\[[^\]\s'"`]+\])?)(?![\w-])/g;

for (const f of files) {
  const rel = path.relative(root, f);
  const src = fs.readFileSync(f, 'utf8');
  // only look inside string literals / template literals
  const strings = src.match(/(["'`])(?:\\.|(?!\1)[^\\])*\1/gs) ?? [];
  for (const s of strings) {
    if (s.length > 4000) continue;
    for (const m of s.matchAll(tokenRe)) {
      const variants = m[1];
      const cls = m[3];
      for (const v of variants.split(':').filter(Boolean)) if (/^(sm|md|lg|xl|2xl|max-\w+|min-\[.+\]|max-\[.+\])$/.test(v)) add('breakpoint', v, rel);
      let mm;
      // font size
      if ((mm = cls.match(/^text-(.+)$/))) {
        const v = mm[1];
        if (namedSize.has(v)) add('size', 'named:' + v, rel);
        else if (legacySize.has(v)) add('size', 'legacy:' + v, rel);
        else if (twSize.has(v)) add('size', 'tw:' + v, rel);
        else if (/^\[\d+(\.\d+)?(px|rem|em)\]$/.test(v) || /^\[(clamp|calc|var)/.test(v)) add('size', 'arb:' + v, rel);
        else if (colorTokens.test(v)) add('color', 'token:text-' + v, rel);
        else if (twPalette.test(v)) add('color', 'tw:text-' + v, rel);
        else if (/^\[(#|rgb|hsl|color)/.test(v)) add('color', 'arb:text-' + v, rel);
        else if (/^(left|right|center|justify|start|end|ellipsis|clip|wrap|nowrap|balance|pretty)$/.test(v)) {}
        else add('unknown', 'text-' + v, rel);
        continue;
      }
      if ((mm = cls.match(/^(bg|border|fill|stroke|ring|outline|decoration|from|via|to|divide|placeholder|caret|accent|shadow)-(.+)$/))) {
        const [, p, v] = mm;
        if (p === 'shadow') {
          if (shadowNamed.has(v)) add('shadow', 'named:' + v, rel);
          else if (/^(sm|md|lg|xl|2xl|inner|none)$/.test(v)) add('shadow', 'tw:' + v, rel);
          else if (v.startsWith('[')) add('shadow', 'arb:' + v, rel);
          continue;
        }
        const vv = v.replace(/^(t|b|l|r|x|y)-/, '');
        if (colorTokens.test(vv)) add('color', 'token:' + p + '-' + vv, rel);
        else if (twPalette.test(vv)) add('color', 'tw:' + p + '-' + vv, rel);
        else if (/^\[(#|rgb|hsl|color|var)/.test(vv)) add('color', 'arb:' + p + '-' + vv, rel);
        continue;
      }
      if ((mm = cls.match(/^font-(.+)$/))) {
        const v = mm[1];
        if (weights.has(v)) add('weight', v, rel);
        else if (fontFamilies.has(v)) add('family', v, rel);
        else if (v.startsWith('[')) add('weight', 'arb:' + v, rel);
        else add('family', 'UNDEFINED:' + v, rel);
        continue;
      }
      if ((mm = cls.match(/^leading-(.+)$/))) { add('leading', (leadingNamed.has(mm[1]) ? 'tw:' : mm[1].startsWith('[') ? 'arb:' : '?:') + mm[1], rel); continue; }
      if ((mm = cls.match(/^tracking-(.+)$/))) { add('tracking', (trackingNamed.has(mm[1]) ? 'named:' : trackingTw.has(mm[1]) ? 'tw:' : mm[1].startsWith('[') ? 'arb:' : '?:') + mm[1], rel); continue; }
      if ((mm = cls.match(/^rounded(?:-(?:t|b|l|r|tl|tr|bl|br|s|e))?(?:-(.+))?$/))) { const v = mm[1] ?? 'DEFAULT'; add('radius', (radiusNamed.has(v) ? 'named:' : v.startsWith('[') ? 'arb:' : 'tw:') + v, rel); continue; }
      if ((mm = cls.match(/^-?(p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|bottom|left|right)-(.+)$/))) {
        const v = mm[2];
        if (v.startsWith('[')) add('spacing', 'arb:' + mm[1] + '-' + v, rel);
        else if (/^\d+(\.5)?$/.test(v)) add('spacing', 'tw:' + (parseFloat(v) * 4) + 'px', rel);
        else add('spacing', 'kw:' + v, rel);
        continue;
      }
      if ((mm = cls.match(/^(w|h|min-w|min-h|max-w|max-h|size|basis)-\[(.+)\]$/))) { add('sizing', 'arb:' + mm[1] + '-[' + mm[2] + ']', rel); continue; }
      if ((mm = cls.match(/^z-(.+)$/))) { add('z', mm[1], rel); continue; }
      if ((mm = cls.match(/^(duration|ease|delay)-(.+)$/))) { add('motion', mm[1] + '-' + mm[2], rel); continue; }
      if ((mm = cls.match(/^opacity-(.+)$/))) { add('opacity', mm[1], rel); continue; }
    }
  }
  // inline style values
  for (const m of src.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g)) { hexInCode[m[0].toLowerCase()] ??= new Set(); hexInCode[m[0].toLowerCase()].add(rel); }
  for (const m of src.matchAll(/fontSize:\s*['"`]?([\d.]+(?:px|rem|em)?)/g)) add('size', 'inline-style:' + m[1], rel);
  for (const m of src.matchAll(/(?:lineHeight|letterSpacing):\s*['"`]?([^,'"`}\n]+)/g)) add('inline-type', m[0].split(':')[0] + ':' + m[1].trim(), rel);
}

const out = {};
for (const [cat, o] of Object.entries(R)) {
  out[cat] = Object.entries(o).map(([k, v]) => ({ k, n: v.n, files: v.files.size })).sort((a, b) => b.n - a.n);
}
out.hexInCode = Object.entries(hexInCode).map(([k, v]) => ({ k, files: [...v] })).sort((a, b) => b.files.length - a.files.length);
out.fileCount = files.length;
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));

// summary
const sum = (cat, pre) => (out[cat] ?? []).filter((x) => x.k.startsWith(pre)).reduce((a, x) => a + x.n, 0);
console.log('files', files.length);
for (const cat of Object.keys(R)) {
  const groups = {};
  for (const x of out[cat]) { const g = x.k.includes(':') ? x.k.split(':')[0] : 'all'; groups[g] = (groups[g] ?? 0) + x.n; }
  console.log(cat.padEnd(12), JSON.stringify(groups));
}
