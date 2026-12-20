/**
 * The redesign's first question, "Where are you going?" (canvas S1f on arrival, S1d once chosen).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const heading = (page: Page) => page.getByRole('heading', { level: 1 });

/** The radios are drawn by their tiles, so a pointer presses the tile. */
const choose = (page: Page, name: string) =>
  page.getByRole('main').locator('label').filter({ hasText: name }).click();

async function open(page: Page, query = '?s=where') {
  await page.goto(`./next.html${query}`);
  await expect(heading(page)).toHaveText('Where are you going?');
  await page.evaluate(() => document.fonts.ready);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Where has no axe violations, on arrival and with a wedding chosen (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page);
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    await choose(page, 'Wedding guest');
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  });
}

test('the landing’s main button opens it, and Back returns', async ({ page }) => {
  await page.goto('./next.html');
  await page.getByRole('button', { name: 'Suggest an outfit' }).click();
  await expect(heading(page)).toHaveText('Where are you going?');
  // Keyboard and screen-reader users carry on from the question.
  await expect(heading(page)).toBeFocused();
  await expect(page).toHaveTitle('Where are you going? · StyleVersed');
  await page.goBack();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
  await expect(page).toHaveTitle('StyleVersed');
  await page.goForward();
  await expect(heading(page)).toHaveText('Where are you going?');
  await page.getByRole('button', { name: 'StyleVersed, home' }).click();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
});

test('nothing is chosen on arrival, so there is nothing to continue with yet', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('radio')).toHaveCount(12);
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0);
  await expect(page.getByText('You’ll see what people usually wear there')).toBeVisible();
});

test('every event says what it means, and choosing one never moves the list', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const top = async () => (await heading(page).boundingBox())?.y;
  const before = await top();
  const texts = new Set<string>();
  for (const radio of await page.getByRole('radio').all()) {
    const name = await radio.evaluate(
      (el) => el.closest('label')?.querySelector('span span')?.textContent ?? '',
    );
    await choose(page, name);
    await expect(radio).toBeChecked();
    const title = page.getByRole('heading', { level: 2, name });
    await expect(title).toBeVisible();
    texts.add((await title.locator('+ p').textContent()) ?? '');
    await expect(page.getByRole('button', { name: 'Next' })).toBeInViewport();
    expect(await top(), name).toBe(before);
  }
  expect(texts.size).toBe(12);
});

test('the tiles stay in rows across the groups when a hint wraps', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page);
  const tops = await page
    .getByRole('main')
    .locator('label')
    .evaluateAll((tiles) => tiles.map((tile) => Math.round(tile.getBoundingClientRect().top)));
  expect(tops.slice(4, 8)).toEqual(tops.slice(0, 4));
  expect(tops.slice(8)).toEqual(tops.slice(0, 4));
});

test('only a wedding asks for the time of day, and a reload keeps the answers', async ({
  page,
}) => {
  await open(page);
  const time = page.getByRole('radiogroup', { name: 'Day or evening?' });
  await choose(page, 'Everyday office');
  await expect(time).toHaveCount(0);
  await choose(page, 'Wedding guest');
  await expect(time.getByRole('radio', { name: 'Not sure' })).toBeChecked();
  await time.getByText('Evening').click();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Wedding guest' })).toBeChecked();
  await expect(time.getByRole('radio', { name: 'Evening' })).toBeChecked();
});

test('the answers still work when the browser refuses to write the address', async ({ page }) => {
  // Safari throws once a page writes about 100 history entries in a short time (a held arrow key).
  await page.addInitScript(() => {
    const refuse = () => {
      throw new DOMException('Too many calls', 'SecurityError');
    };
    window.history.replaceState = refuse;
    window.history.pushState = refuse;
  });
  await open(page);
  await choose(page, 'Dinner out');
  await expect(page.getByRole('heading', { level: 2, name: 'Dinner out' })).toBeVisible();
  await page.getByRole('button', { name: 'StyleVersed, home' }).click();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
});

test('a screen whose address was refused gets its history entry once the browser allows it', async ({
  page,
}) => {
  await page.goto('./next.html');
  await page.evaluate(() => {
    const push = window.history.pushState.bind(window.history);
    window.history.pushState = () => {
      window.history.pushState = push;
      throw new DOMException('Too many calls', 'SecurityError');
    };
  });
  await page.getByRole('button', { name: 'Suggest an outfit' }).click();
  await choose(page, 'Dinner out');
  await expect(page).toHaveURL(/\?s=where&ev=dinner$/);
  await page.goBack();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
  await page.goForward();
  await expect(page.getByRole('radio', { name: 'Dinner out' })).toBeChecked();
  // With no later answer to carry it, the address still catches up by itself.
  await page.evaluate(() => {
    const push = window.history.pushState.bind(window.history);
    window.history.pushState = () => {
      window.history.pushState = push;
      throw new DOMException('Too many calls', 'SecurityError');
    };
  });
  await page.getByRole('button', { name: 'StyleVersed, home' }).click();
  await expect(page).toHaveURL(/next\.html$/);
});

test('the arrow keys move through the events, then Tab reaches Next', async ({ page }) => {
  await open(page);
  await page.getByRole('radio', { name: 'Everyday office' }).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'Client meeting' })).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: /^No particular event/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Next' })).toBeFocused();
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
  test(`Where fits across ${String(width)} × ${String(height)}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, '?s=where&ev=wedding');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
