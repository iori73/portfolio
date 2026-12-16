import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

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
    // Plain .js files here are CommonJS (scripts/, tailwind.config.js, prototypes).
    // `eslint .` now lints them too; `next lint` only covered app/src/components.
    files: ['**/*.js', '**/*.cjs'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
]);
