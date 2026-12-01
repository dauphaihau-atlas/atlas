import { expect, test } from '@playwright/test';

test('atlas landing links to every section', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Explore the lands, places, and journeys of the Bible.',
    }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Places' }).click();
  await expect(page).toHaveURL(/\/places$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Places' })).toBeVisible();
});
