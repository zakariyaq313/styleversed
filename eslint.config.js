import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const COLORJS_TEST_ONLY = {
  name: 'colorjs.io',
  message: 'colorjs.io is a test-only reference oracle.',
};

export default tseslint.config(
  {
    ignores: [
      'dist',
      'coverage',
      'playwright-report',
      'test-results',
      'design-reference',
      'storybook-static',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ['**/*.js'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ['src/**/*.{ts,tsx}', '.storybook/**/*.{ts,tsx}'],
    ...jsxA11y.flatConfigs.strict,
    languageOptions: { ...jsxA11y.flatConfigs.strict.languageOptions, globals: globals.browser },
  },
  {
    files: ['src/**/*.{ts,tsx}', '.storybook/**/*.{ts,tsx}'],
    ...reactHooks.configs.flat['recommended-latest'],
  },
  {
    // CLAUDE.md §4: colorjs.io is the test oracle only; our own colour maths is the product.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.ts', 'src/**/*.test-helpers.ts'],
    rules: { 'no-restricted-imports': ['error', { paths: [COLORJS_TEST_ONLY] }] },
  },
  {
    // CLAUDE.md §5: the pure cores must not depend on React. (Repeats the colorjs rule,
    // because a later block's rule options replace an earlier block's.)
    files: ['src/color/**', 'src/engine/**', 'src/theme/**', 'src/figure/**'],
    ignores: ['src/**/*.test.ts', 'src/**/*.test-helpers.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [COLORJS_TEST_ONLY],
          patterns: [
            {
              group: ['react', 'react-dom', 'react/*', 'react-dom/*'],
              message: 'color/, engine/, theme/ and figure/ must stay framework-free.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['*.config.{ts,js}', 'tests/**'],
    languageOptions: { globals: globals.node },
  },
  prettier,
);
