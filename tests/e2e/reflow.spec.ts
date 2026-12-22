/**
 * Reflow and text spacing (SC 1.4.10, 1.4.12): at 320 px wide, which is a 1280 px laptop at 400%
 * zoom, and with the wider letter, word and line spacing some readers set, no screen scrolls sideways.
 */
import { expect, test, type Page } from '@playwright/test';

const WORN = 'c=top:crew-tee.ecru~bottom:chinos.khaki~footwear:penny-loafer.black';
/** The spacing SC 1.4.12 asks a page to survive. */
const SPACING =
  '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';

const SCREENS: Record<string, string> = {
  landing: '',
  where: '?s=where&ev=wedding',
  how: '?s=how&ev=dinner',
  pieces: '?s=pieces&c=top:ocbd.light-blue',
  result: '?s=result&ev=office',
  verdict: `?s=result&pa=c&ev=dinner&${WORN}`,
  'nothing fits': '?s=result&pa=f&ev=office&c=top:crew-tee.optic-white',
  judged: '?s=judged',
};

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function open(page: Page, address: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`./${address}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
}

// WCAG checks each on its own: reflow at 320 px, and text spacing at the size a screen is used at.
for (const [name, address] of Object.entries(SCREENS)) {
  test(`${name} reflows at 320 px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, address);
    await expect.poll(() => sideways(page)).toBeLessThanOrEqual(0);
  });

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    test(`${name} takes wider text spacing at ${String(viewport.width)} px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page, address);
      await page.addStyleTag({ content: SPACING });
      await expect.poll(() => sideways(page)).toBeLessThanOrEqual(0);
    });
  }
}
