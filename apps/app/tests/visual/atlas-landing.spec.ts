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

test('atlas zooms out to the continental world view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  await expect(page.getByTestId('atlas-map')).toBeVisible();

  const zoomOut = page.getByRole('button', { name: 'Zoom out' });

  await expect(zoomOut).toBeVisible();

  // Let the initial fly-to for the default Jerusalem selection settle first,
  // otherwise it lands after the zoom-out clicks and cancels them.
  await page.waitForTimeout(2500);

  // The initial selection flies to Jerusalem; zoom out past the old
  // Eastern-Mediterranean frame until the camera clamps at its minimum.
  for (let step = 0; step < 6; step += 1) {
    await zoomOut.click();
    await page.waitForTimeout(700);
  }

  // Give the low-zoom vector tiles time to paint before capturing.
  await page.waitForTimeout(6000);

  await page.screenshot({
    path: 'test-results/visual/atlas-world-view.png',
  });
});
