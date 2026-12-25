/**
 * The result (canvas R3, R5–R9): the outfit for the answers, and changing it in place.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const pieces = (page: Page) => page.getByRole('list', { name: 'The outfit' }).getByRole('button');
const options = (page: Page) =>
  page.getByRole('list', { name: /^Options for/ }).getByRole('button');
const dots = (page: Page) => page.getByRole('img', { name: /^Outfit \d of 6$/ });

async function open(page: Page, query = '?s=result&ev=office') {
  await page.goto(`./${query}`);
  await expect(pieces(page).first()).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the result has no axe violations, open or closed (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page);
    const clean = async () => {
      expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    };
    await button(page, 'Why this works').click();
    await clean();
    await pieces(page).last().click();
    await button(page, /^Show all/).click();
    await expect(options(page).nth(6)).toBeVisible();
    await clean();
    await button(page, 'Any shoes, any colour').click();
    await button(page, 'Running shoe').click();
    await expect(heading(page)).toHaveText('Not for the office.');
    await clean();
  });
}

test('the answers lead to an outfit, and Change leads back to them', async ({ page }) => {
  await page.goto('./');
  await button(page, 'Suggest an outfit').click();
  await page.getByRole('main').locator('label').filter({ hasText: 'Meeting friends' }).click();
  await button(page, 'Next').click();
  await button(page, /^Look/).click();
  await page.getByRole('button', { name: 'Rugged', exact: true }).click();
  await button(page, 'Suggest an outfit').click();

  await expect(pieces(page)).toHaveCount(4);
  await expect(heading(page)).toBeFocused();
  await expect(page).toHaveTitle('Your outfit · SuitTheDay');
  await expect(page.getByText('for meeting friends:')).toBeVisible();
  const rugged = await pieces(page).allInnerTexts();

  await button(page, /^Meeting friends · Rugged look/).click();
  await expect(heading(page)).toHaveText('How do you like it?');
  await button(page, /^Look/).click();
  await page.getByRole('button', { name: 'Minimal', exact: true }).click();
  await button(page, 'Suggest an outfit').click();
  await expect(button(page, /^Meeting friends · Minimal look/)).toBeVisible();
  await expect.poll(() => pieces(page).allInnerTexts()).not.toEqual(rugged);
});

test('a wedding’s day or evening reaches the outfit', async ({ page }) => {
  await open(page, '?s=result&ev=wedding&t=day');
  const day = await pieces(page).allInnerTexts();
  await open(page, '?s=result&ev=wedding&t=evening');
  expect(await pieces(page).allInnerTexts()).not.toEqual(day);
});

test('next and previous go through six outfits, and a reload keeps the one shown', async ({
  page,
}) => {
  await open(page);
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6');
  await expect(button(page, 'Previous outfit')).toHaveAttribute('aria-disabled', 'true');
  const seen = new Set([(await pieces(page).allInnerTexts()).join()]);
  for (let i = 2; i <= 6; i++) {
    await button(page, 'Next outfit').click();
    await expect(dots(page)).toHaveAccessibleName(`Outfit ${String(i)} of 6`);
    seen.add((await pieces(page).allInnerTexts()).join());
  }
  expect(seen.size).toBe(6);
  await expect(button(page, 'Next outfit')).toHaveAttribute('aria-disabled', 'true');
  await button(page, 'Previous outfit').click();
  const fifth = await pieces(page).allInnerTexts();
  await page.reload();
  await expect(dots(page)).toHaveAccessibleName('Outfit 5 of 6');
  expect(await pieces(page).allInnerTexts()).toEqual(fifth);
});

test('a piece’s options change only that piece, and the change is kept', async ({ page }) => {
  await open(page);
  const before = await pieces(page).allInnerTexts();
  await pieces(page).last().click();
  await expect(page.getByRole('heading', { level: 2, name: 'Shoes' })).toBeFocused();
  await expect(options(page)).toHaveCount(5);
  await expect(options(page).first()).toHaveAttribute('aria-pressed', 'true');

  const rows = await options(page).allInnerTexts();
  await options(page).nth(1).click();
  await expect(options(page).nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(options(page).nth(1)).toContainText('In this outfit');
  // The rows stay where they were.
  expect((await options(page).allInnerTexts()).map((t) => t.split('\n')[0])).toEqual(
    rows.map((t) => t.split('\n')[0]),
  );

  await button(page, 'Back to the pieces').click();
  await expect(pieces(page).last()).toBeFocused();
  const after = await pieces(page).allInnerTexts();
  expect(after.slice(0, 3)).toEqual(before.slice(0, 3));
  expect(after[3]).not.toBe(before[3]);

  // Going on and coming back doesn't lose it, and nor does a reload.
  await button(page, 'Next outfit').click();
  await button(page, 'Previous outfit').click();
  expect(await pieces(page).allInnerTexts()).toEqual(after);
  await page.reload();
  await expect(pieces(page).last()).toHaveText(/./);
  expect(await pieces(page).allInnerTexts()).toEqual(after);
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6');
});

test('Show all brings every option it promised', async ({ page }) => {
  await open(page, '?s=result&ev=interview');
  await pieces(page).first().click();
  const all = button(page, /^Show all/);
  const promised = Number(/\d+/.exec(await all.innerText())?.[0]);
  expect(promised).toBeGreaterThan(5);
  await all.click();
  await expect(options(page)).toHaveCount(promised);
  await expect(all).toHaveCount(0);
});

test('going back to a changed outfit with its options open builds on that outfit', async ({
  page,
}) => {
  await open(page);
  await pieces(page).last().click();
  await options(page).nth(1).click();
  await button(page, 'Back to the pieces').click();
  const changed = await pieces(page).allInnerTexts();
  await button(page, 'Next outfit').click();
  await pieces(page).last().click();
  await expect(options(page)).toHaveCount(5);
  await button(page, 'Previous outfit').click();
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6');
  await expect(options(page)).toHaveCount(5);
  await options(page).nth(2).click();
  await button(page, 'Back to the pieces').click();
  const after = await pieces(page).allInnerTexts();
  expect(after.slice(0, 3)).toEqual(changed.slice(0, 3));
  expect(after[3]).not.toBe(changed[3]);
});

test('an engine that didn’t load starts again on Try again', async ({ page }) => {
  const workers = /\/assets\/worker-[^/]+\.js$/;
  await page.route(workers, (route) => route.abort());
  await page.goto('./?s=result&ev=office');
  await expect(heading(page)).toHaveText('That didn’t work.');
  await page.unroute(workers);
  await button(page, 'Try again').click();
  await expect(pieces(page)).toHaveCount(4);
  await expect(heading(page)).toBeFocused();
});

test('stamps only the outfits that earn it, a casual one with its own word (D85)', async ({
  page,
}) => {
  await open(page, '?s=result&ev=weekend');
  await expect(page.getByText('Effortless.')).toBeVisible();
  await open(page, '?s=result&ev=office');
  await expect(page.getByText(/^(Classic|Effortless)\.$/)).toHaveCount(0);
});

test('any garment goes on, with what we think of it', async ({ page }) => {
  await open(
    page,
    '?s=result&ev=office&o=layer:none~top:ocbd.light-blue~bottom:wool-trousers.mid-grey~footwear:penny-loafer.espresso',
  );
  await expect(page.getByText('Classic.')).toBeVisible();
  await pieces(page).last().click();
  await button(page, 'Any shoes, any colour').click();
  await button(page, 'Running shoe').click();
  await expect(heading(page)).toHaveText('Not for the office.');
  await expect(page.getByText(/^Running shoes are too casual for the office/)).toBeVisible();
  await expect(page.getByText('Classic.')).toHaveCount(0);
  await button(page, 'Leather loafer').click();
  await expect(heading(page)).not.toHaveText('Not for the office.');
});

test('the arrow keys go through the colours', async ({ page }) => {
  await open(page);
  await pieces(page).last().click();
  await button(page, 'Any shoes, any colour').click();
  const colours = page.getByRole('radiogroup', { name: 'Colour' });
  const chosen = colours.getByRole('radio', { checked: true });
  const first = await chosen.innerText();
  await chosen.focus();
  await page.keyboard.press('ArrowRight');
  await expect(chosen).not.toHaveText(first);
  await expect(chosen).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(chosen).toHaveText(first);
});

test('a suit is one piece, and leaves its trousers behind', async ({ page }) => {
  await open(page, '?s=result&ev=client');
  await pieces(page).first().click();
  await button(page, 'Any jacket, any colour').click();
  // Exact: the app's own name starts with it.
  await page.getByRole('button', { name: 'Suit', exact: true }).click();
  await button(page, 'Back to our picks').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Suit' })).toBeVisible();
  await button(page, 'Back to the pieces').click();
  await expect(pieces(page)).toHaveCount(3);
  await pieces(page).first().click();
  await button(page, 'Any jacket, any colour').click();
  await button(page, 'No jacket').click();
  await button(page, 'Back to our picks').click();
  await button(page, 'Back to the pieces').click();
  await expect(pieces(page)).toHaveText([/No jacket/, /Top/, /formal trousers/, /Shoes/]);
});

for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
] as const) {
  test(`opening a piece moves nothing at ${String(width)} × ${String(height)}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const tops = async () => {
      const card = page.locator('[data-move="card"]');
      return [(await heading(page).boundingBox())?.y, (await card.boundingBox())?.y];
    };
    const before = await tops();
    for (const slot of [0, 1, 2, 3]) {
      await pieces(page).nth(slot).click();
      await expect(page.getByRole('heading', { level: 2 })).toBeFocused();
      await page.evaluate(() => {
        window.scrollTo(0, 0);
      });
      expect(await tops()).toEqual(before);
      await button(page, 'Back to the pieces').click();
      await expect(pieces(page).nth(slot)).toBeFocused();
    }
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    expect(await tops()).toEqual(before);
  });
}

test('Share is at the top, above the outfit’s name', async ({ page }) => {
  await open(page);
  const share = await button(page, 'Share').boundingBox();
  const name = await heading(page).boundingBox();
  expect((share?.y ?? Infinity) + (share?.height ?? 0)).toBeLessThanOrEqual(name?.y ?? 0);
});

test('a skeleton stands in until the outfit is drawn', async ({ page }) => {
  const photos = /\/figure\/[^/]+\.webp\?v=/;
  let answer = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await page.route(photos, async (route) => {
    await held;
    await route.continue();
  });
  await open(page);
  const stage = page.getByRole('region', { name: 'The outfit on the figure' });
  await expect(stage.locator('[data-skeleton]')).toBeVisible();
  answer();
  await expect(stage.locator('canvas[data-drawn]')).toBeVisible();
  await expect(stage.locator('[data-skeleton]')).toHaveCount(0);
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`no skeleton shows for photos that are already here (motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await open(page);
    const drawn = page.locator('canvas[data-drawn]');
    await expect(drawn).toBeVisible();
    await page.evaluate(() => {
      const seen = window as unknown as { strongest: number };
      seen.strongest = 0;
      const look = () => {
        const skeleton = document.querySelector('[data-skeleton]');
        const opacity = skeleton ? Number(getComputedStyle(skeleton).opacity) : 0;
        seen.strongest = Math.max(seen.strongest, opacity);
        requestAnimationFrame(look);
      };
      look();
    });
    await button(page, 'How outfits are judged').click();
    await button(page, 'Back').click();
    await expect(drawn).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { strongest: number }).strongest)).toBe(
      0,
    );
  });
}

test('photos that fail leave the skeleton, and are asked for again', async ({ page }) => {
  const photos = /\/figure\/[^/]+\.webp\?v=/;
  await page.route(photos, (route) => route.abort());
  await open(page);
  const stage = page.getByRole('region', { name: 'The outfit on the figure' });
  await expect(stage.locator('[data-skeleton]')).toBeVisible();
  await page.unroute(photos);
  await expect(stage.locator('canvas[data-drawn]')).toBeVisible({ timeout: 10_000 });
  await expect(stage.locator('[data-skeleton]')).toHaveCount(0);
});

test('choosing a garment never moves the choices', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await pieces(page).last().click();
  const title = () => page.getByRole('heading', { level: 2 }).boundingBox();
  const place = await title();
  await button(page, 'Any shoes, any colour').click();
  for (const name of ['Running shoe', 'Desert boot', 'Leather Chelsea boot', 'Canvas sneaker']) {
    await button(page, name).click();
    await expect(button(page, name)).toHaveAttribute('aria-pressed', 'true');
    expect((await title())?.y, name).toBe(place?.y);
  }
});

test('a link it can’t read falls back: no event asks for one, a bad outfit shows the best', async ({
  page,
}) => {
  await page.goto('./?s=result');
  await expect(heading(page)).toHaveText('Where are you going?');
  await open(page, '?s=result&ev=office&o=layer:none~top:toga.purple');
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6');
});

for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
] as const) {
  test(`the result fits across ${String(width)} × ${String(height)}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, '?s=result&ev=client&weather=cold&look=classic&avoid=green.purple');
    const overflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    expect(await overflow()).toBe(0);
    await pieces(page).first().click();
    await button(page, /^Any jacket/).click();
    expect(await overflow()).toBe(0);
  });
}
