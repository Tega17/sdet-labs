import { test, expect } from '@playwright/test';

test('secure area is reachable with saved auth state', async ({ page }) => {
  await page.goto('/secure');
  await expect(page).toHaveURL(/\/secure$/);
  await expect(page.getByRole('link', { name: /logout/i })).toBeVisible();
});
