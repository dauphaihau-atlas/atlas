import { expect, test } from '@playwright/test';

test('default locale renders the atlas landing and links to every section', async ({
  page,
}) => {
  await page.goto('/vi');

  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Khám phá vùng đất, địa danh và hành trình trong Kinh Thánh.',
    }),
  ).toBeVisible();

  await page.locator('a[href="/vi/places"]').click();
  await expect(page).toHaveURL(/\/vi\/places$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Địa danh' }),
  ).toBeVisible();
});

test('language switcher keeps the current page in the other locale', async ({
  page,
}) => {
  await page.goto('/vi/places');

  await page.getByRole('link', { name: 'English' }).click();

  await expect(page).toHaveURL(/\/en\/places$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Places' }),
  ).toBeVisible();
});

test('root path negotiates to a supported locale', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/(vi|en)$/);
});
