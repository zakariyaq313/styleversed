/**
 * Share (canvas SH1): the outfit card, the link to the outfit, and the download.
 */
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });
const pieces = (page: Page) => page.getByRole('list', { name: 'The outfit' }).getByRole('button');
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Share this outfit' });
const card = (page: Page) => dialog(page).getByRole('img');
const link = (page: Page) => dialog(page).getByRole('textbox', { name: 'Link to this outfit' });

async function open(page: Page, query = '?s=result&ev=friends') {
  await page.goto(`./next.html${query}`);
  await expect(pieces(page).first()).toBeVisible({ timeout: 15_000 });
  await button(page, 'Share').click();
  await expect(card(page)).toBeVisible({ timeout: 15_000 });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the dialog has no axe violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page);
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  });
}

test('the card is the outfit on screen, in words too, and downloads as a picture', async ({
  page,
}) => {
  await open(page);
  const name = (await page.locator('h1').textContent()) ?? '';
  await expect(card(page)).toHaveAccessibleName(new RegExp(`^${name}, for meeting friends: `));
  const downloading = page.waitForEvent('download');
  await button(page, 'Download the card').click();
  const file = await downloading;
  expect(file.suggestedFilename()).toMatch(/^styleversed-[a-z-]+\.png$/);
  const png = readFileSync(await file.path());
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  // The size is in the file's first chunk.
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1512]);
});

test('the copied link opens the exact outfit, whichever of the six it is', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./next.html?s=result&ev=friends');
  await expect(pieces(page).first()).toBeVisible({ timeout: 15_000 });
  await button(page, 'Next outfit').click();
  await expect(page).toHaveURL(/&o=/);
  await button(page, 'Share').click();
  await button(page, 'Copy link').click();
  await expect(button(page, 'Copied')).toBeVisible();
  await expect(dialog(page).getByRole('status')).toHaveText('Link copied.');
  await expect(button(page, 'Copy link')).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  await button(page, 'Close').click();
  const outfit = await pieces(page).allInnerTexts();
  const name = (await page.locator('h1').textContent()) ?? '';

  const other = await context.newPage();
  await other.goto(copied);
  await expect(pieces(other).first()).toBeVisible({ timeout: 15_000 });
  await expect(other.locator('h1')).toHaveText(name);
  expect(await pieces(other).allInnerTexts()).toEqual(outfit);
});

test('when copying isn’t allowed, the link takes the button’s place, selected', async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('Not allowed'));
  });
  await open(page);
  await expect(link(page)).toHaveCount(0);
  await button(page, 'Copy link').click();
  await expect(dialog(page).getByText('The link is selected, ready to copy.')).toBeVisible();
  await expect(link(page)).toBeFocused();
  const selected = await link(page).evaluate((el: HTMLInputElement) =>
    el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0),
  );
  await expect(link(page)).toHaveValue(selected);
  await expect(button(page, 'Copy link')).toHaveCount(0);
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
});

test('Escape, Close and a press outside close it, and focus returns to Share', async ({ page }) => {
  await open(page);
  for (const close of [
    () => page.keyboard.press('Escape'),
    () => button(page, 'Close').click(),
    () => page.mouse.click(5, 5),
  ]) {
    await close();
    await expect(dialog(page)).toBeHidden();
    await expect(button(page, 'Share')).toBeFocused();
    await button(page, 'Share').click();
    await expect(card(page)).toBeVisible();
  }
});

test('selecting text and letting go outside keeps it open', async ({ page }) => {
  await open(page);
  const box = await dialog(page).getByRole('heading').boundingBox();
  if (!box) throw new Error('No title');
  await page.mouse.move(box.x + 30, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(5, box.y);
  await page.mouse.up();
  await expect(dialog(page)).toBeVisible();
});

test('when the figure can’t be drawn it says so, and Try again draws the card', async ({
  page,
}) => {
  const photos = /\/figure\/[^/]+\.png$/;
  await page.route(photos, (route) => route.abort());
  await page.goto('./next.html?s=result&ev=friends');
  await expect(pieces(page).first()).toBeVisible({ timeout: 15_000 });
  await button(page, 'Share').click();
  await expect(dialog(page).getByRole('alert')).toContainText('The card couldn’t be drawn.');
  await expect(button(page, 'Download the card')).toHaveAttribute('aria-disabled', 'true');
  await expect(button(page, 'Copy link')).toBeEnabled();
  await page.unroute(photos);
  await button(page, 'Try again').click();
  await expect(card(page)).toBeVisible();
  await expect(dialog(page).getByRole('alert')).toHaveCount(0);
});

test('an outfit we wouldn’t suggest has nothing to share', async ({ page }) => {
  await page.goto(
    './next.html?s=result&ev=office&o=layer:none~top:crew-tee.optic-white~bottom:shorts.navy~footwear:running-sneaker.optic-white',
  );
  await expect(page.locator('h1')).toHaveText('Not for the office.', { timeout: 15_000 });
  await expect(button(page, 'Share')).toHaveCount(0);
});

test('the dialog fits any screen', async ({ page }) => {
  for (const [width, height] of [
    [1440, 900],
    [1280, 640],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height });
    await open(page);
    const box = await dialog(page).boundingBox();
    const at = `${String(width)} × ${String(height)}`;
    if (!box) throw new Error(at);
    expect(box.x, at).toBeGreaterThanOrEqual(0);
    expect(box.y, at).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, at).toBeLessThanOrEqual(width);
    expect(box.y + box.height, at).toBeLessThanOrEqual(height);
    expect(await dialog(page).evaluate((el) => el.scrollWidth - el.clientWidth), at).toBe(0);
  }
});
