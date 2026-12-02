import { expect, test } from '@playwright/test';

test('English atlas is the default at /', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: /Elora/ })).toBeVisible();
  await expect(page.getByTestId('atlas-map')).toBeVisible();
  await expect(page.getByText(/\d+ places/)).toBeVisible();
  await expect(page.getByText('Select a place')).toBeVisible();
});

test('English place panel shows confidence and illustrative data on /', async ({ page }) => {
  await page.goto('/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await expect(page.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
  await expect(panel.getByText('High confidence')).toBeVisible();
  await expect(
    panel.getByText('Illustrative seed data — not a verified gazetteer.'),
  ).toBeVisible();
});

test('selected place is URL-driven and can be closed on /vi/', async ({ page }) => {
  await page.goto('/vi/?place=jerusalem');

  const panel = page.getByRole('complementary');

  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.getByRole('heading', { name: 'Giê-ru-sa-lem' })).toBeVisible();
  await expect(panel.getByText('Thành phố')).toBeVisible();
  await expect(panel.getByText('Độ tin cậy cao')).toBeVisible();
  await expect(
    panel.getByText('Dữ liệu mẫu minh họa — chưa phải bản đồ địa lý đã kiểm chứng.'),
  ).toBeVisible();
  await expect(panel.getByText('35.2137, 31.7683')).toBeVisible();

  await page.getByRole('button', { name: 'Đóng' }).click();

  await expect(page).toHaveURL(/\/vi\/$/);
  await expect(page.getByRole('heading', { name: 'Giê-ru-sa-lem' })).toBeHidden();
  await expect(page.getByText('Chọn một địa danh')).toBeVisible();
});

test('language switcher reaches the unprefixed English atlas', async ({ page }) => {
  await page.goto('/vi/');

  await page.getByRole('link', { name: 'English' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByPlaceholder('Search places…')).toBeVisible();
  await expect(page.getByText('Select a place')).toBeVisible();
});

test('Vietnamese paths get the Vietnamese not-found page', async ({ page }) => {
  await page.goto('/vi/nonexistent');

  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.getByRole('button', { name: 'Về Elora' })).toHaveAttribute('href', '/vi/');
});

test('English paths get the English not-found page', async ({ page }) => {
  await page.goto('/nonexistent');

  await expect(page.getByRole('heading', { name: 'This page could not be found' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'Back to Elora' })).toHaveAttribute('href', '/');
});
