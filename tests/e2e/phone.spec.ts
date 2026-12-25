/**
 * The phone layouts (D81): every screen at two phone sizes, with a finger. Swipes are sent as real
 * touches, and everything a swipe does is done with a button here too (SC 2.5.1).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const TALL = { width: 390, height: 844 };
/** What an older phone's browser leaves for the page. */
const SMALL = { width: 360, height: 640 };
/** The owner's phone, as Chrome leaves it. */
const OWNERS = { width: 384, height: 636 };
const WORN = 'c=top:crew-tee.ecru~bottom:chinos.khaki~footwear:penny-loafer.black';

test.use({ viewport: TALL, hasTouch: true, isMobile: true });

const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, ...(typeof name === 'string' ? { exact: true } : {}) });
const pieces = (page: Page) => page.getByRole('list', { name: 'The outfit' }).getByRole('button');
const figure = (page: Page) => page.getByRole('main').getByRole('img').and(page.locator('canvas'));
const dots = (page: Page) => page.getByRole('img', { name: /^Outfit \d of 6$/ });
const raise = (page: Page) => button(page, 'Show the details').tap();

async function open(page: Page, query: string) {
  await page.goto(`./${query}`);
  await expect(heading(page)).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('[data-skeleton]')).toHaveCount(0, { timeout: 15_000 });
  for (const canvas of await page.locator('canvas').all()) {
    await expect(canvas).toHaveAttribute('data-drawn', '', { timeout: 15_000 });
  }
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Nothing is drawn there.');
  return box;
}

/** Drags a finger from the middle of something. */
async function swipe(page: Page, from: Locator, dx: number, dy: number) {
  const { x, y, width, height } = await boxOf(from);
  const [startX, startY] = [x + width / 2, y + height / 2];
  const client = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', at: number) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: startX + dx * at, y: startY + dy * at }],
    });
  await send('touchStart', 0);
  for (const at of [0.25, 0.5, 0.75, 1]) await send('touchMove', at);
  await send('touchEnd', 1);
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const clean = async (page: Page) => {
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
};

/** Each screen, and what to open once there. */
const SCREENS: Record<string, [address: string, then?: (page: Page) => Promise<void>]> = {
  landing: [''],
  where: ['?s=where&ev=wedding'],
  how: ['?s=how&ev=dinner&look=rugged', (page) => button(page, /^Colours to avoid/).tap()],
  pieces: ['?s=pieces&c=top:ocbd.light-blue'],
  'a piece of yours': ['?s=pieces&c=top:ocbd.light-blue', (page) => button(page, /^Top/).tap()],
  result: ['?s=result&ev=workplace'],
  details: ['?s=result&ev=client&weather=cold&look=classic&avoid=green.purple', raise],
  'a piece': [
    '?s=result&ev=office',
    async (page) => {
      await raise(page);
      await pieces(page).last().tap();
    },
  ],
  'any piece': [
    '?s=result&ev=office',
    async (page) => {
      await raise(page);
      await pieces(page).last().tap();
      await button(page, 'Any shoes, any colour').tap();
      await button(page, 'Running shoe').tap();
      await expect(page.getByText('Not for the office.').last()).toBeVisible();
    },
  ],
  verdict: [`?s=result&pa=c&ev=dinner&${WORN}`],
  'nothing fits': ['?s=result&pa=f&ev=office&c=top:crew-tee.optic-white'],
  judged: [
    '?s=judged',
    async (page) => {
      await button(page, /^What the labels mean/).tap();
      await button(page, /^Your options/).tap();
    },
  ],
};

for (const [name, [address, then]] of Object.entries(SCREENS)) {
  test(`${name}: no axe violations in either mode, and nothing overflows`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await open(page, address);
    await then?.(page);
    expect(await overflow(page)).toBe(0);
    await clean(page);
    await page.setViewportSize(SMALL);
    expect(await overflow(page)).toBe(0);
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.reload();
    await open(page, address);
    await then?.(page);
    expect(await overflow(page)).toBe(0);
    await clean(page);
  });
}

/** The big word on the landing's cover. */
const word = (page: Page) => page.locator('[data-word]');
const cover = (page: Page) => page.getByRole('region', { name: 'Outfits we’d pick' });

test('the landing is one screen: a word, an outfit in front of it, and the three ways in', async ({
  page,
}) => {
  for (const size of [TALL, OWNERS, SMALL]) {
    await page.setViewportSize(size);
    await open(page, '');
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(size.height);
    await expect(word(page)).toHaveText('Office');
    await expect(button(page, 'Suggest an outfit')).toBeInViewport({ ratio: 1 });
    for (const tool of ['Complete my outfit', 'Check my outfit']) {
      await expect(button(page, tool)).toBeInViewport({ ratio: 1 });
      expect((await boxOf(button(page, tool))).height).toBeGreaterThanOrEqual(44);
    }
    // Clear of the button below, and larger than the row's figures were (267 px on the owner's phone).
    const clothes = await boxOf(page.locator('canvas'));
    const main = await boxOf(button(page, 'Suggest an outfit'));
    expect(clothes.y + clothes.height).toBeLessThanOrEqual(main.y);
    expect(clothes.height).toBeGreaterThan(320);
  }
});

