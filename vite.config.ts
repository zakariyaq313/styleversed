import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// GitHub Pages serves a project site from /<repo>/.
// BENCH=1 also builds bench.html, the phone benchmark; it never ships to the site.
// next.html is the redesign in progress: online at its own address until the cutover (D49, D64).
const input = {
  main: 'index.html',
  next: 'next.html',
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
