/**
 * What loads when: the outfit on screen first, and the ones likely to be next before they're asked for,
 * so flipping, changing a piece and arriving at the result don't wait for photos.
 */
import { expect, test, type Page } from '@playwright/test';

const PHOTOS = /\/figure\/[^/]+\.webp\?v=/;
const OFFICE = ['unstructured-blazer', 'ocbd', 'wool-trousers', 'penny-loafer'];
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const drawn = (page: Page) => page.locator('canvas[data-drawn]');
const skeleton = (page: Page) => page.locator('[data-skeleton]');

/** The garments whose photos were asked for, in order. */
function photosOf(page: Page): string[] {
  const asked: string[] = [];
  page.on('request', (request) => {
    const id = /\/figure\/([^/.]+)\.tone\.webp/.exec(request.url())?.[1];
    if (id) asked.push(id);
  });
  return asked;
}

/** Waits until no more photos are being asked for. */
async function quiet(asked: readonly string[]) {
  let last = -1;
  await expect
    .poll(
      () => {
        const same = asked.length > 0 && asked.length === last;
        last = asked.length;
        return same;
      },
      { intervals: [700], timeout: 15_000 },
    )
    .toBe(true);
}

test('the other five outfits are drawn before they are asked for', async ({ page }) => {
  const asked = photosOf(page);
  await page.goto('./?s=result&ev=dinner');
  await expect(drawn(page)).toBeVisible({ timeout: 15_000 });
  await quiet(asked);
  await page.route(PHOTOS, (route) => route.abort());
  for (let outfit = 2; outfit <= 6; outfit++) {
    await button(page, 'Next outfit').click();
    await expect(page.getByRole('img', { name: `Outfit ${String(outfit)} of 6` })).toBeVisible();
    await expect(drawn(page)).toBeVisible();
    await expect(skeleton(page)).toHaveCount(0);
  }
});

test('the others are still drawn ahead when the first outfit’s photos fail at first', async ({
  page,
}) => {
  await page.route(PHOTOS, (route) => route.abort());
  const failed = page.waitForEvent('requestfailed', (request) => PHOTOS.test(request.url()));
  await page.goto('./?s=result&ev=dinner');
  await failed;
  await expect(skeleton(page)).toHaveCSS('opacity', '1');
  await page.unroute(PHOTOS);
  const asked = photosOf(page);
  await expect(drawn(page)).toBeVisible({ timeout: 10_000 });
  await quiet(asked);
  await page.route(PHOTOS, (route) => route.abort());
  for (let i = 0; i < 5; i++) {
    await button(page, 'Next outfit').click();
    await expect(drawn(page)).toBeVisible();
  }
});

test('the first outfit is drawn while How is still being answered', async ({ page }) => {
  const asked = photosOf(page);
  await page.goto('./?s=how&ev=office');
  await quiet(asked);
  expect([...new Set(asked)].sort()).toEqual([...OFFICE].sort());
  await page.route(PHOTOS, (route) => route.abort());
  await button(page, 'Suggest an outfit').click();
  await expect(drawn(page)).toBeVisible();
});

test('our options for a piece are drawn before one is chosen', async ({ page }) => {
  const asked = photosOf(page);
  await page.goto('./?s=result&ev=office');
  await expect(drawn(page)).toBeVisible({ timeout: 15_000 });
  await page.getByRole('list', { name: 'The outfit' }).getByRole('button').last().click();
  const options = page.getByRole('list', { name: /^Options for/ }).getByRole('button');
  await expect(options).toHaveCount(5);
  await quiet(asked);
  await page.route(PHOTOS, (route) => route.abort());
  for (let i = 1; i < 5; i++) {
    await options.nth(i).click();
    await expect(options.nth(i)).toHaveAttribute('aria-pressed', 'true');
    await expect(drawn(page)).toBeVisible();
  }
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`a skeleton takes the old outfit’s place while photos are slow (motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    let answer = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      answer = resolve;
    });
    await page.route(/\/figure\/running-sneaker\./, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('./?s=result&ev=weekend');
    await expect(drawn(page)).toBeVisible({ timeout: 15_000 });
    await page.getByRole('list', { name: 'The outfit' }).getByRole('button').last().click();
    await button(page, 'Any shoes, any colour').click();
    await button(page, 'Running shoe').click();
    await expect(skeleton(page)).toHaveCSS('opacity', '1');
    // The old outfit is gone: it isn't what the words are about any more.
    await expect(page.locator('canvas')).toHaveCSS('opacity', '0');
    answer();
    await expect(drawn(page)).toBeVisible();
    await expect(drawn(page)).toHaveCSS('opacity', '1');
    await expect(skeleton(page)).toHaveCount(0);
  });
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 384, height: 636 }, hasTouch: true, isMobile: true });

  test('the landing’s other outfits wait until the first has its photos', async ({ page }) => {
    const asked = photosOf(page);
    let answer = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      answer = resolve;
    });
    await page.route(PHOTOS, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('./');
    await quiet(asked);
    expect([...new Set(asked)].sort()).toEqual([...OFFICE].sort());
    answer();
    await expect(drawn(page)).toBeVisible({ timeout: 15_000 });
    // Then they come on their own, so turning the cover waits for nothing.
    await expect.poll(() => asked.some((photo) => photo.includes('bomber'))).toBe(true);
    await quiet(asked);
    await page.context().setOffline(true);
    for (let i = 0; i < 4; i++) {
      await button(page, 'Next outfit').tap();
      await expect(drawn(page)).toBeVisible();
    }
  });

  test('the landing’s first outfit starts loading without waiting for the worker', async ({
    page,
  }) => {
    const asked = photosOf(page);
    await page.route(/\/assets\/worker-[^/]+\.js/, (route) => route.abort());
    await page.goto('./');
    await quiet(asked);
    expect(asked.sort()).toEqual([...OFFICE].sort());
    asked.length = 0;
    // Any other screen shows other clothes.
    await page.goto('./?s=where');
    await page.waitForTimeout(500);
    expect(asked).toEqual([]);
  });
});
