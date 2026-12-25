/**
 * The landing (canvas L4).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function openLanding(page: Page) {
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('canvas')).toHaveAttribute('data-drawn', '', { timeout: 15_000 });
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Nothing is drawn there.');
  return box;
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the landing has no axe violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openLanding(page);
    const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('it says what the app does, and offers the three ways in', async ({ page }) => {
  await openLanding(page);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Say where you’re going. We’ll pick the outfit.' }),
  ).toBeVisible();
  const main = page.getByRole('main');
  await expect(main.getByRole('button')).toHaveText([
    /^Suggest an outfit$/,
    /^Complete my outfit/,
    /^Check my outfit/,
  ]);
  // Saved waits for v2.
  const nav = page.getByRole('navigation').getByRole('button');
  await expect(nav).toHaveCount(2);
  await expect(nav.first()).toHaveText('How outfits are judged');
  await expect(page.getByRole('figure')).toContainText('For the office:');
  await expect(
    page.getByRole('img', { name: /olive soft blazer, light blue casual shirt/i }),
  ).toBeVisible();
});

test('the switch in the header changes between light and dark, and the outfit’s theme follows', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openLanding(page);
  const root = page.locator('html');
  const stage = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--stage'));
  const light = await stage();
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(root).toHaveAttribute('data-mode', 'dark');
  expect(await stage()).not.toBe(light);
  // Focus stays on the switch, which now offers the way back.
  const back = page.getByRole('button', { name: 'Switch to light theme' });
  await expect(back).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(root).toHaveAttribute('data-mode', 'light');
  expect(await stage()).toBe(light);
});

test('the page takes its theme from the outfit on it', async ({ page }) => {
  await openLanding(page);
  // Nothing is tinted before an outfit: the first-load stage has no chroma (tokens.css).
  const [, chroma, hue] = await page.evaluate(() =>
    (
      /oklch\((.*)\)/.exec(
        getComputedStyle(document.documentElement).getPropertyValue('--stage'),
      )?.[1] ?? ''
    )
      .split(' ')
      .map(Number),
  );
  expect(chroma).toBeGreaterThan(0);
  // Opposite the olive jacket's hue, about 120 (D67).
  expect(hue).toBeGreaterThan(280);
  expect(hue).toBeLessThan(330);
});

for (const [width, height] of [
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
] as const) {
  test(`at ${String(width)} × ${String(height)} nothing overflows or hides the outfit`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await openLanding(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    const figure = await page.locator('canvas').boundingBox();
    const stage = await page.getByRole('figure').boundingBox();
    const caption = await page.locator('figcaption').boundingBox();
    if (!figure || !stage || !caption) throw new Error('The stage is missing.');
    // The shoes stand clear of the caption, and the head is inside the stage.
    expect(figure.y + figure.height).toBeLessThanOrEqual(caption.y);
    expect(figure.y).toBeGreaterThanOrEqual(stage.y);
    expect(figure.height).toBeGreaterThan(300);
  });
}

test('at the design’s size it all fits without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLanding(page);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(900);
});

test('on a large monitor the words stay near an outfit that grows with the window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openLanding(page);
  const words = await boxOf(page.getByRole('heading', { level: 1 }));
  const stage = await boxOf(page.getByRole('figure'));
  const figure = await boxOf(page.locator('canvas'));
  expect(stage.x - words.x).toBeLessThan(1100);
  expect(figure.height).toBeGreaterThan(780);
});

test('a pasted link shows the preview picture, its words and what is in it', async ({ page }) => {
  await page.goto('./');
  const meta = (name: string) =>
    page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute('content');
  expect(await meta('og:title')).toBe('SuitTheDay');
  expect(await meta('og:description')).toBe(await meta('description'));
  expect(await meta('og:image:alt')).toContain('olive soft blazer');
  expect(await meta('twitter:card')).toBe('summary_large_image');

  // The address is absolute, since the apps that read it aren't on the site; here the build serves it.
  const image = new URL((await meta('og:image')) ?? '');
  expect(image.origin).toBe('https://suittheday.com');
  const size = await page.evaluate(async (path) => {
    const img = new Image();
    img.src = path;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight].map(String);
  }, image.pathname);
  expect(size).toEqual([await meta('og:image:width'), await meta('og:image:height')]);
});

test('the logo is there for browser tabs, Google and phone home screens', async ({ page }) => {
  await page.goto('./');
  const link = (selector: string) => page.locator(`head link${selector}`).getAttribute('href');
  const sizeOf = (path: string) =>
    page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return `${String(img.naturalWidth)}x${String(img.naturalHeight)}`;
    }, path);

  // The drawing for tabs, a plain icon for whatever can't read one, and iOS's own size.
  expect(await link('[rel="icon"][type="image/svg+xml"]')).toBe('/favicon.svg');
  expect(await sizeOf('/favicon.svg')).toBe('64x64');
  expect(await link('[rel="icon"][sizes]')).toBe('/favicon.ico');
  expect(await sizeOf('/favicon.ico')).toBe('48x48');
  expect(await link('[rel="apple-touch-icon"]')).toBe('/apple-touch-icon.png');
  expect(await sizeOf('/apple-touch-icon.png')).toBe('180x180');

  // Android reads its icons from the manifest.
  const manifest = await page.request.get((await link('[rel="manifest"]')) ?? 'missing');
  const { name, icons } = (await manifest.json()) as {
    name: string;
    icons: { src: string; sizes: string; purpose: string }[];
  };
  expect(name).toBe('SuitTheDay');
  expect(icons.map((icon) => icon.purpose)).toEqual(['any', 'any', 'maskable']);
  for (const icon of icons) expect(await sizeOf(icon.src)).toBe(icon.sizes);
});
