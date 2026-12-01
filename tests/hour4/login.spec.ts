import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { users } from '../../fixtures/users';

test.describe('login', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
  });

  test('valid credentials reach the secure area', async ({ page }) => {
    await login.login(users.valid.username, users.valid.password);
    await expect(page).toHaveURL(/\/secure$/);
    await login.expectFlash('You logged into a secure area!');
  });

  test('invalid username shows an error', async ({ page }) => {
    await login.login(users.invalidUser.username, users.invalidUser.password);
    await expect(page).toHaveURL(/\/login$/);
    await login.expectFlash('Your username is invalid!');
  });

  test('invalid password shows an error', async () => {
    await login.login(users.invalidPass.username, users.invalidPass.password);
    await login.expectFlash('Your password is invalid!');
  });
});
