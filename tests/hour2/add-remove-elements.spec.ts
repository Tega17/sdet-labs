import { test, expect } from '@playwright/test';

test('add three elements, then delete one leaves two', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/add_remove_elements/');

  const addButton = page.getByRole('button', { name: 'Add Element' });
  for (let i = 0; i < 3; i++) {
    await addButton.click();
  }

  const deleteButtons = page.getByRole('button', { name: 'Delete' });
  await expect(deleteButtons).toHaveCount(3);

  await deleteButtons.first().click();
  await expect(deleteButtons).toHaveCount(2);
});
