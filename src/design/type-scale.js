// Type system v2 — the single source of truth for text styles.
// One named style fixes size, line-height, letter-spacing, weight and family together.
// Code reads it (CSS is generated from it), Figma mirrors it (text styles of the same
// names), docs/architecture/design-system.md describes it. Nothing else sets type.
//
// Scale: one ladder, base 17px, ratio 1.25 (major third), rounded to whole px.
//   step  -1   0   1   2   3   4   5   6   7
//   px    14  17  21  27  33  42  52  65  81
// Each style picks one step for small screens (sp) and one for >=768px (pc).
// Japanese (`:lang(ja)`) is the pair of each style: CJK glyphs fill the em box, so at the
// same px they read ~1.14x larger than Latin. Heading/lead sizes are scaled by 0.875
// (the old body-lg-jp ratio, 0.857, rounded to 7/8) so EN and JP look the same size;
// body sizes stay equal for legibility. JP gets more leading and no negative tracking.
// JP headings are 500: CJK strokes read heavier, so Noto 500 pairs with SF 600 (and
// Figma's Noto Sans JP has no 600). body-lg/body are 300 in both languages (SF / Segoe UI /
// Roboto Light, Noto Sans JP Light), in ink: at ~18px, 400 in dark ink read heavy
// (owner, 2026-12-20; 12-19 had tried 400). body-sm and label stay 400.
// display and headline are 500 in both languages: at 52–81px SF 600 read too bold (owner, 2026-12-20).
// title and below keep SF 600 in EN, so small headings still stand out from the 300 body.
// Latin-only strings (the name "Iori Kawano", English labels like "Timeline") are English
// on JP pages too: mark them lang="en" so they keep the EN style. Mixed lines ("Figmaで")
// stay in the page language.
// CommonJS so tailwind.config.js can require it.

const STEPS = [14, 17, 21, 27, 33, 42, 52, 65, 81]; // index 0 = step -1
const step = (n) => STEPS[n + 1];
const JP_RATIO = 0.875;

const FAMILY = {
  sans: "-apple-system, 'Segoe UI', system-ui, Roboto, 'Helvetica Neue', Arial, sans-serif",
  jp: "var(--font-noto-sans-jp), 'Hiragino Sans', sans-serif",
  mono: "var(--font-space-mono), ui-monospace, var(--font-noto-sans-jp), monospace",
};

/** @typedef {{sp:number, pc:number, lh:number, ls:string, weight:number}} Spec */
/** @type {Record<string, {use:string, family:'sans'|'mono', en:Spec, jp:Spec}>} */
const STYLES = {
  display: {
    use: 'Home hero only — the one largest line on the site',
    family: 'sans',
    en: { sp: step(4), pc: step(7), lh: 1.02, ls: '-0.025em', weight: 500 },
    jp: { sp: 37, pc: 71, lh: 1.2, ls: '0', weight: 500 },
  },
  headline: {
    use: 'Page title (h1): Work, CV, a case study name',
    family: 'sans',
    en: { sp: step(3), pc: step(5), lh: 1.08, ls: '-0.02em', weight: 500 },
    jp: { sp: 29, pc: 46, lh: 1.3, ls: '0', weight: 500 },
  },
  title: {
    use: 'Section heading (h2)',
    family: 'sans',
    en: { sp: step(2), pc: step(3), lh: 1.15, ls: '-0.012em', weight: 600 },
    jp: { sp: 24, pc: 29, lh: 1.4, ls: '0', weight: 500 },
  },
  subtitle: {
    use: 'Sub-section heading (h3), card and role titles',
    family: 'sans',
    en: { sp: step(1), pc: step(2), lh: 1.25, ls: '-0.005em', weight: 500 },
    jp: { sp: 18, pc: 24, lh: 1.5, ls: '0', weight: 500 },
  },
  'body-lg': {
    use: 'Lead and long reading text (case study paragraphs, hero lines)',
    family: 'sans',
    en: { sp: step(0), pc: step(1), lh: 1.55, ls: '0', weight: 300 },
    jp: { sp: 17, pc: 18, lh: 1.9, ls: '0.02em', weight: 300 },
  },
  body: {
    use: 'Default text: UI copy, short paragraphs, list items',
    family: 'sans',
    en: { sp: step(0), pc: step(0), lh: 1.6, ls: '0', weight: 300 },
    jp: { sp: 17, pc: 17, lh: 1.85, ls: '0.02em', weight: 300 },
  },
  'body-sm': {
    use: 'Secondary text: summaries under a title, notes',
    family: 'sans',
    en: { sp: step(-1), pc: step(-1), lh: 1.5, ls: '0', weight: 400 },
    jp: { sp: 14, pc: 14, lh: 1.75, ls: '0.02em', weight: 400 },
  },
  label: {
    use: 'Tags, dates, meta, figure captions, buttons — the code voice',
    family: 'mono',
    en: { sp: step(-1), pc: step(-1), lh: 1.4, ls: '0', weight: 400 },
    jp: { sp: 14, pc: 14, lh: 1.5, ls: '0', weight: 400 },
  },
};

