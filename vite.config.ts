import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// GitHub Pages serves a project site from /<repo>/.
// BENCH=1 also builds bench.html, the phone benchmark; it never ships to the site.
// NEXT=1 also builds next.html, the redesign in progress (D49): for e2e, not for the site.
const input = {
  main: 'index.html',
  ...(process.env.BENCH ? { bench: 'bench.html' } : {}),
  ...(process.env.NEXT ? { next: 'next.html' } : {}),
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
