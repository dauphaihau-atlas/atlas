import { expect, test } from '@playwright/test';

test('atlas shell renders for visual review', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByTestId('atlas-map')).toBeVisible();
  await expect(page.getByText(/\d+ places/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();

  await page.screenshot({
    path: 'test-results/visual/atlas-shell.png',
    fullPage: true,
  });
});

test.describe('place panel', () => {
  test.use({ deviceScaleFactor: 2 });

  test('desktop panel renders the editorial layout', async ({ page }) => {
    await page.goto('/?place=jerusalem');

    const panel = page.locator('aside');

    await expect(panel.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
    await expect(panel.getByTestId('stat-references')).toContainText('7');
    await expect(panel.getByTestId('stat-books')).toContainText('5');

    await panel.screenshot({
      path: 'test-results/visual/atlas-panel-desktop@2x.png',
    });
  });

  test('mobile sheet renders the editorial layout', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?place=jerusalem');

    const sheet = page.locator('div.fixed.inset-x-0.bottom-0');

    await expect(sheet.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
    await expect(sheet.getByTestId('stat-references')).toContainText('7');
    expect(
      await sheet.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(1);

    await sheet.screenshot({
      path: 'test-results/visual/atlas-panel-mobile@2x.png',
    });
  });

  test('Vietnamese panel renders the serif diacritics', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/vi/?place=jerusalem');

    const sheet = page.locator('div.fixed.inset-x-0.bottom-0');

    await expect(
      sheet.getByRole('heading', { name: 'Giê-ru-sa-lem' }),
    ).toBeVisible();
    await expect(sheet.getByText('Cựu & Tân Ước', { exact: true })).toBeVisible();

    await sheet.screenshot({
      path: 'test-results/visual/atlas-panel-vi@2x.png',
    });
  });
});
