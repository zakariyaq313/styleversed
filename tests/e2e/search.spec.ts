import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** What search engines read, and what a wrong address does (D95). */

const TITLE = 'SuitTheDay: men’s outfits for any occasion';
const HOME = 'https://suittheday.com/';

test('the home page has the same title before and after the app starts', async ({ page }) => {
  const html = await (await page.request.get('./')).text();
  expect(html).toContain(`<title>${TITLE}</title>`);
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page).toHaveTitle(TITLE);
});

test('search engines are told the site’s name, and which page to list', async ({ page }) => {
  await page.goto('./');
  const data = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(data ?? '')).toMatchObject({
    '@type': 'WebSite',
    name: 'SuitTheDay',
    url: HOME,
  });

  const robots = await (await page.request.get('./robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${HOME}sitemap.xml`);
  expect(robots).not.toMatch(/^Disallow: \S/m);
  const sitemap = await (await page.request.get('./sitemap.xml')).text();
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])).toEqual([HOME]);
});

test.describe('a wrong address', () => {
  // GitHub Pages answers one with 404.html, at the address that was asked for.
  test.beforeEach(async ({ page }) => {
    await page.route(/\/no\/such-page/, (route) =>
      route.fulfill({
        status: 404,
        contentType: 'text/html',
        body: readFileSync('public/404.html', 'utf8'),
      }),
    );
  });

  test('goes to the home page, and Back does not return to it', async ({ page }) => {
    await page.goto('./?s=where');
    await page.goto('./no/such-page');
    await expect(page).toHaveURL('/');
    await expect(page).toHaveTitle(TITLE);
    await page.goBack();
    await expect(page).toHaveURL('/?s=where');
  });

  test('keeps a shared outfit’s answers', async ({ page }) => {
    await page.goto('./no/such-page?s=where');
    await expect(page).toHaveURL('/?s=where');
    await expect(page).toHaveTitle('Where are you going? · SuitTheDay');
  });
});

test('without JavaScript the page says what it needs instead of staying blank', async ({
  page,
}) => {
  // Read from the source: Playwright's own switch turns scripts off but still hides <noscript>.
  const html = await (await page.request.get('./')).text();
  expect(html).toMatch(/<noscript>\s*<p[^>]*>\s*SuitTheDay needs JavaScript\./);
});
