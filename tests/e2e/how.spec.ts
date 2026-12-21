/**
 * The redesign's second question, "How do you like it?" (D69): five rows, nothing chosen, each
 * opening only when the visitor wants it.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const questions = (page: Page) => page.getByRole('list', { name: 'How you like it' });
/** A question's row: the button that opens it. */
const row = (page: Page, name: string) =>
  questions(page).getByRole('button', { name: new RegExp(`^${name}\\b`) });
const answers = (page: Page, name: string) => page.getByRole('group', { name });
/** Opens the question if it's closed, then presses the answer. */
async function choose(page: Page, name: string, answer: string) {
  if (!(await answers(page, name).isVisible())) await row(page, name).click();
  await answers(page, name).getByRole('button', { name: answer, exact: true }).click();
}
const soFar = (page: Page) => page.getByRole('region', { name: 'So far' });

async function open(page: Page, query = '?s=how&ev=friends') {
  await page.goto(`./next.html${query}`);
  await expect(heading(page)).toHaveText('How do you like it?');
  await page.evaluate(() => document.fonts.ready);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`How has no axe violations, untouched, open and answered (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page);
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    await choose(page, 'Look', 'Rugged');
    await choose(page, 'Colours to avoid', 'Reds and pinks');
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  });
}

test('nothing is chosen and nothing is open, so the outfit is one press away', async ({ page }) => {
  await open(page);
  await expect(questions(page).getByRole('listitem')).toHaveText([
    /^Jacket\s*With or without/,
    /^Weather\s*Hot, mild, cold or rainy/,
    /^Look\s*Classic, rugged, relaxed and more/,
    /^Colour\s*Neutrals, earthy or a pop of colour/,
    /^Colours to avoid\s*Browns, greens, reds and more/,
  ]);
  for (const name of ['Jacket', 'Weather', 'Look', 'Colour', 'Colours to avoid']) {
    await expect(row(page, name)).toHaveAttribute('aria-expanded', 'false');
  }
  await expect(heading(page)).toHaveAccessibleDescription('Optional');
  await expect(page.getByRole('main').getByRole('button', { pressed: true })).toHaveCount(0);
  await expect(soFar(page).getByRole('heading', { level: 2 })).toHaveText('Meeting friends');
  await expect(soFar(page).getByRole('listitem')).toHaveText(['Everything: our call']);
  await expect(page.getByRole('button', { name: 'Suggest an outfit' })).toBeInViewport();
});

test('an answer closes its row and shows on it, and Clear lets it go', async ({ page }) => {
  await open(page);
  await row(page, 'Weather').click();
  await expect(row(page, 'Weather')).toHaveAttribute('aria-expanded', 'true');
  await expect(answers(page, 'Weather').getByRole('button')).toHaveText([
    'Hot',
    'Mild',
    'Cold',
    'Rainy',
  ]);
  await answers(page, 'Weather').getByRole('button', { name: 'Cold' }).click();
  await expect(answers(page, 'Weather')).toBeHidden();
  await expect(row(page, 'Weather')).toHaveText(/^Weather\s*Cold$/);
  await expect(row(page, 'Weather')).toBeFocused();
  await expect(soFar(page).getByRole('listitem')).toHaveText([
    'Cold weather',
    'Everything else: our call',
  ]);

  // Opened again, the answer is pressed, and pressing it again lets it go.
  await row(page, 'Weather').click();
  const cold = answers(page, 'Weather').getByRole('button', { name: 'Cold' });
  await expect(cold).toHaveAttribute('aria-pressed', 'true');
  await cold.click();
  await expect(cold).toHaveAttribute('aria-pressed', 'false');
  await expect(soFar(page).getByRole('listitem')).toHaveText(['Everything: our call']);

  await choose(page, 'Look', 'Minimal');
  await page.getByRole('button', { name: 'Clear the look' }).click();
  await expect(row(page, 'Look')).toBeFocused();
  await expect(row(page, 'Look')).toHaveText(/^Look\s*Classic, rugged, relaxed and more$/);
  await expect(soFar(page).getByRole('listitem')).toHaveText(['Everything: our call']);
});

test('one row is open at a time', async ({ page }) => {
  await open(page);
  await row(page, 'Jacket').click();
  await row(page, 'Look').click();
  await expect(answers(page, 'Jacket')).toBeHidden();
  await expect(answers(page, 'Look')).toBeVisible();
  await row(page, 'Look').click();
  await expect(answers(page, 'Look')).toBeHidden();
});

test('colours to avoid take several, Done closes them, and they last a reload', async ({
  page,
}) => {
  await open(page);
  await choose(page, 'Look', 'Rugged');
  await choose(page, 'Colours to avoid', 'Reds and pinks');
  await choose(page, 'Colours to avoid', 'Browns');
  await expect(answers(page, 'Colours to avoid')).toBeVisible();
  const items = soFar(page).getByRole('listitem');
  await expect(items).toHaveText([
    'Rugged look',
    'No browns, reds or pinks',
    'Everything else: our call',
  ]);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(answers(page, 'Colours to avoid')).toBeHidden();
  await expect(row(page, 'Colours to avoid')).toHaveText(
    /^Colours to avoid\s*Browns, reds and pinks$/,
  );
  await page.reload();
  await expect(items).toHaveText([
    'Rugged look',
    'No browns, reds or pinks',
    'Everything else: our call',
  ]);
  await page.getByRole('button', { name: 'Clear the colours to avoid' }).click();
  await expect(items).toHaveText(['Rugged look', 'Everything else: our call']);
});

test('Next opens it, and the answers survive going back to change the event', async ({ page }) => {
  await page.goto('./next.html?s=where&ev=dinner');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(heading(page)).toHaveText('How do you like it?');
  await expect(heading(page)).toBeFocused();
  await expect(page).toHaveTitle('How do you like it? · StyleVersed');
  await choose(page, 'Weather', 'Cold');

  // The button beside the title is the browser's Back: it adds no history of its own.
  const entries = await page.evaluate(() => window.history.length);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(heading(page)).toHaveText('Where are you going?');
  expect(await page.evaluate(() => window.history.length)).toBe(entries);

  await page.getByRole('main').locator('label').filter({ hasText: 'Evening party' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(soFar(page).getByRole('heading')).toHaveText('Evening party');
  await expect(row(page, 'Weather')).toHaveText(/Cold$/);

  // So do the browser's own Back and Forward.
  await page.goBack();
  await expect(heading(page)).toHaveText('Where are you going?');
  await page.goForward();
  await expect(soFar(page).getByRole('heading')).toHaveText('Evening party');
  await expect(soFar(page).getByRole('listitem').first()).toHaveText('Cold weather');
});

test('the newest answers win after a jump over the questions in the history', async ({ page }) => {
  await page.goto('./next.html');
  await page.getByRole('button', { name: 'Suggest an outfit' }).click();
  await page.getByRole('main').locator('label').filter({ hasText: 'Dinner out' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await choose(page, 'Weather', 'Cold');

  // Where's own entry is older than the answer on How, so it must not replace it.
  await page.evaluate(() => {
    window.history.go(-2);
  });
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
  await page.goForward();
  await expect(heading(page)).toHaveText('Where are you going?');
  await page.goForward();
  await expect(soFar(page).getByRole('listitem').first()).toHaveText('Cold weather');

  // But an event changed after the same jump is newer than How's entry.
  await page.evaluate(() => {
    window.history.go(-2);
  });
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
  await page.goForward();
  await page.getByRole('main').locator('label').filter({ hasText: 'Evening party' }).click();
  await page.goForward();
  await expect(soFar(page).getByRole('heading')).toHaveText('Evening party');
});

test('No particular event goes straight to it', async ({ page }) => {
  await page.goto('./next.html?s=where');
  await page.getByRole('button', { name: /^No particular event/ }).click();
  await expect(soFar(page).getByRole('heading')).toHaveText('No particular event');
});

test('a link straight to it still has a way back to Where', async ({ page }) => {
  await open(page, '?s=how&ev=office&look=minimal');
  await expect(row(page, 'Look')).toHaveText(/^Look\s*Minimal$/);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(heading(page)).toHaveText('Where are you going?');
  await expect(page.getByRole('radio', { name: 'Everyday office' })).toBeChecked();
});

test('the keyboard opens a row, answers it and lands back on the row', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Back', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(row(page, 'Jacket')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(
    answers(page, 'Jacket').getByRole('button', { name: 'Jacket', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(row(page, 'Jacket')).toBeFocused();
  await expect(soFar(page).getByRole('listitem').first()).toHaveText('With a jacket');
  // Clear comes next, then the other rows, then the outfit.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Clear the jacket' })).toBeFocused();
  for (const name of ['Weather', 'Look', 'Colour', 'Colours to avoid']) {
    await page.keyboard.press('Tab');
    await expect(row(page, name)).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Suggest an outfit' })).toBeFocused();
});

test('choosing never changes a chip’s width, so a wrapped row stays as it was', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await open(page);
  await row(page, 'Colours to avoid').click();
  const chips = answers(page, 'Colours to avoid').getByRole('button');
  const places = () =>
    chips.evaluateAll((all) =>
      all.map((chip) => {
        const { x, y, width } = chip.getBoundingClientRect();
        return [x, y, width];
      }),
    );
  const before = await places();
  for (const group of ['Browns', 'Greens', 'Reds and pinks', 'Yellows', 'Purples']) {
    await choose(page, 'Colours to avoid', group);
  }
  expect(await places()).toEqual(before);
});

test('at the design’s size nothing above the rows moves, and nothing scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const tops = async () =>
    Promise.all(
      [heading(page), questions(page), soFar(page)].map(
        async (part) => (await part.boundingBox())?.y,
      ),
    );
  const before = await tops();
  for (const [name, answer] of [
    ['Jacket', 'No jacket'],
    ['Weather', 'Rainy'],
    ['Look', 'Smart-casual'],
    ['Colour', 'A pop of colour'],
    ['Colours to avoid', 'Browns'],
    ['Colours to avoid', 'Greens'],
    ['Colours to avoid', 'Reds and pinks'],
    ['Colours to avoid', 'Yellows'],
    ['Colours to avoid', 'Purples'],
  ] as const) {
    await choose(page, name, answer);
    expect(await tops(), answer).toEqual(before);
  }
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(900);
});

for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 640],
] as const) {
  test(`How fits across ${String(width)} × ${String(height)}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, '?s=how&ev=friends&look=rugged&avoid=beige-brown.green.pink-red');
    await row(page, 'Colours to avoid').click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
