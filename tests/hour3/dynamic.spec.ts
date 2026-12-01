import { test, expect } from '@playwright/test';

test('example 1: element is hidden then shown', async ({ page }) => {
  await page.goto('/dynamic_loading/1');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('#loading')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hello World!' })).toBeVisible({ timeout: 10_000 });
});

test('example 2: element is rendered after load', async ({ page }) => {
  await page.goto('/dynamic_loading/2');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('heading', { name: 'Hello World!' })).toBeVisible({ timeout: 10_000 });
});

test('enable the text input', async ({ page }) => {
  await page.goto('/dynamic_controls');
  const input = page.getByRole('textbox');
  await expect(input).toBeDisabled();

  await page.getByRole('button', { name: 'Enable' }).click();
  await expect(page.getByText("It's enabled!")).toBeVisible();
  await expect(input).toBeEnabled();

  await input.fill('hello');
  await expect(input).toHaveValue('hello');
});

test('remove the checkbox', async ({ page }) => {
  await page.goto('/dynamic_controls');
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText("It's gone!")).toBeVisible();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
});
