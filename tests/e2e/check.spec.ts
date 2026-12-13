/**
 * The check result (CLAUDE.md §2.4, §8.4): a verdict on the outfit entered, one line per check with
 * its source, and fixes that re-check at once, with a way back. Checked by the real engine worker,
 * with axe on each state.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function noViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
}

async function pick(page: Page, name: string) {
  await page
    .locator('label')
    .filter({ has: page.getByRole('radio', { name: new RegExp(name) }) })
    .click();
}

/** A row's garment, then its colour from the picker that opens with it. */
async function choose(page: Page, row: string, garment: string, colour: string) {
  await page.getByRole('combobox', { name: `${row} garment` }).click();
  await page.getByRole('option', { name: new RegExp(`^${garment}`) }).click();
  await page.getByRole('radio', { name: colour, exact: true }).first().click();
}

/** The design's example: an Ecru T-shirt, Khaki chinos and Black leather loafers, at Dinner out. */
async function toCheck(page: Page) {
  await page.goto('./');
  await pick(page, 'Check an outfit');
  await page.getByRole('button', { name: 'Continue' }).click();
  await pick(page, 'Dinner out');
  await page.getByRole('button', { name: 'Continue' }).click();
  await choose(page, 'Top', 'T-shirt', 'Ecru');
  await choose(page, 'Bottom', 'Chinos', 'Khaki');
  await choose(page, 'Shoes', 'Leather loafer', 'Black');
  await page.getByRole('button', { name: 'Check my outfit' }).click();
  await expect(page.getByText('YOUR OUTFIT · CHECKED FOR DINNER OUT')).toBeVisible();
}

const checks = (page: Page) =>
  page.getByRole('list', { name: 'What we checked' }).getByRole('listitem');
const fixes = (page: Page) =>
  page
    .getByRole('region', { name: /Small changes that fix it|Undo the change/ })
    .getByRole('button');

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the check result gives a verdict, its checks and fixes (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await toCheck(page);
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveText('Two things to look at');
    await expect(heading).toBeFocused();
    await expect(checks(page)).toHaveCount(3);
    await expect(checks(page).first()).toContainText('Colours: soft contrast');
    await expect(checks(page).nth(1)).toContainText('Black shoes with khaki');
    await expect(checks(page).nth(1)).toContainText('One school: Ape to Gentleman');
    await expect(page.locator('p[aria-live="polite"]')).toHaveText('Two things to look at.');
    const editor = page.getByRole('complementary', { name: 'Your outfit' });
    await expect(editor.getByText(/· Yours$/)).toHaveCount(3);
    await expect(editor.getByRole('button', { name: 'Add a jacket' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Style options' })).toHaveCount(0);
    await noViolations(page);
  });
}

test('a fix re-checks at once, and the way back restores your pieces', async ({ page }) => {
  await toCheck(page);
  const fix = fixes(page).filter({ hasText: 'Tobacco leather loafer' });
  await expect(fix).toContainText('Fixes the shoes');
  await fix.click();

  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('This works');
  await expect(heading).toBeFocused();
  await expect(
    page.getByText('Nothing here pulls against Dinner out. That change did it.'),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Undo the change' })).toBeVisible();
  const editor = page.getByRole('complementary', { name: 'Your outfit' });
  await expect(editor.getByText('Leather loafer · Tobacco')).toBeVisible();
  await noViolations(page);

  await fixes(page).filter({ hasText: 'Back to what you had' }).click();
  await expect(heading).toHaveText('Two things to look at');
  await expect(editor.getByText('Leather loafer · Black')).toBeVisible();
});

test('changing the event re-checks in place, focus staying on the select', async ({ page }) => {
  await toCheck(page);
  const select = page.getByRole('combobox', { name: 'Going to' });
  await select.focus();
  await select.selectOption('home');
  await expect(page.getByText('YOUR OUTFIT · CHECKED FOR AT HOME')).toBeVisible();
  await expect(select).toBeFocused();
});

test('Add on No jacket goes back to step 3 with the jacket row', async ({ page }) => {
  await toCheck(page);
  await page.getByRole('button', { name: 'Add a jacket' }).click();
  await expect(page.getByRole('heading', { name: 'What are you wearing?' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Jacket or coat garment' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the check result stacks, fixes in a rail', async ({ page }) => {
    await page.goto('./');
    await pick(page, 'Check an outfit');
    await page.getByRole('button', { name: 'Continue' }).click();
    await pick(page, 'Dinner out');
    await page.getByRole('button', { name: 'Continue' }).click();
    for (const [row, garment, colour] of [
      ['Top', 'T-shirt', 'Ecru'],
      ['Bottom', 'Chinos', 'Khaki'],
      ['Shoes', 'Leather loafer', 'Black'],
    ] as const) {
      await page.getByRole('combobox', { name: `${row} garment` }).click();
      await page.getByRole('option', { name: new RegExp(`^${garment}`) }).click();
      await page.getByRole('button', { name: 'Done' }).click();
      await page.getByRole('button', { name: new RegExp(`^${row} colour`) }).click();
      await page.getByRole('radio', { name: colour, exact: true }).first().click();
    }
    await page.getByRole('button', { name: 'Check my outfit' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Two things to look at');
    await expect(page.getByRole('region', { name: 'Your outfit' })).toBeVisible();
    await noViolations(page);
  });
});
