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
        // The props table on a docs page is Storybook's own interface, not ours.
        const results = await new AxeBuilder({ page })
          .include(scope)
          .exclude('.docblock-argstable')
          .withTags(WCAG)
          .analyze();
        expect(results.violations, entry.id).toEqual([]);
      });
    }
  });
}

/** What axe can't see in the shared parts: focus on an unavailable control, and forced colours. */
const story = (id: string): Entry => ({ id, type: 'story' });

for (const mode of ['light', 'dark'] as const) {
  for (const part of ['button', 'roundbutton', 'chip', 'switch']) {
    test(`an unavailable ${part} shows its focus ring in ${mode} mode`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' }); // the ring at rest, not fading in
      await open(page, story(`parts-${part}--unavailable`), mode);
      await page.keyboard.press('Tab');
      const control = page.locator('#storybook-root [aria-disabled="true"]');
      await expect(control).toBeFocused();
      const ring = await control.evaluate((el, onStage) => {
        const style = getComputedStyle(el);
        const token = (name: string) => style.getPropertyValue(name);
        // The fade on the control fades its ring too, so measure the ring as painted.
        const context = document.createElement('canvas').getContext('2d');
        if (!context) throw new Error('no canvas');
        const luminance = () => {
          const [r = 0, g = 0, b = 0] = [...context.getImageData(0, 0, 1, 1).data].map((v) => {
            const c = v / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        context.fillStyle = token(onStage ? '--stage' : '--surface');
        context.fillRect(0, 0, 1, 1);
        const ground = luminance();
        context.globalAlpha = Number(style.opacity);
        context.fillStyle = token('--focus-outer');
        context.fillRect(0, 0, 1, 1);
        const outer = luminance();
        return {
          shadow: style.boxShadow,
          contrast: (Math.max(ground, outer) + 0.05) / (Math.min(ground, outer) + 0.05),
        };
      }, part === 'roundbutton');
      expect(ring.shadow).toContain('4px');
      expect(ring.contrast).toBeGreaterThanOrEqual(3);
    });
  }
}

test.describe('in forced colours (Windows High Contrast)', () => {
  test.use({ contextOptions: { forcedColors: 'active' } });

  /** The colour painted at the middle of each match. */
  async function centres(page: Page, selector: string): Promise<string[]> {
    const found: string[] = [];
    for (const item of await page.locator(selector).all()) {
      const png = (await item.screenshot()).toString('base64');
      found.push(
        await page.evaluate(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const context = document.createElement('canvas').getContext('2d');
          if (!context) throw new Error('no canvas');
          context.drawImage(image, -Math.floor(image.width / 2), -Math.floor(image.height / 2));
          return [...context.getImageData(0, 0, 1, 1).data].join(' ');
        }, png),
      );
    }
    return found;
  }

  test('the switch tells on from off', async ({ page }) => {
    const track = page.locator('[role="switch"] [aria-hidden="true"]');
    await open(page, story('parts-switch--off'), 'light');
    const off = await track.screenshot();
    await open(page, story('parts-switch--on'), 'light');
    expect((await track.screenshot()).equals(off)).toBe(false);
  });

  test('the steps tell the current one from the next', async ({ page }) => {
    const second = page.locator('li:nth-child(2) [aria-hidden="true"]');
    await open(page, story('parts-steps--first'), 'light');
    const next = await second.screenshot();
    await open(page, story('parts-steps--second'), 'light');
    expect((await second.screenshot()).equals(next)).toBe(false);
  });

  for (const [id, selector, count] of [
    ['parts-colourtile--row', '[role="radio"] > span:first-child', 7],
    ['parts-piecerow--list', 'button > span:first-child:not([aria-hidden])', 2],
    [
      'coming-in-v2-savedcard--default',
      'button > span:nth-child(2) [aria-hidden="true"] > span',
      4,
    ],
  ] as const) {
    test(`${id} keeps its colours`, async ({ page }) => {
      await open(page, story(id), 'light');
      const colours = await centres(page, selector);
      expect(colours).toHaveLength(count);
      expect(new Set(colours).size).toBe(count);
    });
  }
});
