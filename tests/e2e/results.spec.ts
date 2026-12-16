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
  // Screen readers hear what went on stage, as they do for the first result.
  await expect(page.locator('p[aria-live="polite"]')).toContainText(/^No\. \d+\. /);
});

test('changing the event re-ranks in place, from step 2’s events', async ({ page }) => {
  await toResults(page);
  const before = await page.getByText(/^BEST MATCH · 01 OF /).textContent();
  const going = page.getByRole('combobox', { name: 'Going to' });
  await going.click();
  await expect(page.getByRole('group', { name: 'Work' })).toBeVisible();
  await expect(page.getByRole('option', { name: /^Dinner out/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await noViolations(page);
  await page.getByRole('option', { name: /^At home/ }).click();
  await expect(page.getByText(/^BEST MATCH · 01 OF /)).not.toHaveText(before ?? '');
  await expect(going).toBeFocused();
  await expect(going).toContainText('At home');
});

test('a new result is announced', async ({ page }) => {
  await toResults(page);
  await expect(page.locator('p[aria-live="polite"]')).toContainText('optic white casual shirt');
});

test('Change opens your piece in place with step 3’s fields, and each change re-ranks', async ({
  page,
}) => {
  await toResults(page);
  const editor = page.getByRole('complementary', { name: 'Your choices' });
  const change = editor.getByRole('button', { name: 'Change your top' });
  await change.click();
  await expect(change).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('heading', { name: 'What do you already have?' })).toHaveCount(0);
  const picker = page.getByRole('dialog', { name: 'Colour for your casual shirt' });
  await expect(picker).toBeVisible();
  await noViolations(page);

  await picker.getByRole('radio', { name: 'Light Blue', exact: true }).click();
  await expect(editor.getByText('Casual shirt · Light Blue')).toBeVisible();
  await expect(page.locator('p[aria-live="polite"]')).toContainText('light blue casual shirt');

  // The only piece chosen can't go back to "suggest one": Find needs one piece of yours.
  await editor.getByRole('combobox', { name: 'Top garment' }).click();
  await expect(page.getByRole('option', { name: /^Not decided/ })).toHaveCount(0);
  await page.getByRole('option', { name: /^Polo shirt/ }).click();
  await expect(editor.getByText('Polo shirt · Light Blue')).toBeVisible();
  await expect(page.locator('p[aria-live="polite"]')).toContainText('light blue polo shirt');

  await change.click();
  await expect(change).toHaveAttribute('aria-expanded', 'false');
  await expect(editor.getByRole('combobox', { name: 'Top garment' })).toHaveCount(0);
});

test('Swap lists a suggested piece’s best five, and a pick goes on stage', async ({ page }) => {
  await toResults(page);
  const editor = page.getByRole('complementary', { name: 'Your choices' });
  const swap = editor.getByRole('button', { name: 'Swap the shoes' });
  await swap.click();
  await expect(swap).toHaveAttribute('aria-expanded', 'true');
  const list = page.getByRole('listbox', { name: /^5 colours · [\d,]+ options for the shoes$/ });
  const options = list.getByRole('option');
  await expect(options).toHaveCount(5);
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await expect(options.first()).toBeFocused();
  await noViolations(page);

  // Arrows move; Enter puts the option on stage and returns focus to Swap.
  await page.keyboard.press('ArrowDown');
  await expect(options.nth(1)).toBeFocused();
  const chosen = (await options.nth(1).textContent())?.replace(/Best$/, '') ?? '';
  await page.keyboard.press('Enter');
  await expect(list).toHaveCount(0);
  await expect(swap).toBeFocused();
  // The rank line no longer claims the old rank; it names the outfit the swap came from.
  await expect(page.getByText('YOUR SWAP · FROM NO. 01', { exact: true })).toBeVisible();
  await expect(editor.getByText(chosen, { exact: true })).toBeVisible();
  await expect(alternatives(page).first()).not.toHaveAttribute('aria-current', 'true');

  // An alternative clears the swap.
  await alternatives(page).first().click();
  await expect(page.getByText(/^BEST MATCH · 01 OF [\d,]+$/)).toBeVisible();
});

test('after a swap, one step goes back to the ranked outfit', async ({ page }) => {
  await toResults(page);
  await page.getByRole('button', { name: 'Swap the bottom' }).click();
  await page.getByRole('listbox').getByRole('option').nth(2).click();
  await page.getByRole('button', { name: 'Back to No. 01' }).click();
  await expect(page.getByText(/^BEST MATCH · 01 OF [\d,]+$/)).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByRole('button', { name: /^Back to No/ })).toHaveCount(0);
});

test('Show all lists every option, and Escape closes the list', async ({ page }) => {
  await toResults(page);
  const swap = page.getByRole('button', { name: 'Swap the jacket' });
  await swap.click();
  const all = page.getByRole('button', { name: /^Show all \d+/ });
  const total = Number((await all.textContent())?.match(/\d+/)?.[0]);
  await all.click();
  const list = page.getByRole('listbox', { name: /options for the jacket$/ });
  await expect(list.getByRole('option')).toHaveCount(total);
  await expect(list.getByRole('option', { name: 'No jacket' })).toBeVisible();
  await expect(list.getByRole('option').nth(5)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(list).toHaveCount(0);
  await expect(swap).toBeFocused();
});

test('Style options choose the shoe school and temperature matching, and re-rank', async ({
  page,
}) => {
  await toResults(page);
  const toggle = page.getByRole('button', { name: 'Style options' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  const school = page.getByRole('radiogroup', { name: 'Shoe school' });
  await expect(school.getByRole('radio', { name: 'Continental' })).toBeChecked();
  await noViolations(page);
  await school.getByRole('radio', { name: 'English' }).check();
  await expect(school).toHaveAccessibleDescription(/^Black shoes first/);
  const temperature = page.getByRole('switch', { name: /Match warm and cool tones/ });
  await expect(temperature).toHaveAttribute('aria-checked', 'false');
  await temperature.click();
  await expect(temperature).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText(/^BEST MATCH · 01 OF /)).toBeVisible();
  // They are preferences: Start over keeps them.
  await page.getByRole('button', { name: 'Start over' }).last().click();
  await pick(page, 'whole outfit');
  await page.getByRole('button', { name: 'Continue' }).click();
  await pick(page, 'Client meeting');
  await page.getByRole('button', { name: 'Show outfits' }).click();
  await page.getByRole('button', { name: 'Style options' }).click();
  await expect(page.getByRole('radio', { name: 'English' })).toBeChecked();
});

test('Start over takes the place of Edit answers, and leaves the results', async ({ page }) => {
  await toResults(page);
  await expect(page.getByRole('button', { name: 'Edit answers' })).toHaveCount(0);
  const editor = page.getByRole('complementary', { name: 'Your choices' });
  await editor.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByRole('heading', { name: 'What do you need today?' })).toBeVisible();

  // It clears every answer at once, so it can be undone.
  await expect(page.getByText('Started over.')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText(/^BEST MATCH · 01 OF /)).toBeVisible();
  await expect(editor.getByText('Casual shirt · Optic White')).toBeVisible();
});

test('whole outfits suggest every piece, with nothing to change', async ({ page }) => {
  await page.goto('./');
  await pick(page, 'whole outfit');
  await page.getByRole('button', { name: 'Continue' }).click();
  await pick(page, 'Client meeting');
  await page.getByRole('button', { name: 'Show outfits' }).click();
  await expect(page.getByText(/^BEST MATCH · 01 OF /)).toBeVisible();
  // Nothing is yours yet, so the editor is "Your outfit".
  const editor = page.getByRole('complementary', { name: 'Your outfit' });
  await expect(editor.getByText(/· Suggested$/).first()).toBeVisible();
  await expect(editor.getByText(/· Yours$/)).toHaveCount(0);
  await expect(editor.getByRole('button', { name: /^Change/ })).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the alternatives scroll sideways and See all fills the screen', async ({ page }) => {
    await toResults(page, true);
    const rail = page.getByRole('region', { name: 'Other ways to wear it' }).getByRole('list');
    const overflow = await rail.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(overflow).toBe(true);
    // The outfit on stage is already above the rail, so the rail starts at the first alternative.
    await expect(alternatives(page)).toHaveCount(5);
    await expect(page.locator('[aria-current="true"]')).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Your choices' })).toBeVisible();
    await noViolations(page);
    await page.getByRole('button', { name: /^See all/ }).click();
    const box = await page.getByRole('dialog').boundingBox();
    expect(box?.width).toBe(390);
    await noViolations(page);
  });

  test('Swap opens a bottom sheet', async ({ page }) => {
    await toResults(page, true);
    await page.getByRole('button', { name: 'Swap the shoes' }).click();
    const sheet = page.getByRole('dialog', { name: /for the shoes$/ });
    await expect(sheet.getByRole('option')).toHaveCount(5);
    await noViolations(page);
    await sheet.getByRole('option').nth(2).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByText('YOUR SWAP · FROM NO. 01', { exact: true })).toBeVisible();
  });
});
