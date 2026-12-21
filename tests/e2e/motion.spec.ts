/**
 * Motion (D68): what moves, and that movement never costs a click, the focus or a step. Every other
 * spec runs with reduced motion, so this is the only one that sees the page moving.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });

const RESULT =
  './next.html?s=result&ev=office&o=layer:sport-coat.navy~top:ocbd.light-blue~bottom:wool-trousers.charcoal~footwear:derby.black';
const COMPLETE = './next.html?s=pieces&pa=f&c=top:ocbd.light-blue';

/** Notes each movement the page starts and its direction, in order. */
async function watch(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const { moving, way } = document.documentElement.dataset;
      seen.push(way ? `${moving ?? ''} ${way}` : (moving ?? ''));
      return start(options);
    };
  });
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
const settled = (page: Page) => expect(page.locator('html')).not.toHaveAttribute('data-moving');

test('a piece opens from the right and goes back from the left, and the focus goes with it', async ({
  page,
}) => {
  await watch(page);
  await page.goto(RESULT);
  await page.locator('[data-slot=footwear] button').click();
  await expect(page.getByRole('heading', { name: 'Shoes' })).toBeFocused();
  await settled(page);
  await page.getByRole('button', { name: 'Back to the pieces' }).click();
  await expect(page.locator('[data-slot=footwear] button')).toBeFocused();
  await settled(page);
  expect(await seen(page)).toEqual(['panel in', 'panel out']);
});

test('a row unfolds and folds up, and removing a piece is one movement', async ({ page }) => {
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
  expect(await seen(page)).toEqual(['panel open', 'panel close']);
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

test('a question unfolds, and an answer folds it up and lands on its row', async ({ page }) => {
  await watch(page);
  await page.goto('./next.html?s=how&ev=office');
  const weather = page.getByRole('button', { name: /^Weather/ });
  await weather.click();
  await page.getByRole('button', { name: 'Cold', exact: true }).click();
  await expect(weather).toBeFocused();
  await expect(weather).toHaveText(/Cold$/);
  await settled(page);
  expect(await seen(page)).toEqual(['panel open', 'panel close']);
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

test('two quick presses on Back move one screen, not two', async ({ page }) => {
  await page.goto('./next.html?s=where&ev=office');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'How do you like it?' })).toBeFocused();
  await settled(page);
  const depth = await page.evaluate(() => history.length);
  // The second press comes once the address has changed but the screen hasn't.
  await page.getByRole('button', { name: 'Back' }).evaluate(
    (button: HTMLElement) =>
      new Promise<void>((done) => {
        const again = () => {
          button.click();
          done();
        };
        window.addEventListener('popstate', again, { once: true });
        button.click();
      }),
  );
  await expect(page.getByRole('heading', { name: 'Where are you going?' })).toBeFocused();
  await settled(page);
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'How do you like it?' })).toBeVisible();
  expect(await page.evaluate(() => history.length)).toBe(depth);
});

test('a list that arrives after its piece was closed moves nothing', async ({ page }) => {
  await watch(page);
  // Holds what the page asks its workers until it's let go.
  await page.addInitScript(() => {
    const held: (() => void)[] = [];
    const gate = {
      closed: false,
      replies: 0,
      open: () => {
        for (const go of held.splice(0)) go();
      },
    };
    Object.assign(window, { gate });
    window.Worker = class extends Worker {
      override postMessage(message: unknown) {
        const go = () => {
          const count = () => {
            gate.replies += 1;
          };
          this.addEventListener('message', count, { once: true });
          super.postMessage(message);
        };
        if (gate.closed) held.push(go);
        else go();
      }
    };
  });
  await page.goto(RESULT);
  await page.locator('[data-slot=footwear] button').click();
  await settled(page);
  await page.evaluate(() => {
    const { gate } = window as unknown as { gate: { closed: boolean; replies: number } };
    gate.closed = true;
    gate.replies = 0;
  });
  await page.getByRole('button', { name: /^Show all/ }).click();
  await page.getByRole('button', { name: 'Back to the pieces' }).click();
  await settled(page);
  await page.evaluate(() => {
    (window as unknown as { gate: { open: () => void } }).gate.open();
  });
  await page.waitForFunction(
    () => (window as unknown as { gate: { replies: number } }).gate.replies > 0,
  );
  await page.evaluate(() => new Promise((done) => setTimeout(done)));
  expect(await seen(page)).toEqual(['panel in', 'panel out']);
});

test('the questions follow from the right, and Back comes from the left', async ({ page }) => {
  await watch(page);
  await page.goto('./next.html?s=where&ev=office');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'How do you like it?' })).toBeFocused();
  await settled(page);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Where are you going?' })).toBeVisible();
  expect(await seen(page)).toEqual(['screen in', 'screen out']);
});

