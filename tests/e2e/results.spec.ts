/**
 * The find and whole-outfit results (CLAUDE.md §2.2–2.3, §8.4): the stage, the alternatives,
 * See all with its contrast filter and paging, and the editor, ranked by the real engine worker,
 * with axe on each state that opens something new.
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

/** Find path at Dinner out with an Optic White casual shirt, through to the results. */
async function toResults(page: Page, phone = false) {
  await page.goto('./');
  await pick(page, 'Find what goes');
  await page.getByRole('button', { name: 'Continue' }).click();
  await pick(page, 'Dinner out');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('combobox', { name: 'Top garment' }).click();
  await page.getByRole('option', { name: /^Casual shirt/ }).click();
  if (phone) {
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: /^Top colour/ }).click();
  }
  await page.getByRole('radio', { name: 'Optic White', exact: true }).first().click();
  await page.getByRole('button', { name: 'Show outfits' }).click();
  await expect(page.getByText(/^BEST MATCH · 01 OF /)).toBeVisible();
}

const alternatives = (page: Page) =>
  page
    .getByRole('region', { name: 'Other ways to wear it' })
    .getByRole('listitem')
    .getByRole('button');

for (const colorScheme of ['light', 'dark'] as const) {
  test(`find results show the best match, six alternatives and the editor (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await toResults(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(
      page.getByRole('img', { name: /^Outfit: .*Casual shirt, Optic White/ }),
    ).toBeVisible();
    await expect(alternatives(page)).toHaveCount(6);
    await expect(alternatives(page).first()).toHaveAttribute('aria-current', 'true');
    const editor = page.getByRole('complementary', { name: 'Your choices' });
    await expect(editor.getByText('Top · Yours')).toBeVisible();
    await expect(editor.getByText('Casual shirt · Optic White')).toBeVisible();
    await expect(editor.getByText(/· Suggested$/).first()).toBeVisible();
    await noViolations(page);
  });

  test(`See all pages and filters the full list (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await toResults(page);
    await page.getByRole('button', { name: /^See all/ }).click();
    const dialog = page.getByRole('dialog', { name: /^All .* outfits$/ });
    await expect(dialog).toBeVisible();
    const rows = dialog.getByRole('listitem');
    await expect(rows).toHaveCount(20);
    await expect(rows.first().getByRole('button')).toHaveAttribute('aria-current', 'true');
    await expect(rows.first()).toContainText('On stage');
    await noViolations(page);

    await dialog.getByRole('button', { name: 'Show 20 more' }).click();
    await expect(rows).toHaveCount(40);

    await dialog.getByRole('radio', { name: 'Soft', exact: true }).click();
    await expect(dialog.getByText(/^Showing 20 soft-contrast outfits$/)).toBeVisible();
    await expect(dialog.getByText('SOFT CONTRAST', { exact: true })).toHaveCount(20);

    // Picking an outfit puts it on stage and closes the list.
    const row = rows.nth(3).getByRole('button');
    const rank = ((await row.locator('span').first().textContent()) ?? '').trim();
    await row.click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(new RegExp(`^NO\\. ${rank} OF `))).toBeVisible();
  });
}

test('an alternative goes on stage when picked', async ({ page }) => {
  await toResults(page);
  const second = alternatives(page).nth(1);
  await second.click();
  await expect(second).toHaveAttribute('aria-current', 'true');
  await expect(alternatives(page).first()).not.toHaveAttribute('aria-current', 'true');
  await expect(page.getByText(/^NO\. \d+ OF /)).toBeVisible();
});

test('changing the event re-ranks in place', async ({ page }) => {
  await toResults(page);
  const before = await page.getByText(/^BEST MATCH · 01 OF /).textContent();
  await page.getByRole('combobox', { name: 'Going to' }).selectOption('home');
  await expect(page.getByText(/^BEST MATCH · 01 OF /)).not.toHaveText(before ?? '');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('a new result is announced', async ({ page }) => {
  await toResults(page);
  await expect(page.locator('p[aria-live="polite"]')).toContainText('optic white casual shirt');
});

test('Change on your piece goes back to step 3 with its colour picker open', async ({ page }) => {
  await toResults(page);
  await page.getByRole('button', { name: 'Change your top' }).click();
  await expect(page.getByRole('heading', { name: 'What do you already have?' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: /colour/i })).toBeVisible();
});

test('Edit answers and Start over leave the results', async ({ page }) => {
  await toResults(page);
  await page.getByRole('button', { name: 'Edit answers' }).click();
  await expect(page.getByRole('heading', { name: 'What do you already have?' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show outfits' }).click();
  await page.getByRole('button', { name: 'Start over' }).last().click();
  await expect(page.getByRole('heading', { name: 'What do you need today?' })).toBeVisible();
});

test('whole outfits suggest every piece, and Edit answers returns to the event', async ({
  page,
}) => {
  await page.goto('./');
  await pick(page, 'whole outfit');
  await page.getByRole('button', { name: 'Continue' }).click();
  await pick(page, 'Client meeting');
  await page.getByRole('button', { name: 'Show outfits' }).click();
  await expect(page.getByText(/^BEST MATCH · 01 OF /)).toBeVisible();
  const editor = page.getByRole('complementary', { name: 'Your choices' });
  await expect(editor.getByText(/· Yours$/)).toHaveCount(0);
  await expect(editor.getByRole('button', { name: /^Change/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Edit answers' }).click();
  await expect(page.getByRole('heading', { name: 'Where are you going?' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the alternatives scroll sideways and See all fills the screen', async ({ page }) => {
    await toResults(page, true);
    const rail = page.getByRole('region', { name: 'Other ways to wear it' }).getByRole('list');
    const overflow = await rail.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(overflow).toBe(true);
    await expect(page.getByRole('region', { name: 'Your choices' })).toBeVisible();
    await noViolations(page);
    await page.getByRole('button', { name: /^See all/ }).click();
    const box = await page.getByRole('dialog').boundingBox();
    expect(box?.width).toBe(390);
    await noViolations(page);
  });
});
