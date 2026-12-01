import { expect, test } from '@playwright/test';

test('atlas landing renders for visual review', async ({ page }) => {
  await page.goto('/vi');

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Khám phá vùng đất, địa danh và hành trình trong Kinh Thánh.',
    }),
  ).toBeVisible();

  await page.screenshot({
    path: 'test-results/visual/atlas-landing.png',
    fullPage: true,
  });
});
