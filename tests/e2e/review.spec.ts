/**
 * The screenshot review loop (CLAUDE.md §11). Not a test: it photographs the app at the design's
 * widths in both modes, for a person to look at before a UI task is called done.
 *
 *   REVIEW=1 pnpm exec playwright test review
 *
 * Shots land in tests/e2e/__screenshots__/review/ (git-ignored). The results are shot with a light,
 * a dark and a saturated outfit; the theme follows the outfit from session 15.
 */
import { test, type Page } from '@playwright/test';

const WIDTHS = [1440, 1024, 768, 390];
const DIR = 'tests/e2e/__screenshots__/review';

test.skip(!process.env.REVIEW, 'Set REVIEW=1 to take review screenshots.');

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of WIDTHS) {
    test(`step 1 · ${colorScheme} · ${String(width)}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await page.goto('./');
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: `${DIR}/step1-${colorScheme}-${String(width)}.png`,
        fullPage: true,
      });
    });
  }

  test(`step 1 · ${colorScheme} · keyboard focus on Continue`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    await page.evaluate(() => document.fonts.ready);
    for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
    await page.screenshot({ path: `${DIR}/step1-${colorScheme}-focus.png` });
  });
}

/** Waits until every figure on screen has painted its photo (the worker answers in about a second cold). */
async function figuresDrawn(page: Page) {
  await page.waitForFunction(() =>
    [...document.querySelectorAll('canvas')].every((c) => c.hasAttribute('data-drawn')),
  );
}

/** Clicks a radio card by its visible label. */
async function pick(page: Page, name: string) {
  await page
    .locator('label')
    .filter({ has: page.getByRole('radio', { name: new RegExp(name) }) })
    .click();
}

async function toStep(page: Page, path: string, event?: string) {
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  await pick(page, path);
  await page.getByRole('button', { name: 'Continue' }).click();
  if (event) {
    await pick(page, event);
    await page.getByRole('button', { name: 'Continue' }).click();
  }
}

async function garment(page: Page, row: string, name: string) {
  await page.getByRole('combobox', { name: `${row} garment` }).click();
  await page.getByRole('option', { name: new RegExp(`^${name}`) }).click();
}

/** The session-12 states, each against its design board (design-reference/design-handoff.md). */
const STATES: Record<string, (page: Page, phone: boolean) => Promise<void>> = {
  event: async (page) => {
    await toStep(page, 'Find what goes');
    await pick(page, 'Dinner out');
  },
  'pieces-empty': async (page) => {
    await toStep(page, 'Find what goes', 'Dinner out');
  },
  'garment-list': async (page) => {
    await toStep(page, 'Find what goes', 'Dinner out');
    await page.getByRole('combobox', { name: 'Shoes garment' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
  },
  picker: async (page, phone) => {
    await toStep(page, 'Find what goes', 'Dinner out');
    await garment(page, 'Top', 'Formal shirt');
    if (phone) {
      await page.getByRole('button', { name: 'Done' }).click();
      await page.getByRole('button', { name: /^Top colour/ }).click();
    }
    await page.getByRole('searchbox').fill('wine');
  },
  chooser: async (page, phone) => {
    await toStep(page, 'Find what goes', 'Dinner out');
    await garment(page, 'Top', 'Casual shirt');
    if (phone) {
      await page.getByRole('button', { name: 'Done' }).click();
      await page.getByRole('button', { name: /^Top colour/ }).click();
    }
    await page.getByRole('button', { name: 'Can’t find your colour?' }).click();
    await page.getByRole('textbox', { name: /Colour code/ }).fill('#72303F');
  },
  'pieces-filled': async (page, phone) => {
    await toStep(page, 'Find what goes', 'Dinner out');
    for (const [row, name, colour] of [
      ['Top', 'Casual shirt', 'Light Blue'],
      ['Bottom', 'Chinos', 'Stone'],
    ] as const) {
      await garment(page, row, name);
      if (phone) {
        await page.getByRole('button', { name: 'Done' }).click();
        await page.getByRole('button', { name: new RegExp(`^${row} colour`) }).click();
      }
      await page.getByRole('radio', { name: colour, exact: true }).first().click();
    }
    await page.getByRole('button', { name: /Add a jacket or coat/ }).click();
  },
  conflict: async (page) => {
    await toStep(page, 'Find what goes', 'Dinner out');
    for (const [row, name] of [
      ['Bottom', 'Joggers'],
      ['Shoes', 'Closed formal lace-up'],
    ] as const) {
      await garment(page, row, name);
      await page.keyboard.press('Escape');
    }
  },
};

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of [1440, 390]) {
    for (const [name, reach] of Object.entries(STATES)) {
      test(`${name} · ${colorScheme} · ${String(width)}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: width < 768 ? 844 : 1100 });
        await reach(page, width < 768);
        await figuresDrawn(page);
        await page.screenshot({
          path: `${DIR}/${name}-${colorScheme}-${String(width)}.png`,
          fullPage: true,
        });
      });
    }
  }
}

/** Find results around one piece of the user's, through the real steps. */
async function findAround(page: Page, phone: boolean, event: string, name: string, colour: string) {
  await toStep(page, 'Find what goes', event);
  await garment(page, 'Top', name);
  if (phone) {
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: /^Top colour/ }).click();
  }
  await page.getByRole('radio', { name: colour, exact: true }).first().click();
  await page.getByRole('button', { name: 'Show outfits' }).click();
  await page.getByText(/^BEST MATCH/).waitFor();
}

