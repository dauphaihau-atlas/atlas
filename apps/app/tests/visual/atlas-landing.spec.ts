import { expect, test } from '@playwright/test';

test('atlas landing renders for visual review', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Explore the lands, places, and journeys of the Bible.',
    }),
  ).toBeVisible();

  await page.screenshot({
    path: 'test-results/visual/atlas-landing.png',
    fullPage: true,
  });
});