test('a swipe or an arrow turns the cover to the next outfit, in its own colour', async ({
  page,
}) => {
  await page.setViewportSize(OWNERS);
  await open(page, '');
  const backdrop = () => cover(page).evaluate((el) => getComputedStyle(el).backgroundColor);
  const office = await backdrop();
  const before = await boxOf(page.locator('canvas'));
  await swipe(page, page.locator('canvas'), -120, 6);
  await expect(word(page)).toHaveText('Weekend');
  await expect.poll(backdrop).not.toBe(office);
  await swipe(page, page.locator('canvas'), 120, 6);
  await expect(word(page)).toHaveText('Office');
  // Round in both directions, and every word fits between the edges.
  for (const next of ['Weekend', 'Wedding', 'Dinner', 'Travel', 'Office']) {
    await button(page, 'Next outfit').tap();
    await expect(word(page)).toHaveText(next);
    await expect
      .poll(async () => {
        const { x, width } = await boxOf(word(page));
        return x >= 8 && x + width <= OWNERS.width - 8 && width > OWNERS.width * 0.7;
      })
      .toBe(true);
    // The figure stays where it is, whatever the word.
    expect(await boxOf(page.locator('canvas'))).toEqual(before);
  }
  await button(page, 'Previous outfit').tap();
  await expect(word(page)).toHaveText('Travel');
  await expect(cover(page).getByRole('status')).toHaveText(/^Travel day: olive bomber jacket, /i);
});

test('the outfit on the cover leads to its event’s result, and Back returns to it', async ({
  page,
}) => {
  await open(page, '');
  await button(page, 'Next outfit').tap();
  await button(page, 'Next outfit').tap();
  await button(page, /^Wedding guest: navy suit/i).tap();
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6', { timeout: 15_000 });
  await expect(figure(page)).toHaveAccessibleName(/^Navy suit, /);
  await page.goBack();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
  await expect(word(page)).toHaveText('Wedding');
});

test('light and dark change the cover it’s turned to', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, '');
  await button(page, 'Next outfit').tap();
  await button(page, 'Next outfit').tap();
  const hue = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--stage').split(' ').at(-1),
    );
  await expect.poll(hue).toBe('83.5)');
  await button(page, 'Switch to dark theme').tap();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  expect(await hue()).toBe('83.5)');
});

test('choosing an event brings up what it means, clear of the event itself', async ({ page }) => {
  await page.setViewportSize(SMALL);
  await open(page, '?s=where');
  await expect(button(page, 'Next')).toHaveCount(0);
  const last = page.locator('label').filter({ hasText: 'At home' });
  await last.tap();
  await expect(page.getByRole('heading', { name: 'At home' })).toBeVisible();
  await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 });
  const [tile, bar] = [await boxOf(last), await boxOf(page.getByRole('region'))];
  expect(tile.y + tile.height).toBeLessThanOrEqual(bar.y);
});

test('the result fills the phone, and a swipe or an arrow brings the next outfit', async ({
  page,
}) => {
  await open(page, '?s=result&ev=office');
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(TALL.height);
  const stage = page.getByRole('region', { name: 'The outfit on the figure' });
  await swipe(page, stage, -120, 6);
  await expect(dots(page)).toHaveAccessibleName('Outfit 2 of 6');
  await swipe(page, stage, 120, 6);
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6');
  // Nothing before the first one. A tap right after a flick counts.
  await swipe(page, stage, 120, 6);
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6');
  await button(page, 'Next outfit').tap();
  await expect(dots(page)).toHaveAccessibleName('Outfit 2 of 6');
});

test('the details come up over the figure, which stays as it is', async ({ page }) => {
  await open(page, '?s=result&ev=office');
  const before = await boxOf(figure(page));
  await expect(pieces(page)).toHaveCount(0);

  await swipe(page, button(page, 'Show the details'), 0, -120);
  await expect(pieces(page)).toHaveCount(4);
  expect(await boxOf(figure(page))).toEqual(before);
  // Its buttons are in the part that still shows.
  const sheet = await boxOf(page.getByRole('region', { name: 'Details' }));
  const next = await boxOf(button(page, 'Next outfit'));
  expect(next.y + next.height).toBeLessThan(sheet.y);
  await expect(button(page, 'Switch to dark theme')).toBeInViewport({ ratio: 1 });

  await swipe(page, button(page, 'Hide the details'), 0, 120);
  await expect(pieces(page)).toHaveCount(0);
  expect(await boxOf(figure(page))).toEqual(before);

  // The figure can be swiped as well.
  const stage = page.getByRole('region', { name: 'The outfit on the figure' });
  await swipe(page, stage, 6, -120);
  await expect(pieces(page)).toHaveCount(4);
  await button(page, 'Hide the details').tap();

  await button(page, /^Easy contrast for the office/).tap();
  await expect(pieces(page)).toHaveCount(4);
  await expect(heading(page)).toBeFocused();
});