/** The check result for three pieces of the user's, through the real steps. */
async function checkOf(
  page: Page,
  phone: boolean,
  event: string,
  pieces: readonly (readonly [string, string, string])[],
) {
  await toStep(page, 'Check an outfit', event);
  for (const [row, name, colour] of pieces) {
    await garment(page, row, name);
    if (phone) {
      await page.getByRole('button', { name: 'Done' }).click();
      await page.getByRole('button', { name: new RegExp(`^${row} colour`) }).click();
    }
    await page.getByRole('radio', { name: colour, exact: true }).first().click();
  }
  await page.getByRole('button', { name: 'Check my outfit' }).click();
  await page.getByText(/^YOUR OUTFIT/).waitFor();
}

const TEE: readonly (readonly [string, string, string])[] = [
  ['Top', 'T-shirt', 'Ecru'],
  ['Bottom', 'Chinos', 'Khaki'],
  ['Shoes', 'Leather loafer', 'Black'],
];

/** The session-13 results, each with a light, a dark or a saturated outfit on stage. */
const RESULTS: Record<string, (page: Page, phone: boolean) => Promise<void>> = {
  'result-light': (page, phone) =>
    findAround(page, phone, 'Dinner out', 'Casual shirt', 'Optic White'),
  'result-saturated': (page, phone) =>
    findAround(page, phone, 'Drinks with friends', 'Polo shirt', 'Coral'),
  'result-dark': async (page) => {
    await toStep(page, 'whole outfit');
    await pick(page, 'Job interview');
    await page.getByRole('button', { name: 'Show outfits' }).click();
    await page.getByText(/^BEST MATCH/).waitFor();
  },
  'see-all': async (page, phone) => {
    await findAround(page, phone, 'Dinner out', 'Casual shirt', 'Optic White');
    await page.getByRole('button', { name: /^See all/ }).click();
    await page.getByRole('dialog').getByRole('listitem').first().waitFor();
  },
  swap: async (page, phone) => {
    await findAround(page, phone, 'Dinner out', 'Casual shirt', 'Optic White');
    await page.getByRole('button', { name: 'Swap the shoes' }).click();
    await page.getByRole('listbox').getByRole('option').first().waitFor();
  },
  'swap-all': async (page, phone) => {
    await findAround(page, phone, 'Drinks with friends', 'Polo shirt', 'Coral');
    await page.getByRole('button', { name: 'Swap the jacket' }).click();
    await page.getByRole('button', { name: /^Show all/ }).click();
    await page.getByRole('option', { name: 'No jacket' }).waitFor();
  },
  'style-options': async (page, phone) => {
    await findAround(page, phone, 'Dinner out', 'Casual shirt', 'Optic White');
    await page.getByRole('button', { name: 'Style options' }).click();
    await page.getByRole('radio', { name: 'English' }).check();
    await page.getByRole('switch').click();
    await page.getByRole('button', { name: 'Style options' }).focus();
  },
  change: async (page, phone) => {
    await findAround(page, phone, 'Dinner out', 'Casual shirt', 'Optic White');
    await page.getByRole('button', { name: 'Change your top' }).click();
    await page.getByRole('dialog', { name: /^Colour for your/ }).waitFor();
  },
  'event-list': async (page, phone) => {
    await findAround(page, phone, 'Dinner out', 'Casual shirt', 'Optic White');
    await page.getByRole('combobox', { name: 'Going to' }).click();
    await page.getByRole('option', { name: /^Dinner out/ }).waitFor();
  },
  check: (page, phone) => checkOf(page, phone, 'Dinner out', TEE),
  'check-add': async (page, phone) => {
    await checkOf(page, phone, 'Dinner out', TEE);
    await page.getByRole('button', { name: 'Add a jacket' }).click();
    await page.getByRole('combobox', { name: 'Jacket or coat garment' }).waitFor();
  },
  'check-fixed': async (page, phone) => {
    await checkOf(page, phone, 'Dinner out', TEE);
    await page.getByRole('button', { name: /Tobacco leather loafer/ }).click();
    await page.getByRole('heading', { name: 'This works' }).waitFor();
  },
  'check-saturated': (page, phone) =>
    checkOf(page, phone, 'Everyday office', [
      ['Top', 'Polo shirt', 'Coral'],
      ['Bottom', 'Joggers', 'Navy'],
      ['Shoes', 'Running shoe', 'Black'],
    ]),
  swapped: async (page, phone) => {
    await findAround(page, phone, 'Drinks with friends', 'Polo shirt', 'Coral');
    await page.getByRole('button', { name: 'Swap the bottom' }).click();
    await page.getByRole('listbox').getByRole('option').nth(2).click();
    await page.getByText(/^YOUR SWAP · FROM/).waitFor();
  },
};

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of WIDTHS) {
    for (const [name, reach] of Object.entries(RESULTS)) {
      test(`${name} · ${colorScheme} · ${String(width)}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
        await reach(page, width < 768);
        await page.evaluate(() => document.fonts.ready);
        await figuresDrawn(page);
        const fullPage = !['see-all', 'swap', 'swap-all', 'change', 'event-list'].includes(name);
        // A full-page shot of a scrolled page draws the sticky header mid-page.
        if (fullPage) {
          await page.evaluate(() => {
            window.scrollTo(0, 0);
          });
        }
        await page.screenshot({
          path: `${DIR}/${name}-${colorScheme}-${String(width)}.png`,
          fullPage,
        });
      });
    }
  }
}
