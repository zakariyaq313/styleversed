/**
 * The redesign's second question, "How do you like it?" (canvas S2f).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const row = (page: Page, name: string) => page.getByRole('main').getByRole('group', { name });
const radios = (page: Page, name: string) => page.getByRole('radiogroup', { name });
/** The inputs are drawn by their chips, so a pointer presses the chip. */
const choose = (page: Page, rowName: string, answer: string) =>
  page
    .getByRole('main')
    .getByLabel(rowName, { exact: true })
    .locator('label')
    .filter({ hasText: new RegExp(`^${answer}$`) })
    .click();
const soFar = (page: Page) => page.getByRole('region', { name: 'So far' });

async function open(page: Page, query = '?s=how&ev=friends') {
  await page.goto(`./next.html${query}`);
  await expect(heading(page)).toHaveText('How do you like it?');
  await page.evaluate(() => document.fonts.ready);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`How has no axe violations, untouched and answered (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page);
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    await choose(page, 'Look', 'Rugged');
    await choose(page, 'Avoid', 'Reds and pinks');
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  });
}

test('every question starts on its default, so the outfit is one press away', async ({ page }) => {
  await open(page);
  for (const [name, answer] of [
    ['Jacket', 'Either'],
    ['Weather', 'Any'],
    ['Look', 'Any'],
    ['Colour', 'Any'],
  ] as const) {
    await expect(radios(page, name).getByRole('radio', { name: answer })).toBeChecked();
  }
  await expect(row(page, 'Avoid').getByRole('checkbox', { name: 'None' })).toBeChecked();
  await expect(soFar(page).getByRole('heading', { level: 2 })).toHaveText('Meeting friends');
  await expect(soFar(page).getByRole('listitem')).toHaveText(['Everything: our call']);
  await expect(page.getByRole('button', { name: 'Suggest an outfit' })).toBeInViewport();
});

test('each answer shows in So far, and None clears the colours to avoid', async ({ page }) => {
  await open(page);
  await choose(page, 'Look', 'Rugged');
  await choose(page, 'Avoid', 'Reds and pinks');
  await choose(page, 'Avoid', 'Browns');
  const items = soFar(page).getByRole('listitem');
  await expect(items).toHaveText([
    'Rugged look',
    'No browns, reds or pinks',
    'Everything else: our call',
  ]);
  await expect(row(page, 'Avoid').getByRole('checkbox', { name: 'None' })).not.toBeChecked();
  await choose(page, 'Avoid', 'None');
  await expect(items).toHaveText(['Rugged look', 'Everything else: our call']);
  await page.reload();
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
  await expect(radios(page, 'Weather').getByRole('radio', { name: 'Cold' })).toBeChecked();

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
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(heading(page)).toHaveText('Where are you going?');
  await expect(page.getByRole('radio', { name: 'Everyday office' })).toBeChecked();
});

test('the keyboard reaches every question, and one Tab leaves each', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Back', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(radios(page, 'Jacket').getByRole('radio', { name: 'Either' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(soFar(page).getByRole('listitem').first()).toHaveText('With a jacket');
  for (const name of ['Weather', 'Look', 'Colour']) {
    await page.keyboard.press('Tab');
    await expect(radios(page, name).getByRole('radio', { name: 'Any' })).toBeFocused();
  }
  // Colours to avoid are checkboxes: each is its own stop.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(row(page, 'Avoid').getByRole('checkbox', { name: 'Browns' })).toBeChecked();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Suggest an outfit' })).toBeFocused();
});

test('choosing never changes a chip’s width, so a wrapped row stays as it was', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await open(page);
  const chips = page.getByRole('main').locator('label');
  const places = () =>
    chips.evaluateAll((all) =>
      all.map((chip) => {
        const { x, y, width } = chip.getBoundingClientRect();
        return [x, y, width];
      }),
    );
  const before = await places();
  for (const group of ['Browns', 'Greens', 'Reds and pinks', 'Yellows', 'Purples']) {
    await choose(page, 'Avoid', group);
  }
  expect(await places()).toEqual(before);
});

test('at the design’s size no answer moves the questions', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const top = async () => (await heading(page).boundingBox())?.y;
  const before = await top();
  for (const [name, answer] of [
    ['Jacket', 'No jacket'],
    ['Weather', 'Rainy'],
    ['Look', 'Smart-casual'],
    ['Colour', 'A pop of colour'],
    ['Avoid', 'Browns'],
    ['Avoid', 'Greens'],
    ['Avoid', 'Reds and pinks'],
    ['Avoid', 'Yellows'],
    ['Avoid', 'Purples'],
  ] as const) {
    await choose(page, name, answer);
    expect(await top(), answer).toBe(before);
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
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
