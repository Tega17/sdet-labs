import { test, expect } from '@playwright/test';

test.describe('Login page', () => {
  test('successful login shows the flash message and lands on /secure', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/login');

    await page.getByLabel('Username').fill('tomsmith');
    await page.getByLabel('Password').fill('SuperSecretPassword!');
    await page.getByRole('button', { name: 'Login' }).click();

    const flash = page.getByRole('region', { name: 'Messages' });
    await expect(flash).toContainText('You logged into a secure area!');
    await expect(page).toHaveURL('https://the-internet.herokuapp.com/secure');
    await expect(page.getByRole('heading', { name: 'Secure Area', exact: true })).toBeVisible();
  });
});
