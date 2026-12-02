import { expect, test } from '@playwright/test';

test('atlas shell renders for visual review', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByTestId('atlas-map')).toBeVisible();
  await expect(page.getByText(/\d+ places/)).toBeVisible();
  await expect(page.getByText('Select a place')).toBeVisible();

  await page.screenshot({
    path: 'test-results/visual/atlas-shell.png',
    fullPage: true,
  });
});