/** Where each piece is on the figure, from its top to its foot (the baked photos). */
const ON_FIGURE = [
  { name: 'Jacket', from: 0.02, to: 0.44 },
  { name: 'Top', from: 0.02, to: 0.44 },
  { name: 'Bottom', from: 0.4, to: 0.9 },
  { name: 'Shoes', from: 0.88, to: 0.97 },
];

for (const size of [OWNERS, SMALL, TALL]) {
  test(`the figure keeps its size and slides to the piece being changed at ${String(size.width)} × ${String(size.height)}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await open(page, '?s=result&ev=office');
    const large = await boxOf(figure(page));
    await raise(page);
    const sheet = page.getByRole('region', { name: 'Details' });
    for (const [i, { name, from, to }] of ON_FIGURE.entries()) {
      await pieces(page).nth(i).tap();
      await expect(page.getByRole('heading', { name, exact: true })).toBeFocused();
      const on = await boxOf(figure(page));
      expect([on.width, on.height]).toEqual([large.width, large.height]);
      expect(on.y + from * on.height, `${name}, its top`).toBeGreaterThanOrEqual(0);
      const above = (await boxOf(sheet)).y;
      expect(on.y + to * on.height, `${name}, its foot`).toBeLessThanOrEqual(above);
      await button(page, 'Done').tap();
    }
    await button(page, 'Hide the details').tap();
    await expect.poll(() => boxOf(figure(page))).toEqual(large);
  });
}

test('a piece changed on a phone goes on, and the figure goes back to its place', async ({
  page,
}) => {
  await open(page, '?s=result&ev=office');
  const large = await boxOf(figure(page));
  await raise(page);
  await pieces(page).last().tap();
  await expect(page.getByRole('heading', { name: 'Shoes' })).toBeFocused();
  const options = page.getByRole('list', { name: /^Options for/ }).getByRole('button');
  await expect(options).toHaveCount(5);
  await options.nth(3).tap();
  await expect(options.nth(3)).toContainText('On now');
  const chosen = ((await options.nth(3).textContent()) ?? '').replace('On now', '');
  await button(page, 'Done').tap();
  await expect(pieces(page).last()).toBeFocused();
  await expect(pieces(page).last()).toContainText(chosen);
  await button(page, 'Hide the details').tap();
  await expect.poll(() => boxOf(figure(page))).toEqual(large);
});

test('a phone turned on its side and back leaves the figure as tall as it was', async ({
  page,
}) => {
  await page.setViewportSize(OWNERS);
  await open(page, '?s=result&ev=office');
  const large = await boxOf(figure(page));
  await raise(page);
  await pieces(page).last().tap();
  await expect(page.getByRole('heading', { name: 'Shoes' })).toBeFocused();
  await page.setViewportSize({ width: OWNERS.height, height: OWNERS.width });
  await expect.poll(async () => (await boxOf(figure(page))).height).toBeLessThan(large.height);
  await page.setViewportSize(OWNERS);
  await expect.poll(async () => (await boxOf(figure(page))).height).toBe(large.height);
});

test('a piece opened on a wide screen can be closed after the phone is turned', async ({
  page,
}) => {
  await page.setViewportSize({ width: TALL.height, height: TALL.width });
  await open(page, '?s=result&ev=office');
  await pieces(page).last().tap();
  const options = page.getByRole('list', { name: /^Options for/ }).getByRole('button');
  await expect(options).toHaveCount(5);
  await page.setViewportSize(TALL);
  await expect(options).toHaveCount(5);
  await button(page, 'Hide the details').tap();
  await expect(options).toHaveCount(0);
  await expect(button(page, 'Show the details')).toBeVisible();
});

test('a piece that didn’t go on says so above its options', async ({ page }) => {
  await open(page, '?s=result&ev=office');
  await raise(page);
  await pieces(page).last().tap();
  const options = page.getByRole('list', { name: /^Options for/ }).getByRole('button');
  await expect(options).toHaveCount(5);
  await page.evaluate(() => {
    const send = Reflect.get(Worker.prototype, 'postMessage') as (message: object) => void;
    Worker.prototype.postMessage = function (message: { kind: string }) {
      // The engine can't read an outfit that isn't there, and answers with an error.
      send.call(this, message.kind === 'wear' ? { ...message, outfit: null } : message);
    };
  });
  await options.nth(3).tap();
  await expect(page.getByRole('alert')).toContainText('That outfit didn’t go on.');
  await expect(button(page, 'Try again')).toBeVisible();
});

test('your pieces are tags beside the figure, chosen in a sheet', async ({ page }) => {
  await page.setViewportSize(SMALL);
  await open(page, '?s=pieces');
  await expect(button(page, 'Next: where you’re going')).toHaveAttribute('aria-disabled', 'true');
  const standing = await boxOf(figure(page));
  await button(page, /^Shoes/).tap();
  await expect(page.getByRole('heading', { name: 'Shoes' })).toBeFocused();
  // As tall as it was, with its feet above the sheet.
  const on = await boxOf(figure(page));
  expect(on.height).toBe(standing.height);
  expect(on.y + on.height).toBeLessThanOrEqual(
    (await boxOf(page.getByRole('region', { name: 'Details' }))).y,
  );
  await button(page, 'Leather loafer').tap();
  await page.getByRole('radio', { name: 'Tobacco' }).tap();
  await button(page, 'Done').tap();
  await expect(button(page, /^Shoes · yours Tobacco leather loafers/)).toBeFocused();
  await button(page, 'Next: where you’re going').tap();
  await expect(heading(page)).toHaveText('Where are you going?');

  await page.goBack();
  await button(page, /^Shoes/).tap();
  await button(page, 'Remove').tap();
  await expect(button(page, /^Shoes We’ll pick this/)).toBeFocused();
});

test('the verdict has the piece to change first, and the others can be changed too', async ({
  page,
}) => {
  await open(page, `?s=result&pa=c&ev=dinner&${WORN}`);
  const rows = page.getByRole('list', { name: 'Your outfit' }).getByRole('listitem');
  await expect(rows.first()).toContainText('Black leather loafers');
  await expect(rows.nth(1)).toContainText('The whole outfit');
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
  await button(page, /^Top · yours/).tap();
  await expect(page.getByRole('heading', { name: 'Top' })).toBeVisible();
  await expect(button(page, 'T-shirt')).toBeInViewport();
});

test('Nothing fits lists only your pieces, and a swap settles it', async ({ page }) => {
  await open(page, '?s=result&pa=f&ev=office&c=top:crew-tee.optic-white');
  const list = page.getByRole('list', { name: 'Your pieces' });
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(list).toContainText('Jacket, bottom and shoes: our pick, once the top works.');
  await button(page, 'Swap it for me').tap();
  await expect(button(page, 'Undo')).toBeVisible({ timeout: 15_000 });
});

test('the groups of rules stay at the top while they scroll', async ({ page }) => {
  await open(page, '?s=judged');
  const group = page.getByRole('group', { name: 'Which rules' });
  await page.evaluate(() => {
    window.scrollTo(0, 900);
  });
  await expect.poll(async () => (await boxOf(group)).y).toBeLessThan(20);
  await button(page, /^Shoes/).tap();
  // The new group starts at its top.
  await expect(
    page.getByRole('list', { name: 'Shoes' }).getByRole('listitem').first(),
  ).toBeInViewport();
});

test('Share opens the phone’s own menu with the picture and the link', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(navigator, {
      canShare: () => true,
      share: (data: ShareData) => {
        const [file] = data.files ?? [];
        document.title = [data.title, data.url, file?.name, String(file?.size)].join(' | ');
        return Promise.resolve();
      },
    });
  });
  await open(page, '?s=result&ev=office');
  await button(page, 'Share').tap();
  const dialog = page.getByRole('dialog', { name: 'Share this outfit' });
  await expect(dialog.getByRole('img')).toBeVisible({ timeout: 15_000 });
  const box = await boxOf(dialog);
  expect(box.y + box.height).toBe(TALL.height);
  await dialog.getByRole('button', { name: 'Share', exact: true }).tap();
  await expect(page).toHaveTitle(
    /^Balanced Neutrals \| http.*[?&]ev=office.* \| suittheday-[a-z-]+\.png \| \d{4,}$/,
  );
  await clean(page);
  await swipe(page, dialog.getByRole('heading'), 0, 120);
  await expect(dialog).toHaveCount(0);
});

test('without that menu, Copy link is the main button', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(navigator, { canShare: undefined });
  });
  await open(page, '?s=result&ev=office');
  await button(page, 'Share').tap();
  const dialog = page.getByRole('dialog', { name: 'Share this outfit' });
  await expect(dialog.getByRole('button')).toHaveText(['', 'Copy link', 'Save the card']);
});
