/**
 * The screenshot review loop (CLAUDE.md §11). Not a test: it photographs every screen at the design's
 * widths in both modes, for a person to look at before a UI task is called done.
 *
 *   REVIEW=1 pnpm exec playwright test review
 *
 * Shots land in tests/e2e/__screenshots__/review/ (git-ignored).
 */
import { test, type Page } from '@playwright/test';

const WIDTHS = [1440, 1024, 768, 390];
const DIR = 'tests/e2e/__screenshots__/review';

test.skip(!process.env.REVIEW, 'Set REVIEW=1 to take review screenshots.');

const TWO = 'c=top:ocbd.light-blue~bottom:chinos.stone';
const WORN = 'c=top:crew-tee.ecru~bottom:chinos.khaki~footwear:penny-loafer.black';

/** Each screen's address, and what to open once there. */
const SCREENS: Record<string, [address: string, then?: (page: Page) => Promise<void>]> = {
  landing: [''],
  where: ['?s=where&ev=dinner'],
  how: ['?s=how&ev=dinner'],
  pieces: [`?s=pieces&${TWO}`],
  result: ['?s=result&ev=office'],
  'result-piece-open': [
    '?s=result&ev=office',
    async (page) => {
      const details = page.getByRole('button', { name: 'Show the details' });
      if (await details.isVisible()) await details.click();
      await page.getByRole('list', { name: 'The outfit' }).getByRole('button').last().click();
    },
  ],
  check: [`?s=result&pa=c&ev=dinner&${WORN}`],
  'nothing-fits': ['?s=result&pa=f&ev=office&c=top:crew-tee.optic-white'],
  judged: ['?s=judged'],
  share: [
    '?s=result&ev=office',
    (page) => page.getByRole('button', { name: 'Share', exact: true }).click(),
  ],
};

/** Waits until every figure on screen has painted its photo. */
async function settled(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(
    () =>
      !document.querySelector('[data-skeleton]') &&
      [...document.querySelectorAll('canvas')].every((c) => c.hasAttribute('data-drawn')),
  );
}

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of WIDTHS) {
    for (const [name, [address, then]] of Object.entries(SCREENS)) {
      test(`${name} · ${colorScheme} · ${String(width)}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
        await page.goto(`./${address}`);
        await settled(page);
        await then?.(page);
        await settled(page);
        await page.screenshot({
          path: `${DIR}/${name}-${colorScheme}-${String(width)}.png`,
          // A dialog covers the window, not the page.
          fullPage: name !== 'share',
        });
      });
    }
  }
}
