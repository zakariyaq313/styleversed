/**
 * The guided start (CLAUDE.md §2.1, §8.4): the three steps, the garment combobox, the swatch
 * picker with search and your own colour, the suit row and step-3 conflicts, with axe on each
 * state that opens something new.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function noViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
}

/** Clicks a radio card, as a person would: the native radio inside is visually hidden. */
async function pick(page: Page, name: string) {
  await page
    .locator('label')
    .filter({ has: page.getByRole('radio', { name: new RegExp(name) }) })
    .click();
}

async function toPieces(page: Page, path: string, event?: string) {
  await page.goto('./');
  await pick(page, path);
  await page.getByRole('button', { name: 'Continue' }).click();
  if (event) {
    await pick(page, event);
    await page.getByRole('button', { name: 'Continue' }).click();
  }
}

/** Opens a row's garment list and clicks an option. */
async function chooseGarment(page: Page, row: string, garment: string) {
  await page.getByRole('combobox', { name: `${row} garment` }).click();
  await page.getByRole('option', { name: new RegExp(`^${garment}`) }).click();
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the find path reaches step 3 with no axe violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await toPieces(page, 'Find what goes', 'Dinner out');
    await expect(
      page.getByRole('heading', { level: 1, name: 'What do you already have?' }),
    ).toBeVisible();
    await expect(page.getByText('Step 3 of 3', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('status').filter({ hasText: 'Choose at least one piece' }),
    ).toBeVisible();
    await noViolations(page);
  });
}

test('the event step names its level and the whole-outfit path ends there', async ({ page }) => {
  await page.goto('./');
  await pick(page, 'Suggest a whole outfit');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Step 2 of 2', { exact: true })).toBeVisible();
  await pick(page, 'Client meeting');
  await expect(
    page.getByRole('status').filter({ hasText: 'Client meeting · Business formal' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show outfits' })).toHaveAttribute(
    'aria-disabled',
    'false',
  );
  await noViolations(page);
});

test('Back returns to the previous step with its answer kept', async ({ page }) => {
  await toPieces(page, 'Check an outfit', 'Weekend out');
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('radio', { name: /Weekend out/ })).toBeChecked();
});

test('the garment combobox works from the keyboard', async ({ page }) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  const box = page.getByRole('combobox', { name: 'Top garment' });
  await box.focus();
  await page.keyboard.press('ArrowDown');
  await expect(box).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('listbox', { name: 'Top' })).toBeVisible();
  await noViolations(page);
  // Type-ahead keeps the highlighted option while it still matches: "S", "Sw", "Swe" and "Swea"
  // all stay on Sweatshirt rather than bouncing to Sweater.
  await page.keyboard.type('Swea');
  const highlighted = await box.getAttribute('aria-activedescendant');
  await expect(page.locator(`[id="${highlighted ?? ''}"]`)).toContainText('Sweatshirt');
  await page.keyboard.press('Escape');
  await expect(box).toHaveAttribute('aria-expanded', 'false');
  await expect(box).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(box).toContainText('Sweater');
});

