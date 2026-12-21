import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// GitHub Pages serves a project site from /<repo>/.
// BENCH=1 also builds bench.html, the phone benchmark; it never ships to the site.
const input = {
  main: 'index.html',
  ...(process.env.BENCH ? { bench: 'bench.html' } : {}),
};

export default defineConfig({
  base: '/styleversed/',
  plugins: [react()],
  build: {
    rolldownOptions: { input },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
