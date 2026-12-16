import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

const noEngineImports = {
  patterns: [
    { group: ['phaser', 'phaser/*'], message: 'Game rules and UI helpers must stay pure: no Phaser here.' },
    { group: ['**/scenes/**', '../scenes/*'], message: 'core/ and ui/ must not import scenes.' },
  ],
};

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'tests-hidden', '_hidden'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/core/**/*.ts', 'src/ui/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', noEngineImports],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use createRng(seed) from core/rng.ts.' },
        { object: 'Date', property: 'now', message: 'Time comes from dtMs, never the clock.' },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'performance'],
    },
  },
);
