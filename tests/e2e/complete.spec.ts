/**
 * The redesign's Complete my outfit (canvas CP4, MC1): the pieces you have, then where, how, and an
 * outfit built around them.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
const rows = (page: Page) => page.getByRole('list', { name: 'Your pieces' }).getByRole('listitem');
const outfit = (page: Page) => page.getByRole('list', { name: 'The outfit' }).getByRole('button');
const next = (page: Page) => button(page, 'Next: where you’re going');
const CHINOS = '?s=pieces&pa=f&c=bottom:chinos.olive';

async function open(page: Page, query: string) {
  await page.goto(`./next.html${query}`);
  await expect(page.locator('canvas')).toHaveAttribute('data-drawn', '', { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the pieces have no axe violations, closed or open (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page, '?s=pieces&pa=f');
    const clean = async () => {
      expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    };
    await clean();
    await button(page, /^Shoes/).click();
    await button(page, 'Desert boot').click();
    await clean();
    await page.getByRole('searchbox').fill('teal');
    await expect(page.getByRole('radio', { checked: true })).toHaveText('Teal');
    await clean();
  });
}

test('from one piece to an outfit around it', async ({ page }) => {
  await page.goto('./next.html');
  await button(page, /^Complete my outfit/).click();
  await expect(heading(page)).toHaveText('What have you got?');
  await expect(heading(page)).toBeFocused();
  await expect(next(page)).toHaveAttribute('aria-disabled', 'true');

  await button(page, /^Bottom/).click();
  await button(page, 'Chinos').click();
  await page.getByRole('radio', { name: 'Olive' }).click();
  await expect(page.getByRole('img', { name: /^Your olive chinos\./ })).toBeVisible();
  await button(page, 'Done').click();
  await expect(button(page, /^Bottom · yours Olive chinos/)).toBeFocused();

  await next(page).click();
  await page.getByRole('main').locator('label').filter({ hasText: 'Meeting friends' }).click();
  await button(page, 'Next').click();
  await expect(page.getByRole('list', { name: 'Progress' }).getByRole('listitem')).toHaveCount(3);
  await button(page, 'Suggest an outfit').click();
  await expect(outfit(page).nth(2)).toHaveText(/Bottom · yours\s*Olive chinos/);

  // Yours stays through every suggestion.
  for (let i = 2; i <= 6; i++) {
    await button(page, 'Next outfit').click();
    await expect(page.getByRole('img', { name: `Outfit ${String(i)} of 6` })).toBeVisible();
    await expect(outfit(page).filter({ hasText: 'yours' })).toHaveText(/Olive chinos/);
  }

  // And every question keeps its answer on the way back.
  await button(page, /Change$/).click();
  await button(page, 'Back').click();
  await expect(page.getByRole('radio', { name: /Meeting friends/ })).toBeChecked();
  await button(page, 'Back').click();
  await expect(rows(page).nth(2)).toHaveText(/Olive chinos/);
});

test('search chooses the colour it names, and any colour can be yours', async ({ page }) => {
  await open(page, CHINOS);
  await button(page, /^Bottom/).click();
  const search = page.getByRole('searchbox', { name: 'Search colours for chinos' });
  await search.fill('maroon');
  await expect(page.getByText('“maroon” is called Burgundy here.')).toBeVisible();
  await expect(rows(page).nth(2)).toContainText('Burgundy chinos');
  await search.fill('');
  // It stays on the family of the colour just chosen; the others are a press away.
  await expect(button(page, 'Reds and pinks')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('radio', { checked: true })).toHaveText('Burgundy');
  await button(page, 'Yellows and purples').click();
  await page.getByRole('radio', { name: 'Lavender' }).click();
  await expect(rows(page).nth(2)).toContainText('Lavender chinos');
  // A reload keeps it.
  await page.reload();
  await expect(rows(page).nth(2)).toContainText('Lavender chinos');
});

test('a colour chosen from a search is still in view once the search is cleared', async ({
  page,
}) => {
  await open(page, CHINOS);
  await button(page, /^Bottom/).click();
  await button(page, 'Blues').click();
  const search = page.getByRole('searchbox', { name: 'Search colours for chinos' });
  await search.fill('green');
  await page.getByRole('radio', { name: 'Forest' }).click();
  await search.fill('');
  await expect(page.getByRole('radio', { checked: true })).toHaveText('Forest');
});

test('every family of colours shows in full, and none moves the rows below', async ({ page }) => {
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, CHINOS);
    await button(page, /^Bottom/).click();
    const colours = page.getByRole('radiogroup', { name: 'Colour' });
    const families = page.getByRole('group', { name: 'Kind of colour' }).getByRole('button');
    await expect(families).toHaveCount(7);
    const shoes = rows(page).last();
    const before = await shoes.boundingBox();
    let seen = 0;
    for (const family of await families.all()) {
      await family.click();
      await expect(family).toHaveAttribute('aria-pressed', 'true');
      seen += await colours.getByRole('radio').count();
      expect(await shoes.boundingBox()).toEqual(before);
      // Nothing inside it scrolls or is cut off.
      const hidden = await colours.evaluate((el) => {
        let box: Element | null = el;
        while (box && box !== document.body) {
          if (
            box.scrollHeight > box.clientHeight + 1 &&
            getComputedStyle(box).overflowY !== 'visible'
          )
            return box.className;
          box = box.parentElement;
        }
        return null;
      });
      expect(hidden).toBeNull();
    }
    expect(seen).toBeGreaterThanOrEqual(50);
  }
});

test('a suit takes the trousers’ place, and a whole outfit leaves nothing to pick', async ({
  page,
}) => {
  await open(page, CHINOS);
  await button(page, /^Jacket/).click();
  await button(page, 'Suit').click();
  await expect(rows(page)).toHaveCount(3);
  await button(page, /^Top/).click();
  await button(page, 'Formal shirt').click();
  await expect(next(page)).not.toHaveAttribute('aria-disabled');
  await button(page, /^Shoes/).click();
  await button(page, 'Closed formal lace-up').click();
  await expect(page.getByText(/^That’s a whole outfit,/)).toBeVisible();
  await expect(next(page)).toHaveCount(0);
  await expect(button(page, 'Check it instead')).toBeVisible();
  await button(page, 'Remove').click();
  await expect(next(page)).not.toHaveAttribute('aria-disabled');
});

test('your own jacket answers How’s jacket question', async ({ page }) => {
  await page.goto('./next.html?s=how&pa=f&ev=friends&c=layer:bomber.navy');
  await expect(heading(page)).toHaveText('How do you like it?');
  await expect(page.getByRole('main').getByText('No jacket')).toHaveCount(0);
  await expect(page.getByRole('main').getByText('Weather')).toBeVisible();
});

test('Build an outfit around these opens Complete with the piece, and Back undoes it', async ({
  page,
}) => {
  await page.goto('./next.html?s=result&ev=office');
  const suggested = await outfit(page).last().innerText();
  await outfit(page).last().click();
  await button(page, /^Build an outfit around these/).click();
  await expect(heading(page)).toHaveText('What have you got?');
  await expect(rows(page).last()).toContainText(suggested.split('\n').at(-1) ?? '?');
  await next(page).click();
  await expect(page.getByRole('radio', { name: /Everyday office/ })).toBeChecked();
  // Both the page's own Back and the browser's lead to the outfit it came from.
  await button(page, 'Back').click();
  await button(page, 'Back').click();
  await expect(outfit(page).last()).toHaveText(suggested.replace('\n', ''));
  await page.goForward();
  await expect(heading(page)).toHaveText('What have you got?');
  await page.goBack();
  await expect(outfit(page).last()).toHaveText(suggested.replace('\n', ''));
});

const TSHIRT = '?s=result&pa=f&ev=office&c=layer:sport-coat.navy~top:crew-tee.navy';
const pieces = (page: Page) => page.getByRole('list', { name: 'Your pieces' });

test('Nothing fits says which piece is in the way, swaps it, and undoes that', async ({ page }) => {
  await open(page, TSHIRT);
  await expect(heading(page)).toHaveText('Nothing fits for the office.');
  await expect(page.getByText(/^A T-shirt is too casual for the office/)).toBeVisible();
  await expect(rows(page).nth(1)).toContainText('Too casual for the office');
  await expect(rows(page).nth(2)).toContainText('Our pick, once the top works');

  await button(page, 'Swap it for me').click();
  await expect(outfit(page).first()).toHaveText(/Jacket · yours\s*Navy structured blazer/);
  await expect(heading(page)).toBeFocused();
  await expect(heading(page)).toHaveAccessibleDescription(/^We swapped your navy T-shirt for /);
  // It follows the outfit on the stage.
  const said = await page.getByText(/^We swapped/).innerText();
  await button(page, 'Next outfit').click();
  await expect(page.getByRole('img', { name: 'Outfit 2 of 6' })).toBeVisible();
  const shirt = (await outfit(page).nth(1).innerText()).split('\n').at(-1) ?? '?';
  await expect(page.getByText(/^We swapped/)).toContainText(new RegExp(`${shirt}\\.$`, 'i'));
  expect(said).toMatch(/shirt\.$/);

  await button(page, 'Undo').click();
  await expect(heading(page)).toHaveText('Nothing fits for the office.');
  await expect(heading(page)).toBeFocused();
  await expect(rows(page).nth(1)).toContainText('Navy T-shirt');
});

test('Nothing fits leads back to the piece, or on to an event that takes them all', async ({
  page,
}) => {
  await open(page, TSHIRT);
  await button(page, 'Change it').click();
  await expect(heading(page)).toHaveText('What have you got?');
  await expect(button(page, 'T-shirt')).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(heading(page)).toHaveText('Nothing fits for the office.');

  await page.getByRole('group', { name: 'It still works for' }).getByRole('button').nth(1).click();
  await expect(button(page, /^Dinner out/)).toBeVisible();
  await expect(outfit(page).filter({ hasText: 'yours' })).toHaveCount(2);
  await expect(heading(page)).toBeFocused();
  await expect(page.getByText(/^We swapped/)).toHaveCount(0);
});

test('every piece in the way goes at once, and what’s left is a suggestion', async ({ page }) => {
  await open(page, '?s=result&pa=f&ev=interview&c=bottom:sweatpants.mid-grey');
  await expect(heading(page)).toHaveText('Nothing fits for a job interview.');
  await button(page, 'Swap them for me').click();
  await expect(page.getByText(/^We swapped your mid grey joggers for /)).toBeVisible();
  await expect(outfit(page).filter({ hasText: 'yours' })).toHaveCount(0);
  await button(page, 'Undo').click();
  await expect(pieces(page)).toContainText('Mid grey joggers');

  // Going back to change an answer keeps the swap.
  await button(page, 'Swap them for me').click();
  await expect(page.getByText(/^We swapped/)).toBeVisible();
  await button(page, /Change$/).click();
  await expect(heading(page)).toHaveText('How do you like it?');
  await button(page, 'Suggest an outfit').click();
  await expect(outfit(page).first()).toBeVisible();
  await expect(outfit(page).filter({ hasText: 'yours' })).toHaveCount(0);
});

test('two pieces that clash say what rules them out', async ({ page }) => {
  await open(page, '?s=result&pa=f&ev=none&c=bottom:jeans.mid-wash~footwear:oxford.black');
  await expect(heading(page)).toHaveText('These don’t go together.');
  await expect(rows(page).last()).toContainText('Don’t go with your mid wash jeans');
  await expect(page.getByRole('group', { name: 'It still works for' })).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Nothing fits, and what we swapped, have no axe violations (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const clean = async () => {
      expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    };
    await open(
      page,
      '?s=result&pa=f&ev=client&c=bottom:jeans.mid-wash~footwear:canvas-sneaker.optic-white',
    );
    await clean();
    await open(page, TSHIRT);
    await clean();
    await button(page, 'Swap it for me').click();
    await expect(page.getByText(/^We swapped/)).toBeVisible();
    await clean();
  });
}

test('Nothing fits stays inside the window', async ({ page }) => {
  const over = () =>
    page.evaluate(() => {
      const { scrollWidth, scrollHeight, clientWidth, clientHeight } = document.documentElement;
      return [scrollWidth - clientWidth, Math.max(0, scrollHeight - clientHeight)];
    });
  await page.setViewportSize({ width: 1440, height: 900 });
  const worst =
    '?s=result&pa=f&ev=wedding&c=layer:denim-jacket.mid-wash~top:sweatshirt.navy~bottom:sweatpants.mid-grey';
  await open(page, worst);
  expect(await over()).toEqual([0, 0]);
  for (const [width, height] of [
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height });
    expect((await over())[0], String(width)).toBe(0);
  }
});

test('a row opens without the page growing past the window, but for the shoes’ many kinds', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, CHINOS);
  const tall = () => page.evaluate(() => document.documentElement.scrollHeight);
  expect(await tall()).toBe(900);
  for (const [row, garment, most] of [
    [/^Jacket/, 'Bomber jacket', 900],
    [/^Top/, 'Polo shirt', 900],
    [/^Bottom/, 'Jeans', 900],
    [/^Shoes/, 'Suede loafer', 980],
  ] as const) {
    await button(page, row).click();
    await button(page, garment).click();
    expect(await tall(), garment).toBeLessThanOrEqual(most);
    await button(page, 'Remove').click();
  }
});

for (const [width, height] of [
  [1920, 1080],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 640],
] as const) {
  test(`the pieces fit across ${String(width)} × ${String(height)}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, CHINOS);
    await button(page, /^Bottom/).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBe(0);
  });
}
