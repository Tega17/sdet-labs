import { test, expect } from '@playwright/test';

test.describe('the-internet: smoke', () => {
  test('home page loads and lists examples', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/The Internet/);
    await expect(page.getByRole('heading', { name: 'Welcome to the-internet' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Checkboxes' })).toBeVisible();
  });

  test('clicking a link navigates to its page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Add/Remove Elements' }).click();
    await expect(page).toHaveURL(/\/add_remove_elements\/$/);
    await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();
  });
});
