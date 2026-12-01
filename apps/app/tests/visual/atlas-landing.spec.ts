import { expect, test } from '@playwright/test';

test('atlas shell renders for visual review', async ({ page }) => {
  await page.goto('/vi');

  await expect(page.getByTestId('atlas-map')).toBeVisible();
  await expect(page.getByText('30 địa danh')).toBeVisible();
  await expect(page.getByText('Chọn một địa danh')).toBeVisible();

  await page.screenshot({
    path: 'test-results/visual/atlas-shell.png',
    fullPage: true,
  });
});