/** Presses a button that changes the screen: where the old one stood, and where its picture does. */
const leavingFrom = (button: Locator) =>
  button.evaluate(async (el: HTMLElement) => {
    const root = document.documentElement;
    const before = document.querySelector('main')?.getBoundingClientRect().top ?? 0;
    el.click();
    const picture = '::view-transition-old(screen)';
    const drawn = () =>
      document
        .getAnimations()
        .filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition'));
    // Until the browser has both pictures there is nothing to measure.
    while (drawn().length === 0) await new Promise(requestAnimationFrame);
    for (const animation of drawn()) animation.pause();
    const group = new DOMMatrix(
      getComputedStyle(root, '::view-transition-group(screen)').transform,
    );
    const during = group.f + parseFloat(getComputedStyle(root, picture).top);
    for (const animation of drawn()) animation.finish();
    return { before, during };
  });

test('a screen left while scrolled down leaves from where it was', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 520 });
  await page.goto('./next.html?s=pieces&pa=f&c=footwear:derby.black');
  await page.locator('[data-slot=footwear] button').click();
  await settled(page);
  const next = page.getByRole('button', { name: /^Next: where/ });
  await next.scrollIntoViewIfNeeded();
  const on = await leavingFrom(next);
  expect(on.before).toBeLessThan(0);
  expect(on.during).toBeCloseTo(on.before, 0);
  await expect(page.getByRole('heading', { name: 'Where are you going?' })).toBeInViewport();
  await settled(page);

  // Back: the browser mustn't scroll this screen to where the pieces had been left.
  const back = await leavingFrom(page.getByRole('button', { name: 'Back', exact: true }));
  expect(back.during).toBeCloseTo(back.before, 0);
});

/** Both halves of the sliding card must travel together: a gap or an overlap shows as a tear. */
test('the card that opens and the one it replaces slide side by side', async ({ page }) => {
  await page.goto(RESULT);
  await page.locator('[data-slot=footwear] button').click();
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .some((a) => (a.effect as KeyframeEffect).pseudoElement === '::view-transition-new(card)'),
  );
  const gaps = await page.evaluate(() => {
    const of = (part: string) => {
      const half = `::view-transition-${part}(card)`;
      const found = document
        .getAnimations()
        .find((a) => (a.effect as KeyframeEffect).pseudoElement === half);
      if (!found) throw new Error(half);
      found.pause();
      return (at: number) => {
        found.currentTime = at;
        return parseFloat(getComputedStyle(document.documentElement, half).translate) || 0;
      };
    };
    const [before, after] = [of('old'), of('new')];
    return [40, 120, 200, 300].map((at) => after(at) - before(at));
  });
  for (const gap of gaps) expect(gap).toBeCloseTo(100, 1);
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

test('the backdrop changes with the figure, not before it', async ({ page }) => {
  await page.goto(RESULT);
  await expect(page.locator('canvas[data-drawn]')).toHaveCount(1);
  // Each frame's backdrop and a patch of the jacket, for as long as both take.
  const halfway = await page.evaluate(async () => {
    const stage = document.querySelector('[data-on-stage]');
    const canvas = document.querySelector('canvas');
    const pen = canvas?.getContext('2d', { willReadFrequently: true });
    if (!stage || !canvas || !pen) throw new Error('Nothing is drawn there.');
    const probe = document.createElement('canvas').getContext('2d');
    if (!probe) throw new Error('No canvas to read colours with.');
    const backdrop = () => {
      probe.fillStyle = getComputedStyle(stage).backgroundColor;
      probe.fillRect(0, 0, 1, 1);
      return [...probe.getImageData(0, 0, 1, 1).data];
    };
    const cloth = () => [
      ...pen.getImageData(canvas.width * 0.3, canvas.height * 0.3, canvas.width * 0.4, 6).data,
    ];
    const frames: { at: number; backdrop: number[]; cloth: number[] }[] = [];
    const next = document.querySelector<HTMLElement>('[aria-label="Next outfit"]');
    next?.click();
    const start = performance.now();
    while (performance.now() - start < 1500) {
      frames.push({ at: performance.now(), backdrop: backdrop(), cloth: cloth() });
      await new Promise(requestAnimationFrame);
    }
    const last = frames.at(-1);
    const half = (of: 'backdrop' | 'cloth') => {
      const left = (now: number[]) =>
        now.reduce((sum, v, i) => sum + Math.abs(v - (last?.[of][i] ?? 0)), 0);
      const all = left(frames[0]?.[of] ?? []);
      if (all === 0) throw new Error(`The ${of} never changed.`);
      return frames.find((f) => left(f[of]) <= all / 2)?.at ?? 0;
    };
    return { backdrop: half('backdrop'), cloth: half('cloth') };
  });
  expect(Math.abs(halfway.backdrop - halfway.cloth)).toBeLessThan(60);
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
