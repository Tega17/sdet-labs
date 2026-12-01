import { test, expect } from '@playwright/test';

test('type into the TinyMCE editor inside an iframe', async ({ page }) => {
  await page.goto('/iframe');
  const editor = page.frameLocator('iframe#mce_0_ifr, iframe[id^="mce_"]').locator('#tinymce');
  await editor.clear();
  await editor.fill('Written from Playwright');
  await expect(editor).toHaveText('Written from Playwright');
});

test('read the middle frame from nested frames', async ({ page }) => {
  await page.goto('/nested_frames');
  const middle = page
    .frameLocator('frame[name="frame-top"]')
    .frameLocator('frame[name="frame-middle"]');
  await expect(middle.locator('#content')).toHaveText('MIDDLE');
});

test('new window opens with expected heading', async ({ context, page }) => {
  await page.goto('/windows');
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: 'Click Here' }).click(),
  ]);
  await newPage.waitForLoadState();
  await expect(newPage.getByRole('heading', { name: 'New Window' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Opening a new window' })).toBeVisible();
});

test('JS alert, confirm and prompt', async ({ page }) => {
  await page.goto('/javascript_alerts');

  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Click for JS Alert' }).click();
  await expect(page.locator('#result')).toHaveText('You successfully clicked an alert');

  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
  await expect(page.locator('#result')).toHaveText('You clicked: Cancel');

  page.once('dialog', (d) => d.accept('Tega'));
  await page.getByRole('button', { name: 'Click for JS Prompt' }).click();
  await expect(page.locator('#result')).toHaveText('You entered: Tega');
});
