/**
 * The screenshot review loop (CLAUDE.md §11). Not a test: it photographs the app at the design's
 * widths in both modes, for a person to look at before a UI task is called done.
 *
 *   REVIEW=1 pnpm exec playwright test review
 *
 * Shots land in tests/e2e/__screenshots__/review/ (git-ignored). Light, dark and saturated outfits
 * join the set once results exist (session 13) and deriveTheme themes them (session 10).
 */
import { test } from '@playwright/test';

const WIDTHS = [1440, 1024, 768, 390];
const DIR = 'tests/e2e/__screenshots__/review';

test.skip(!process.env.REVIEW, 'Set REVIEW=1 to take review screenshots.');

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of WIDTHS) {
    test(`step 1 · ${colorScheme} · ${String(width)}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await page.goto('./');
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: `${DIR}/step1-${colorScheme}-${String(width)}.png`,
        fullPage: true,
      });
    });
  }

  test(`step 1 · ${colorScheme} · keyboard focus on Continue`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    await page.evaluate(() => document.fonts.ready);
    for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
    await page.screenshot({ path: `${DIR}/step1-${colorScheme}-focus.png` });
  });
}
