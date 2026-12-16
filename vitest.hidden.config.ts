import { defineConfig } from 'vitest/config';

// Used only by CI (scripts/run-hidden.mjs). Hidden tests are copied into tests-hidden/ at run time.
export default defineConfig({
  test: {
    include: ['tests-hidden/**/*.test.ts'],
    environment: 'node',
    passWithNoTests: true,
  },
});
