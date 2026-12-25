import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/docs/**/*.mdx', '../src/ui/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  core: { disableTelemetry: true },
  // Storybook 11 sorts the sidebar when it builds its index, so the order lives here, not in preview.
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Foundations',
        [
          'Introduction',
          'Token roles',
          'Typography',
          'Shape',
          'Focus ring',
          'Icons',
          'Colour library',
          'Accessibility',
        ],
        'Parts',
        'Screens',
        'Coming in v2',
      ],
    },
  ],
  // The photo figure's baked garments, fetched by the figure worker from <base>figure/.
  // Storybook takes favicon.svg from here for its own tab.
  staticDirs: [
    { from: '../public/figure', to: 'figure' },
    { from: '../public/favicon.svg', to: 'favicon.svg' },
  ],
  // The app is served from the root of suittheday.com. Storybook is published one level below it,
  // at /storybook/, and its files refer to each other relatively.
  // Storybook's own bundles (the docs blocks, axe) are large; that is not the app's budget.
  viteFinal: (vite) => ({
    ...vite,
    base: './',
    build: { ...vite.build, chunkSizeWarningLimit: 2000 },
  }),
};

export default config;
