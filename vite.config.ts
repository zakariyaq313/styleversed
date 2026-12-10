import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// GitHub Pages serves a project site from /<repo>/.
// BENCH=1 also builds bench.html, the phone benchmark; it never ships to the site.
const bench = Boolean(process.env.BENCH);

export default defineConfig({
  base: '/styleversed/',
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: bench ? { main: 'index.html', bench: 'bench.html' } : { main: 'index.html' },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
