import { test, expect } from '@playwright/test';
import path from 'path';

test('upload a file', async ({ page }) => {
  await page.goto('/upload');
  const file = path.join(__dirname, '../../fixtures/sample.txt');
  await page.locator('#file-upload').setInputFiles(file);
  await page.getByRole('button', { name: 'Upload' }).click();
  await expect(page.getByRole('heading', { name: 'File Uploaded!' })).toBeVisible();
  await expect(page.locator('#uploaded-files')).toHaveText('sample.txt');
});

test('download a file', async ({ page }) => {
  await page.goto('/download');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.example a[href^="download/"]').first().click(),
  ]);
  expect(download.suggestedFilename().length).toBeGreaterThan(0);
  expect(await download.path()).not.toBeNull();
});

test('status code page returns 404 over HTTP', async ({ request }) => {
  const res = await request.get('https://the-internet.herokuapp.com/status_codes/404');
  expect(res.status()).toBe(404);
});

test('status code page shows the code in the UI', async ({ page }) => {
  const response = await page.goto('/status_codes/404');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'here' })).toBeVisible();
});
