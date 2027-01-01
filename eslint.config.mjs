import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const STYLES = 'display|headline|title|subtitle|body-lg|body|body-sm|label';
const TYPE_BANS = [
  [String.raw`(^|[\s:])text-\[[0-9.]+(px|rem|em)\]`, 'Hard-coded font size. Use one of the 8 text styles (text-body …).'],
  [String.raw`(^|[\s:])text-(xs|sm|base|lg|xl|[2-9]xl)(\s|$)`, "Tailwind's own size. Use one of the 8 text styles (text-body …)."],
  [String.raw`(^|[\s:])text-(heading-|caption|body-(xs|base|xl|[2-4]xl)(\s|$)|title-(lg|sm)(\s|$)|body-lg-jp)`, 'Retired style name (it no longer exists, so it does nothing). Use one of the 8 text styles.'],
  [String.raw`(^|[\s:])(leading-(?!none(\s|$))|tracking-)`, 'Line-height and tracking come with the text style. Remove it.'],
  [String.raw`(^|[\s:])font-(thin|extralight|light|medium|bold|extrabold|black|sans|serif|mono|system|space-mono|space-grotesk|noto-sans-jp|helvetica-neue|\[)`, 'Weight and family come with the text style. For emphasis or a selected state use font-semibold.'],
  [String.raw`(^|\s)[a-z0-9-]*:text-(${STYLES})(\s|$)`, 'Text styles already switch size at 768px. Remove the breakpoint variant.'],
];
// One selector per ban for string literals and one for template chunks.
// esquery reads the pattern between slashes, so a pattern must not contain one.
function typeRules() {
  return TYPE_BANS.flatMap(([re, message]) => {
    if (re.includes('/')) throw new Error(`type rule pattern must not contain "/": ${re}`);
    return [
      { selector: `Literal[value=/${re}/]`, message },
      { selector: `TemplateElement[value.raw=/${re}/]`, message },
    ];
  }).concat({
    selector: "JSXAttribute[name.name='style'] Property[key.name=/^(fontSize|fontWeight|fontFamily|lineHeight|letterSpacing)$/]",
    message: 'Text is set by the 8 text styles, not inline style. Use a text-* class.',
  });
}

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    // Defaults of eslint-config-next, re-declared because globalIgnores overrides them.
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Carried over from the old .eslintrc.json.
    '_archive/**',
    '.claude/**',
    // Imported by scripts/import-data-piece.mjs; its source lives outside this repo.
    'public/experiment/data-visualization/*/piece/**',
  ]),
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      // New in eslint-plugin-react-hooks v7 (shipped with eslint-config-next 16):
      // React Compiler rules. Existing code trips them in ~40 places; downgraded
      // to warnings so they can be fixed component by component instead of in
      // one mass rewrite.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/purity': 'warn',
    },
  },
  {
    // Type system v2: text is set only by the 8 named styles in src/design/type-scale.js
    // (text-display … text-label). Nothing else may set size, line-height, tracking,
    // weight or family. Weight changes only to mark emphasis or a selected state, and
    // only with font-semibold (font-normal resets it). leading-none is allowed for
    // centring one glyph in an icon. See docs/architecture/design-system.md.
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
    ignores: [
      'components/ui/**', // shadcn: keeps Tailwind's own sizes
      'app/print/**', // PDF tree: its own text-pdf-* scale in print units
      'src/print/**',
      'src/cv/fontClasses.ts', // PDF font classes
      'app/preview/**', // isolated look experiment
      'app/[[]locale[]]/proto/**', // prototype pages (not linked)
      // Illustrations that draw other UIs or data at reduced scale (content, not text):
      'components/work/figma-plugins/PluginCardDeckThumb.tsx',
      'components/work/ukiyoe/ColorAnalysisGrid.tsx',
      'components/work/ukiyoe/ColorSystemViz.tsx',
      'components/work/ukiyoe/TimelineShowcase.tsx',
      'components/work/ukiyoe/KushiDangoShowcase.tsx',
      'components/GymSystemDiagram.tsx',
    ],
    rules: {
      'no-restricted-syntax': ['error', ...typeRules()],
    },
  },
  {
    // Plain .js files here are CommonJS (scripts/, tailwind.config.js, prototypes).
    // `eslint .` now lints them too; `next lint` only covered app/src/components.
    files: ['**/*.js', '**/*.cjs'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
]);
