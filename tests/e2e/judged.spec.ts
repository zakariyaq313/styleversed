/**
 * How outfits are judged (canvas J2): the rules by group, the visitor's two options, and the way
 * back to wherever it was opened from.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const TITLE = 'How outfits are judged';
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const link = (page: Page) => page.getByRole('banner').getByRole('button', { name: TITLE });
const back = (page: Page) => page.getByRole('button', { name: 'Back', exact: true });
const pieces = (page: Page) => page.getByRole('list', { name: 'The outfit' }).getByRole('button');
const groups = (page: Page) =>
  page.getByRole('group', { name: 'Which rules' }).getByRole('button').all();
/** The radio is drawn by its label, so a pointer presses that. */
const school = (page: Page, name: string) =>
  page.getByRole('radiogroup', { name: 'Shoe school' }).getByText(name).click();

async function open(page: Page, query = '?s=judged') {
  await page.goto(`./next.html${query}`);
  await expect(heading(page)).toHaveText(TITLE);
  await page.evaluate(() => document.fonts.ready);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`it has no axe violations, in any group (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page, '?s=judged&sh=e&tm=1');
    for (const group of await groups(page)) {
      await group.click();
      expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    }
  });
}

test('opens from the header of any screen, and Back returns there', async ({ page }) => {
  await page.goto('./next.html');
  await link(page).click();
  await expect(heading(page)).toHaveText(TITLE);
  await expect(heading(page)).toBeFocused();
  await expect(page).toHaveTitle(`${TITLE} · StyleVersed`);
  await expect(link(page)).toHaveAttribute('aria-current', 'page');
  await back(page).click();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);

  await page.goto('./next.html?s=how&ev=friends&look=rugged');
  await link(page).click();
  await expect(heading(page)).toHaveText(TITLE);
  // Kept through a reload, too.
  await page.reload();
  await back(page).click();
  await expect(heading(page)).toHaveText('How do you like it?');
  await expect(page).toHaveURL(/\?s=how&ev=friends&look=rugged$/);
});

test('from a copied link, Back opens the outfit its answers ask for', async ({ page }) => {
  await open(page, '?s=judged&ev=friends&look=rugged');
  await back(page).click();
  await expect(pieces(page).first()).toBeVisible({ timeout: 15_000 });
  await expect(button(page, /^Meeting friends · Rugged look/)).toBeVisible();
});

test('each group shows its rules, and choosing one never moves the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const place = await heading(page).boundingBox();
  let rules = 0;
  for (const group of await groups(page)) {
    await group.click();
    await expect(group).toHaveAttribute('aria-pressed', 'true');
    const count = Number((await group.textContent())?.match(/\d+$/)?.[0]);
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(count);
    rules += count;
    expect(await heading(page).boundingBox()).toEqual(place);
  }
  // The longer groups scroll, and the scrollbar mustn't push the page sideways (headless has none).
  const gutter = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollbarGutter,
  );
  expect(gutter).toBe('stable');
  const tiers = await page
    .getByRole('listitem')
    .filter({ hasText: /rules$/ })
    .allTextContents();
  const counts = tiers.map((text) => Number(/(\d+) rules$/.exec(text)?.[1]));
  expect(counts).toHaveLength(3);
  expect(counts.reduce((a, b) => a + b, 0)).toBe(rules);
});

test('an option changes the outfit, and stays on for the next one', async ({ page }) => {
  await page.goto('./next.html?s=result&ev=interview');
  await expect(pieces(page).first()).toBeVisible({ timeout: 15_000 });
  const before = await pieces(page).allInnerTexts();
  await button(page, 'Why this works').click();
  await button(page, 'Where these rules come from').click();
  await expect(heading(page)).toHaveText(TITLE);
  await school(page, 'English');
  await expect(page.getByText('Black shoes first with charcoal and navy')).toBeVisible();
  await back(page).click();
  await expect.poll(() => pieces(page).allInnerTexts()).not.toEqual(before);
  await expect(page).toHaveURL(/sh=e/);

  await button(page, 'StyleVersed, home').click();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
  await page.reload();
  await link(page).click();
  await expect(page.getByRole('radio', { name: 'English' })).toBeChecked();
  const tones = page.getByRole('switch', { name: 'Match warm and cool tones' });
  await expect(tones).not.toBeChecked();
  await tones.click();
  await expect(tones).toBeChecked();
  await school(page, 'Continental');
  await expect(page).toHaveURL(/\?s=judged&tm=1$/);
});

test('fits the width of any screen', async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    for (const group of await groups(page)) {
      await group.click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        `${String(width)} px`,
      ).toBeLessThanOrEqual(0);
    }
  }
});