// Sanity: JP pairs follow the ratio for display..body-lg (never below body).
for (const [name, s] of Object.entries(STYLES)) {
  if (['display', 'headline', 'title', 'subtitle', 'body-lg'].includes(name)) {
    for (const bp of ['sp', 'pc']) {
      const want = Math.max(STYLES.body.jp[bp], Math.round(s.en[bp] * JP_RATIO));
      if (s.jp[bp] !== want) throw new Error(`type-scale: ${name}.jp.${bp} is ${s.jp[bp]}, ratio gives ${want}`);
    }
  }
}

/**
 * CSS for every style. `scope` prefixes selectors (the /proto page passes '.type-v2').
 * Sizes are CSS variables so a breakpoint swaps them in one place.
 */
function toCSS(scope = '') {
  const S = scope ? scope + ' ' : '';
  const root = scope || ':root';
  const vars = (bp) =>
    Object.entries(STYLES)
      .map(([n, s]) => `--type-${n}:${s.en[bp]}px;--type-${n}-jp:${s.jp[bp]}px;`)
      .join('');
  let css = `${root}{${vars('sp')}}@media (min-width:768px){${root}{${vars('pc')}}}`;
  for (const [n, s] of Object.entries(STYLES)) {
    const fam = FAMILY[s.family];
    css += `${S}.text-${n}{font-family:${fam};font-size:var(--type-${n});line-height:${s.en.lh};letter-spacing:${s.en.ls};font-weight:${s.en.weight};}`;
    css += `${S}.text-${n}:lang(ja){font-family:${s.family === 'mono' ? fam : FAMILY.jp};font-size:var(--type-${n}-jp);line-height:${s.jp.lh};letter-spacing:${s.jp.ls};font-weight:${s.jp.weight};}`;
  }
  return css;
}

/**
 * Tailwind plugin parts: CSS variables on :root (swapped at 768px) and one utility per
 * style, `text-<name>`, whose `:lang(ja)` rule is the Japanese pair.
 */
function toTailwind() {
  const vars = (bp) =>
    Object.fromEntries(
      Object.entries(STYLES).flatMap(([n, s]) => [
        [`--type-${n}`, `${s.en[bp]}px`],
        [`--type-${n}-jp`, `${s.jp[bp]}px`],
      ]),
    );
  const base = { ':root': vars('sp'), '@media (min-width: 768px)': { ':root': vars('pc') } };
  const utilities = {};
  for (const [n, s] of Object.entries(STYLES)) {
    utilities[`.text-${n}`] = {
      fontFamily: FAMILY[s.family],
      fontSize: `var(--type-${n})`,
      lineHeight: String(s.en.lh),
      letterSpacing: s.en.ls,
      fontWeight: String(s.en.weight),
      // :where() keeps the JP pair at the same specificity as the style itself, so a
      // weight utility (font-semibold) next to it still wins in both languages.
      '&:where(:lang(ja))': {
        fontFamily: s.family === 'mono' ? FAMILY.mono : FAMILY.jp,
        fontSize: `var(--type-${n}-jp)`,
        lineHeight: String(s.jp.lh),
        letterSpacing: s.jp.ls,
        fontWeight: String(s.jp.weight),
      },
    };
  }
  return { base, utilities };
}

module.exports = { STEPS, JP_RATIO, FAMILY, STYLES, toCSS, toTailwind };
