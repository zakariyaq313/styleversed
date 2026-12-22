/**
 * Check my outfit (canvas KP, KV7): what you have on, then where, then a verdict with
 * the smallest change that settles it.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
const outfit = (page: Page) =>
  page.getByRole('list', { name: 'Your outfit' }).getByRole('listitem');
/** The outfit on the approved board. */
const BOARD =
  '&pa=c&ev=office&c=layer:sport-coat.navy~top:ocbd.light-blue~bottom:chinos.olive~footwear:derby.black';

async function open(page: Page, query: string) {
  await page.goto(`./${query}`);
  await expect(page.locator('canvas').first()).toHaveAttribute('data-drawn', '', {
    timeout: 15_000,
  });
  await page.evaluate(() => document.fonts.ready);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the verdict has no axe violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const clean = async () => {
      expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    };
    await open(page, `?s=result${BOARD}`);
    await expect(heading(page)).toHaveText('One thing to look at.');
    await button(page, 'Why the rest works').click();
    await clean();
    await page.getByRole('slider').press('PageUp');
    await clean();
    await button(page, 'Put on tobacco').click();
    await expect(heading(page)).toHaveText('This works.');
    await clean();
  });
}

test('from what you have on to a verdict, a change and back', async ({ page }) => {
  await page.goto('./');
  await button(page, /^Check my outfit/).click();
  await expect(heading(page)).toHaveText('What are you wearing?');
  const next = button(page, 'Next: where you’re going');
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  for (const [row, garment, colour] of [
    [/^Top/, 'Casual shirt', 'Light Blue'],
    [/^Bottom/, 'Chinos', 'Olive'],
    [/^Shoes/, 'Open formal lace-up', 'Black'],
  ] as const) {
    await button(page, row).click();
    await button(page, garment).click();
    await page.getByRole('radio', { name: colour, exact: true }).click();
    await button(page, 'Done').click();
  }
  // A jacket is optional.
  await expect(button(page, /^Jacket Optional/)).toBeVisible();
  await next.click();
  await page.getByRole('main').locator('label').filter({ hasText: 'Everyday office' }).click();
  await button(page, 'Check my outfit').click();

  await expect(heading(page)).toHaveText('One thing to look at.');
  await expect(page.getByText('Change the shoes and it works.')).toBeVisible();
  await expect(outfit(page).last()).toContainText('Black leather reads business');
  await button(page, 'Put on tobacco').click();
  await expect(heading(page)).toHaveText('This works.');
  await expect(heading(page)).toBeFocused();
  await expect(outfit(page).last()).toContainText('Tobacco');
  await expect(outfit(page).last()).not.toContainText('yours');

  await button(page, 'Undo').click();
  await expect(heading(page)).toHaveText('One thing to look at.');
  await expect(outfit(page).last()).toContainText('Black');
  await button(page, 'Change them').click();
  await expect(heading(page)).toHaveText('What are you wearing?');
  // The shoes are open already.
  await expect(button(page, 'Open formal lace-up')).toHaveAttribute('aria-pressed', 'true');
});

test('the handle compares yours with the change, by keyboard, by dragging and by a tap', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, `?s=result${BOARD}`);
  const handle = page.getByRole('slider', { name: 'Compare with tobacco' });
  await expect(handle).toHaveAttribute('aria-valuetext', '27% suggested');
  await expect(page.getByText('One thing.', { exact: true })).toBeVisible();
  const stage = await page.getByRole('region', { name: 'Your outfit on the figure' }).boundingBox();
  /** The handle's middle, across the stage from 0 to 1: always on the line, never off the panel. */
  const across = async () => {
    const box = await handle.boundingBox();
    const line = await handle.locator('..').boundingBox();
    if (!stage || !box || !line) throw new Error('Nothing is drawn there.');
    expect(Math.abs(box.x + box.width / 2 - (line.x + line.width / 2))).toBeLessThan(1);
    expect(box.x).toBeGreaterThan(stage.x);
    expect(box.x + box.width).toBeLessThan(stage.x + stage.width);
    return (box.x + box.width / 2 - stage.x) / stage.width;
  };
  expect(await across()).toBeCloseTo(0.32, 1);
  await handle.press('End');
  await expect(handle).toHaveAttribute('aria-valuetext', 'All suggested');
  expect(await across()).toBeCloseTo(0.9, 1);
  await handle.press('Home');
  await expect(handle).toHaveAttribute('aria-valuenow', '0');
  expect(await across()).toBeCloseTo(0.1, 1);

  const at = await handle.boundingBox();
  if (!stage || !at) throw new Error('Nothing is drawn there.');
  await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
  await page.mouse.down();
  await page.mouse.move(stage.x + stage.width / 2, at.y, { steps: 5 });
  await page.mouse.up();
  await expect(handle).toHaveAttribute('aria-valuenow', '50');
  expect(await across()).toBeCloseTo(0.5, 1);

  // Dragging is never the only way with a pointer (SC 2.5.7): a click puts the line there.
  await page.mouse.click(stage.x + stage.width * 0.7, stage.y + stage.height * 0.3);
  await expect(handle).toHaveAttribute('aria-valuenow', '75');
  expect(await across()).toBeCloseTo(0.7, 1);
});

