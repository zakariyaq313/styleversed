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

test('the landing fits a phone, and an outfit in the row leads to its event’s result', async ({
  page,
}) => {
  for (const size of [TALL, SMALL]) {
    await page.setViewportSize(size);
    await open(page, '');
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(size.height);
    await expect(button(page, 'Check my outfit')).toBeInViewport({ ratio: 1 });
  }
  const row = page.getByRole('list', { name: 'Outfits we’d pick' }).getByRole('button');
  await expect(row).toHaveCount(3);
  await row.last().scrollIntoViewIfNeeded();
  await row.last().tap();
  await expect(button(page, /^Wedding guest/)).toBeVisible({ timeout: 15_000 });
  await expect(dots(page)).toHaveAccessibleName('Outfit 1 of 6');
  await expect(figure(page)).toHaveAccessibleName(/^Outfit: Suit, Navy/);
  await page.goBack();
  await expect(heading(page)).toHaveText(/^Say where you’re going/);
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

test('changing a piece shows the whole outfit above its options', async ({ page }) => {
  await open(page, '?s=result&ev=office');
  const large = await boxOf(figure(page));
  await raise(page);
  await pieces(page).last().tap();
  await expect(page.getByRole('heading', { name: 'Shoes' })).toBeFocused();
  const options = page.getByRole('list', { name: /^Options for/ }).getByRole('button');
  await expect(options).toHaveCount(5);
  const sheet = page.getByRole('region', { name: 'Details' });
  await expect
    .poll(async () => {
      const [on, over] = [await boxOf(figure(page)), await boxOf(sheet)];
      return on.height < large.height && on.y >= 0 && on.y + on.height <= over.y;
    })
    .toBe(true);

  await options.nth(3).tap();
  await expect(options.nth(3)).toContainText('On now');
  const chosen = ((await options.nth(3).textContent()) ?? '').replace('On now', '');
  await button(page, 'Done').tap();
  await expect(pieces(page).last()).toBeFocused();
  await expect(pieces(page).last()).toContainText(chosen);
  await button(page, 'Hide the details').tap();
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
  await button(page, /^Shoes/).tap();
  await expect(page.getByRole('heading', { name: 'Shoes' })).toBeFocused();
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
    /^Balanced Neutrals \| http.*[?&]ev=office.* \| styleversed-[a-z-]+\.png \| \d{4,}$/,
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
