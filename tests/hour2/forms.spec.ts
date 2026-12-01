import { test, expect } from '@playwright/test';

test.describe('checkboxes', () => {
  test('toggle the two checkboxes', async ({ page }) => {
    await page.goto('/checkboxes');
    const boxes = page.getByRole('checkbox');
    await expect(boxes).toHaveCount(2);

    await expect(boxes.nth(0)).not.toBeChecked();
    await boxes.nth(0).check();
    await expect(boxes.nth(0)).toBeChecked();

    await expect(boxes.nth(1)).toBeChecked();
    await boxes.nth(1).uncheck();
    await expect(boxes.nth(1)).not.toBeChecked();
  });
});

test.describe('dropdown', () => {
  test('select Option 1 by label and Option 2 by value', async ({ page }) => {
    await page.goto('/dropdown');
    const dropdown = page.locator('#dropdown');

    await dropdown.selectOption({ label: 'Option 1' });
    await expect(dropdown).toHaveValue('1');

    await dropdown.selectOption('2');
    await expect(dropdown).toHaveValue('2');
    await expect(page.locator('#dropdown option:checked')).toHaveText('Option 2');
  });
});
