import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { users } from '../../fixtures/users';

test.describe('Login page (refactored)', () => {
  test('successful login shows the flash message and lands on /secure', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(users.valid.username, users.valid.password);

    await loginPage.expectFlash('You logged into a secure area!');
    await expect(page).toHaveURL(/\/secure$/);
    await expect(page.getByRole('heading', { name: 'Secure Area', exact: true })).toBeVisible();
  });
});
