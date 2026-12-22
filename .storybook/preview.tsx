import type { Decorator, Preview } from '@storybook/react-vite';
import '../src/styles/index.css';

type Mode = 'light' | 'dark';

/** Every story renders in the mode chosen in the toolbar, the way the app sets it: on <html>. */
const withMode: Decorator = (Story, context) => {
  const mode: Mode = context.globals['mode'] === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset['mode'] = mode;
  // A docs page is Storybook's white; each story on it stands on the app's own page colour.
  if (context.viewMode === 'docs') {
    return (
      <div style={{ background: 'var(--surface)', color: 'var(--ink)' }}>
        <Story />
      </div>
    );
  }
  return <Story />;
};

const preview: Preview = {
  decorators: [withMode],
  // Every component gets a docs page: what it is, its props, and each of its stories.
  tags: ['autodocs'],
  globalTypes: {
    mode: {
      description: 'Light or dark theme',
      toolbar: {
        title: 'Mode',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { mode: 'light' },
  parameters: {
    layout: 'fullscreen',
    // The page ground comes from the theme tokens, not Storybook's backgrounds.
    backgrounds: { disable: true },
    // The a11y panel treats a violation as an error. In CI, tests/e2e/storybook.spec.ts runs axe
    // on every story and docs page in both modes and fails on any violation (CLAUDE.md §8.6).
    a11y: { test: 'error' },
    // Stories tagged 'phone' are also checked at 390.
    viewport: {
      options: {
        phone: { name: 'Phone · 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        phoneSmall: {
          name: 'Phone · 360',
          styles: { width: '360px', height: '800px' },
          type: 'mobile',
        },
        tablet: {
          name: 'Tablet · 768',
          styles: { width: '768px', height: '1024px' },
          type: 'tablet',
        },
        laptop: {
          name: 'Laptop · 1024',
          styles: { width: '1024px', height: '768px' },
          type: 'desktop',
        },
        desktop: {
          name: 'Desktop · 1440',
          styles: { width: '1440px', height: '900px' },
          type: 'desktop',
        },
      },
    },
  },
};

export default preview;
