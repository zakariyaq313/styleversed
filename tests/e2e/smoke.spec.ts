import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the app opens on step 1 with no axe violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('./');
    await expect(
      page.getByRole('heading', { level: 1, name: 'What do you need today?' }),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-mode', colorScheme);

    const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('the theme toggle switches mode and offers the other one', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeFocused();
});

test('Continue stays focusable but does nothing until the step is answered', async ({ page }) => {
  await page.goto('./');
  const next = page.getByRole('button', { name: 'Continue' });
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  await next.focus();
  await expect(next).toBeFocused();
});

test('phones lose the shortcuts button and keep the Lookbook named', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Keyboard shortcuts' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Lookbook 0 saved outfits' })).toBeVisible();
});
