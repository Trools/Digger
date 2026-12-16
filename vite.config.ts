import { defineConfig } from 'vite';

// Relative base so preview deployments work under any URL path.
export default defineConfig({
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 2000 },
});
