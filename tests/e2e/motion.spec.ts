/**
 * Motion (D68): what moves, and that movement never costs a click, the focus or a step. Every other
 * spec runs with reduced motion, so this is the only one that sees the page moving.
 */
import { expect, test, type Page } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });

const RESULT =
  './next.html?s=result&ev=office&o=layer:sport-coat.navy~top:ocbd.light-blue~bottom:wool-trousers.charcoal~footwear:derby.black';
const COMPLETE = './next.html?s=pieces&pa=f&c=top:ocbd.light-blue';

/** Notes each movement the page starts, in order. */
async function watch(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      seen.push(document.documentElement.dataset.moving ?? '');
      return start(options);
    };
  });
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
const settled = (page: Page) => expect(page.locator('html')).not.toHaveAttribute('data-moving');

test('a piece opens and closes smoothly, and the focus goes with it', async ({ page }) => {
  await watch(page);
  await page.goto(RESULT);
  await page.locator('[data-slot=footwear] button').click();
  await expect(page.getByRole('heading', { name: 'Shoes' })).toBeFocused();
  await settled(page);
  await page.getByRole('button', { name: 'Back to the pieces' }).click();
  await expect(page.locator('[data-slot=footwear] button')).toBeFocused();
  await settled(page);
  expect(await seen(page)).toEqual(['panel', 'panel']);
});

test('a row opens and closes smoothly, and removing a piece is one movement', async ({ page }) => {
  await watch(page);
  await page.goto(COMPLETE);
  await page.locator('[data-slot=top] button').click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await settled(page);
  const remove = page.getByRole('button', { name: 'Remove' });
  await remove.click();
  // Closed first: while it's open, the row holds many buttons.
  await expect(remove).toHaveCount(0);
  await expect(page.locator('[data-slot=top] button')).toBeFocused();
  await expect(page.locator('[data-slot=top]')).toContainText('Add yours');
  expect(await seen(page)).toEqual(['panel', 'panel']);
});

test('a click lands while the page is still moving', async ({ page }) => {
  await page.goto(COMPLETE);
  await page.locator('[data-slot=top] button').click();
  await expect(page.locator('html')).toHaveAttribute('data-moving', 'panel');
  // A real press at the Done button's place, with no wait for the movement to end.
  const done = await page.getByRole('button', { name: 'Done' }).boundingBox();
  if (!done) throw new Error('no Done');
  await page.mouse.click(done.x + done.width / 2, done.y + done.height / 2);
  await expect(page.getByRole('button', { name: 'Done' })).toHaveCount(0);
});

test('a click on the search field while the row still grows lets you type', async ({ page }) => {
  await page.goto('./next.html?s=pieces&pa=f');
  await page.locator('[data-slot=top] button').click();
  await settled(page);
  await page.getByRole('button', { name: 'Casual shirt' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-moving', 'panel');
  const search = page.getByRole('searchbox');
  const box = await search.boundingBox();
  if (!box) throw new Error('no search field');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(search).toBeFocused();
});

test('two quick presses on Next move one screen, not two', async ({ page }) => {
  await page.goto(COMPLETE);
  await page.getByRole('button', { name: /^Next/ }).evaluate((button: HTMLElement) => {
    button.click();
    button.click();
  });
  await expect(page.getByRole('heading', { name: 'Where are you going?' })).toBeFocused();
  await settled(page);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'What have you got?' })).toBeVisible();
});

test('light and dark fade into each other', async ({ page }) => {
  await watch(page);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(RESULT);
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await settled(page);
  expect(await seen(page)).toEqual(['mode']);
});

test('the next outfit fades in on the figure', async ({ page }) => {
  await page.goto(RESULT);
  const figure = page.locator('canvas');
  await expect(figure).toHaveAttribute('data-drawn');
  const picture = () => figure.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const before = await picture();
  const frames = await page.getByRole('button', { name: 'Next outfit' }).evaluate(
    (button: HTMLElement) =>
      new Promise<number>((resolve) => {
        const canvas = document.querySelector('canvas');
        const looks = new Set<string>();
        button.click();
        const look = () => {
          if (canvas) looks.add(canvas.toDataURL());
          if (canvas?.hasAttribute('data-drawn')) resolve(looks.size);
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
  );
  // The old picture, the new one, and at least one on the way.
  expect(frames).toBeGreaterThanOrEqual(3);
  expect(await picture()).not.toBe(before);
});

test('with reduced motion, everything happens at once', async ({ page }) => {
  await watch(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(RESULT);
  await page.getByRole('button', { name: 'Why this works' }).click();
  await page.locator('[data-slot=top] button').click();
  await expect(page.getByRole('heading', { name: 'Top' })).toBeFocused();
  expect(await seen(page)).toEqual([]);
});
