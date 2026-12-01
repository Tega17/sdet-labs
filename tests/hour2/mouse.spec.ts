import { test, expect } from '@playwright/test';

test('hover reveals user caption', async ({ page }) => {
  await page.goto('/hovers');
  const figure = page.locator('.figure').nth(0);
  await figure.hover();
  await expect(figure.getByRole('heading')).toHaveText('name: user1');
  await expect(figure.getByRole('link', { name: 'View profile' })).toBeVisible();
});

test('right-click opens a context menu that triggers an alert', async ({ page }) => {
  await page.goto('/context_menu');
  const dialogMessages: string[] = [];
  page.on('dialog', async (dialog) => {
    dialogMessages.push(dialog.message());
    await dialog.accept();
  });

  await page.locator('#hot-spot').click({ button: 'right' });
  await expect.poll(() => dialogMessages).toEqual(['You selected a context menu']);
});

test('drag column A onto column B', async ({ page }) => {
  await page.goto('/drag_and_drop');
  const a = page.locator('#column-a');
  const b = page.locator('#column-b');
  await expect(a.locator('header')).toHaveText('A');

  await a.dragTo(b);

  await expect(a.locator('header')).toHaveText('B');
  await expect(b.locator('header')).toHaveText('A');
});

test('report broken images', async ({ page }) => {
  await page.goto('/broken_images');
  const broken = await page.locator('img').evaluateAll(
    (imgs) => imgs.filter((img) => (img as HTMLImageElement).naturalWidth === 0).length,
  );
  expect(broken).toBeGreaterThan(0);
});

test('add three elements, delete one', async ({ page }) => {
  await page.goto('/add_remove_elements/');
  const add = page.getByRole('button', { name: 'Add Element' });
  await add.click();
  await add.click();
  await add.click();
  await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(3);
  await page.getByRole('button', { name: 'Delete' }).first().click();
  await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(2);
});
