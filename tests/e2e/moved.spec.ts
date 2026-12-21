import { expect, test } from '@playwright/test';

test('a link shared before the redesign became the site still opens its outfit', async ({
  page,
}) => {
  const query =
    '?s=result&ev=dinner&o=layer:sport-coat.navy~top:ocbd.light-blue~bottom:chinos.stone~footwear:penny-loafer.espresso';
  await page.goto(`./next.html${query}`);
  await expect(page).toHaveURL(/\/styleversed\/\?s=result/);
  const pieces = page.getByRole('list', { name: 'The outfit' });
  await expect(pieces).toContainText('Light blue casual shirt');
  await expect(pieces).toContainText('Stone chinos');
});