test('the two names stay where they are, and each hides when the line reaches it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, `?s=result${BOARD}`);
  const handle = page.getByRole('slider', { name: 'Compare with tobacco' });
  const suggested = page.getByText('Suggested', { exact: true });
  const yours = page.getByText('Yours', { exact: true });
  const places = async () => [(await suggested.boundingBox())?.x, (await yours.boundingBox())?.x];
  await expect(suggested).toHaveCSS('opacity', '1');
  await expect(yours).toHaveCSS('opacity', '1');
  const before = await places();
  await handle.press('End');
  await expect(yours).toHaveCSS('opacity', '0');
  await expect(suggested).toHaveCSS('opacity', '1');
  expect(await places()).toEqual(before);
  await handle.press('Home');
  await expect(suggested).toHaveCSS('opacity', '0');
  await expect(yours).toHaveCSS('opacity', '1');
  expect(await places()).toEqual(before);
});

test('a change pressed twice is undone once, and none of ours becomes yours', async ({ page }) => {
  await open(
    page,
    '?s=result&pa=c&ev=office&c=top:crew-tee.optic-white~bottom:chinos.khaki~footwear:derby.black',
  );
  // The T-shirt comes first: the shoes' colour is only worth saying once the event is happy.
  await expect(heading(page)).toHaveText('Not for the office.');
  await expect(page.getByText(/^Black leather reads/)).toHaveCount(0);
  await button(page, /^Put on .+ shirt$/).dblclick();
  await expect(heading(page)).toHaveText('One thing to look at.');
  await button(page, 'Undo').click();
  await expect(heading(page)).toHaveText('Not for the office.');
  await button(page, /^Put on .+ shirt$/).click();
  await expect(heading(page)).toHaveText('One thing to look at.');
  await button(page, 'Put on tobacco').click();
  await expect(heading(page)).toHaveText('This works.');
  await expect(outfit(page).filter({ hasText: 'yours' })).toHaveText(/Khaki chinos/);
});

const SHORTS =
  '?s=result&pa=c&ev=client&c=top:crew-tee.navy~bottom:shorts.khaki~footwear:canvas-sneaker.optic-white';

test('an outfit wrong for the event says so first, and one press changes all of it', async ({
  page,
}) => {
  await open(page, SHORTS);
  await expect(heading(page)).toHaveText('Not for a client meeting.');
  await expect(page.getByText('Too casual.', { exact: true })).toBeVisible();
  await expect(
    page.getByText('A T-shirt, shorts and canvas sneakers are too casual for a client meeting.'),
  ).toBeVisible();
  await expect(page.getByText('Too casual for a client meeting', { exact: true })).toHaveCount(3);
  await button(page, 'Make all 3 changes').click();
  await expect(heading(page)).toHaveText('This works.');
  await expect(heading(page)).toBeFocused();
  await button(page, 'Undo').click();
  await expect(heading(page)).toHaveText('Not for a client meeting.');

  // Or it goes somewhere else as it is.
  await page.getByRole('group', { name: 'It still works for' }).getByRole('button').first().click();
  await expect(heading(page)).not.toHaveText('Not for a client meeting.');
  await expect(heading(page)).toBeFocused();
  await expect(outfit(page).filter({ hasText: 'yours' })).toHaveCount(3);
  await expect(page.getByRole('button', { name: /^Client meeting/ })).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`an outfit wrong for the event fits the window, with no axe violations (${colorScheme})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await open(page, SHORTS);
    await expect(heading(page)).toHaveText('Not for a client meeting.');
    expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(900);
    await page.setViewportSize({ width: 360, height: 640 });
    // The phone layout takes over on the next frame.
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      )
      .toBe(0);
  });
}

test('a whole outfit in Complete can be checked instead', async ({ page }) => {
  await open(
    page,
    '?s=pieces&pa=f&c=layer:suit.navy~top:dress-shirt.optic-white~footwear:oxford.black',
  );
  await button(page, 'Check it instead').click();
  await page.getByRole('main').locator('label').filter({ hasText: 'Job interview' }).click();
  await button(page, 'Check my outfit').click();
  await expect(heading(page)).toHaveText('This works.');
  await expect(outfit(page)).toHaveCount(3);
  await page.goBack();
  await expect(page.getByRole('radio', { name: /Job interview/ })).toBeChecked();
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
  test(`the verdict fits across ${String(width)} × ${String(height)}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, `?s=result${BOARD}`);
    await expect(heading(page)).toHaveText('One thing to look at.');
    const [wide, tall] = await page.evaluate(() => {
      const root = document.documentElement;
      return [root.scrollWidth - root.clientWidth, root.scrollHeight] as const;
    });
    expect(wide).toBe(0);
    // Each side's name shows only where the line leaves it room.
    const name = page.getByText('Suggested', { exact: true });
    const box = await name.boundingBox();
    const line = await page.getByRole('slider').locator('..').boundingBox();
    if (!box || !line) throw new Error('Nothing is drawn there.');
    await expect(name).toHaveCSS('opacity', box.x + box.width < line.x ? '1' : '0');
    if (height === 900) expect(tall).toBe(900);
  });
}
