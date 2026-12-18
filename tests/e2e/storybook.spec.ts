/**
 * Axe on every Storybook story and docs page, in light and dark (CLAUDE.md §8.6, §11).
 * The build publishes Storybook at /styleversed/storybook/; its index.json lists the entries, so a
 * new story is checked without touching this file. Stories tagged 'phone' are checked at 390 px.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

interface Entry {
  id: string;
  type: 'story' | 'docs';
  tags?: string[];
}

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function entries(page: Page): Promise<Entry[]> {
  const response = await page.request.get('./storybook/index.json');
  expect(response.ok()).toBe(true);
  const index = (await response.json()) as { entries: Record<string, Entry> };
  return Object.values(index.entries);
}

/** Opens one entry in Storybook's preview frame and waits for it to render with its fonts. */
async function open(page: Page, entry: Entry, mode: 'light' | 'dark') {
  const view = entry.type === 'docs' ? 'docs' : 'story';
  await page.goto(`./storybook/iframe.html?id=${entry.id}&viewMode=${view}&globals=mode:${mode}`);
  const root = entry.type === 'docs' ? '#storybook-docs .sbdocs-content' : '#storybook-root > *';
  await page.locator(root).first().waitFor();
  if (entry.type === 'story') {
    // A story is done once its play function and its afterEach hooks have run. The a11y add-on
    // runs axe in afterEach, and axe refuses to start while another run is going; waiting also
    // means a play function has opened what the story shows before we check it.
    await page.waitForFunction(() => {
      const preview = (window as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } })
        .__STORYBOOK_PREVIEW__;
      return preview?.currentRender?.phase === 'finished';
    });
  }
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('body.sb-show-errordisplay')).toHaveCount(0);
  return entry.type === 'docs' ? '#storybook-docs' : '#storybook-root';
}

for (const mode of ['light', 'dark'] as const) {
  test(`every story and docs page passes axe in ${mode} mode`, async ({ page }) => {
    const list = await entries(page);
    // One test walks every entry, so its budget grows with them: about a second each on CI,
    // with room to spare. A fixed limit failed once the index passed a hundred entries.
    test.setTimeout(Math.max(120_000, list.length * 3_000));
    for (const entry of list) {
      await test.step(entry.id, async () => {
        const phone = entry.tags?.includes('phone') ?? false;
        await page.setViewportSize(
          phone ? { width: 390, height: 844 } : { width: 1280, height: 900 },
        );
        const scope = await open(page, entry, mode);
        const results = await new AxeBuilder({ page }).include(scope).withTags(WCAG).analyze();
        expect(results.violations, entry.id).toEqual([]);
      });
    }
  });
}