test('choosing a garment opens the colour picker, and search selects a colour', async ({
  page,
}) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  await chooseGarment(page, 'Top', 'Casual shirt');
  const picker = page.getByRole('dialog', { name: 'Colour for your casual shirt' });
  await expect(picker).toBeVisible();
  const search = picker.getByRole('searchbox', { name: 'Search colours' });
  await expect(search).toBeFocused();
  await expect(picker.getByRole('radiogroup', { name: 'Usual for a casual shirt' })).toBeVisible();
  await noViolations(page);

  await search.fill('maroon');
  await expect(picker.getByRole('status')).toHaveText('“maroon” is called Burgundy here.');
  await expect(picker.getByRole('radio', { name: 'Burgundy' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  const colour = page.getByRole('button', { name: 'Top colour: Burgundy' });
  await expect(colour).toBeFocused();
  await expect(
    page.getByRole('status').filter({ hasText: 'We’ll suggest bottom and shoes' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show outfits' })).toHaveAttribute(
    'aria-disabled',
    'false',
  );
});

test('the swatch grid has one tab stop and arrows move through it', async ({ page }) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  await chooseGarment(page, 'Top', 'Casual shirt');
  const group = page.getByRole('radiogroup', { name: 'Usual for a casual shirt' });
  const first = group.getByRole('radio').first();
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio').nth(1)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: /^Top colour: / })).toBeFocused();
});

test('"Show more colours" lists the rest of the library for a piece you own', async ({ page }) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  await chooseGarment(page, 'Top', 'Formal shirt');
  const more = page.getByRole('button', { name: /^Show \d+ more colours/ });
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await more.click();
  await expect(page.getByRole('radiogroup', { name: 'Not usual for formal shirts' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show fewer colours' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});

test('your own colour: a far colour asks first, then shows as "Your colour"', async ({ page }) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  await chooseGarment(page, 'Top', 'Casual shirt');
  await page.getByRole('button', { name: 'Can’t find your colour?' }).click();
  const chooser = page.getByRole('group', { name: 'Choose your own colour' });
  await expect(chooser.getByRole('slider', { name: 'Hue' })).toBeVisible();
  await noViolations(page);

  await chooser.getByRole('textbox', { name: /Colour code/ }).fill('#00FF00');
  await chooser.getByRole('button', { name: 'Choose this colour' }).click();
  const confirm = page.getByRole('group', { name: 'A colour we can only pair roughly' });
  await expect(confirm).toContainText('suggestions around it will be rough');
  await confirm.getByRole('button', { name: 'Use it anyway' }).click();
  await expect(page.getByRole('button', { name: /^Top colour: Your colour · / })).toBeFocused();
});

test('the picker keeps keyboard focus when it switches views', async ({ page }) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  await chooseGarment(page, 'Top', 'Casual shirt');
  const picker = page.getByRole('dialog', { name: 'Colour for your casual shirt' });
  await picker.getByRole('button', { name: 'Can’t find your colour?' }).focus();
  await page.keyboard.press('Enter');
  const chooser = page.getByRole('group', { name: 'Choose your own colour' });
  await expect(chooser.getByRole('slider', { name: 'Hue' })).toBeFocused();

  // A far colour asks first: focus goes to the first choice, and back again when adjusting.
  await chooser.getByRole('textbox', { name: /Colour code/ }).fill('#00FF00');
  await chooser.getByRole('button', { name: 'Choose this colour' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Use it anyway' })).toBeFocused();
  await page.getByRole('button', { name: 'Adjust the colour' }).focus();
  await page.keyboard.press('Enter');
  await expect(chooser.getByRole('slider', { name: 'Hue' })).toBeFocused();

  await chooser.getByRole('button', { name: 'Back' }).focus();
  await page.keyboard.press('Enter');
  await expect(picker.getByRole('searchbox', { name: 'Search colours' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
});

test('a close colour of your own is accepted at once', async ({ page }) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  await chooseGarment(page, 'Top', 'Casual shirt');
  await page.getByRole('button', { name: 'Can’t find your colour?' }).click();
  await page.getByRole('textbox', { name: /Colour code/ }).fill('#1F2A44');
  await page.getByRole('button', { name: 'Choose this colour' }).click();
  await expect(page.getByRole('button', { name: /^Top colour: Your colour · / })).toBeVisible();
  await page.getByRole('button', { name: /^Top colour: / }).click();
  await expect(page.getByRole('button', { name: /^Your colour/ })).toBeVisible();
});

test('pieces that can’t share an outfit raise an alert with a way out', async ({ page }) => {
  await toPieces(page, 'Find what goes', 'Dinner out');
  await chooseGarment(page, 'Bottom', 'Joggers');
  await page.keyboard.press('Escape');
  await chooseGarment(page, 'Shoes', 'Closed formal lace-up');
  await page.keyboard.press('Escape');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Nothing fits these yet');
  await expect(alert).toContainText('can’t be in the same outfit');
  await expect(page.getByText('doesn’t fit with the rest')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Show outfits' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await noViolations(page);
  await alert.getByRole('button', { name: 'Change the event' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Where are you going?' })).toBeFocused();
});

test('a suit fills the bottom row until you wear separate trousers', async ({ page }) => {
  await toPieces(page, 'Check an outfit', 'Wedding guest');
  await expect(
    page.getByRole('heading', { level: 1, name: 'What are you wearing?' }),
  ).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: '0 of 3 pieces chosen' })).toBeVisible();
  await page.getByRole('button', { name: /Add a jacket or coat/ }).click();
  // Each of these buttons disappears when used, so focus moves to where the work continues.
  await expect(page.getByRole('combobox', { name: 'Jacket or coat garment' })).toBeFocused();
  await chooseGarment(page, 'Jacket or coat', 'Suit');
  await page.getByRole('radio', { name: 'Navy' }).first().click();
  await expect(page.getByText('Suit trousers · Navy')).toBeVisible();
  await expect(page.getByText('the suit covers jacket and trousers')).toBeVisible();
  await noViolations(page);
  await page.getByRole('button', { name: 'Wear separate trousers' }).click();
  const bottom = page.getByRole('combobox', { name: 'Bottom garment' });
  await expect(bottom).toContainText('Choose a bottom');
  await expect(bottom).toBeFocused();

  // A toast says what happened, and Undo puts the suit back.
  const toast = page.getByRole('status').filter({ hasText: 'Suit removed' });
  await expect(toast).toHaveText(/Suit removed, so the trousers are yours to choose\./);
  await noViolations(page);
  await toast.getByRole('button', { name: 'Undo' }).click();
  await expect(toast).toHaveCount(0);
  await expect(page.getByText('Suit trousers · Navy')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wear separate trousers' })).toBeFocused();

  // Released again, then dismissed.
  await page.getByRole('button', { name: 'Wear separate trousers' }).click();
  await toast.getByRole('button', { name: 'Dismiss' }).click();
  await expect(toast).toHaveCount(0);
  await page.getByRole('button', { name: 'Remove the jacket' }).click();
  await expect(page.getByRole('button', { name: /Add a jacket or coat/ })).toBeFocused();
});

test.describe('phones', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the suit toast sits above the sticky Back and Continue', async ({ page }) => {
    await toPieces(page, 'Check an outfit', 'Wedding guest');
    await page.getByRole('button', { name: /Add a jacket or coat/ }).click();
    await chooseGarment(page, 'Jacket or coat', 'Suit');
    await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: 'Wear separate trousers' }).click();
    const toast = await page.getByRole('status').filter({ hasText: 'Suit removed' }).boundingBox();
    const back = await page.getByRole('button', { name: 'Back' }).boundingBox();
    expect(toast && back && toast.y + toast.height <= back.y).toBe(true);
  });

  test('the colour picker is a bottom sheet that closes on a choice', async ({ page }) => {
    await toPieces(page, 'Find what goes', 'Dinner out');
    await chooseGarment(page, 'Top', 'Casual shirt');
    // On phones a tap keeps the garment sheet open; Done closes it.
    await page.getByRole('dialog', { name: 'Top' }).getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: /^Top colour: / }).click();
    const sheet = page.getByRole('dialog', { name: 'Colour for your casual shirt' });
    await expect(sheet).toBeVisible();
    await noViolations(page);
    await sheet.getByRole('radio', { name: 'Navy' }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('button', { name: 'Top colour: Navy' })).toBeFocused();
  });

  test('back from your own colour returns focus to the link that opened it', async ({ page }) => {
    await toPieces(page, 'Find what goes', 'Dinner out');
    await chooseGarment(page, 'Top', 'Casual shirt');
    await page.getByRole('dialog', { name: 'Top' }).getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: /^Top colour: / }).click();
    const sheet = page.getByRole('dialog', { name: 'Colour for your casual shirt' });
    await sheet.getByRole('button', { name: 'Can’t find your colour?' }).click();
    await expect(sheet.getByRole('slider', { name: 'Hue' })).toBeFocused();
    await sheet.getByRole('button', { name: 'Back' }).click();
    await expect(sheet.getByRole('button', { name: 'Can’t find your colour?' })).toBeFocused();
  });
});
