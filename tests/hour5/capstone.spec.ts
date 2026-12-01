import { test, expect } from '@playwright/test';
import path from 'path';
import { LoginPage } from '../../pages/LoginPage';
import { CheckboxesPage } from '../../pages/CheckboxesPage';
import { DropdownPage } from '../../pages/DropdownPage';
import { DynamicLoadingPage } from '../../pages/DynamicLoadingPage';
import { UploadPage } from '../../pages/UploadPage';
import { users } from '../../fixtures/users';

// Capstone suite: 5 pages, 9 tests, all through Page Objects, no fixed waits.

test.describe('Auth (/login)', () => {
  test('valid credentials reach the secure area', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(users.valid.username, users.valid.password);
    await expect(page).toHaveURL(/\/secure$/);
    await login.expectFlash('You logged into a secure area!');
  });

  test('invalid password shows an error and stays on login', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(users.invalidPass.username, users.invalidPass.password);
    await expect(page).toHaveURL(/\/login$/);
    await login.expectFlash('Your password is invalid!');
  });
});

test.describe('Checkboxes (/checkboxes)', () => {
  test('initial state: first unchecked, second checked', async ({ page }) => {
    const checkboxes = new CheckboxesPage(page);
    await checkboxes.goto();
    await expect(checkboxes.boxes).toHaveCount(2);
    await expect(checkboxes.box(0)).not.toBeChecked();
    await expect(checkboxes.box(1)).toBeChecked();
  });

  test('check then uncheck the first box', async ({ page }) => {
    const checkboxes = new CheckboxesPage(page);
    await checkboxes.goto();
    await checkboxes.box(0).check();
    await expect(checkboxes.box(0)).toBeChecked();
    await checkboxes.box(0).uncheck();
    await expect(checkboxes.box(0)).not.toBeChecked();
  });
});

test.describe('Dropdown (/dropdown)', () => {
  test('selecting Option 2 updates the selected value', async ({ page }) => {
    const dropdown = new DropdownPage(page);
    await dropdown.goto();
    await dropdown.select.selectOption('2');
    await expect(dropdown.select).toHaveValue('2');
    await expect(dropdown.selectedOption).toHaveText('Option 2');
  });
});

test.describe('Dynamic loading (/dynamic_loading)', () => {
  test('example 1: hidden element is revealed after Start', async ({ page }) => {
    const dyn = new DynamicLoadingPage(page, 1);
    await dyn.goto();
    await dyn.start();
    await expect(dyn.loading).toBeVisible();
    await dyn.expectFinished();
  });

  test('example 2: element is rendered after Start', async ({ page }) => {
    const dyn = new DynamicLoadingPage(page, 2);
    await dyn.goto();
    await dyn.start();
    await dyn.expectFinished();
  });
});

test.describe('Upload (/upload)', () => {
  test('uploading sample.txt shows its name', async ({ page }) => {
    const upload = new UploadPage(page);
    await upload.goto();
    await upload.uploadFile(path.join(__dirname, '../../fixtures/sample.txt'));
    await upload.expectUploaded('sample.txt');
  });
});

test.describe('Status codes (/status_codes)', () => {
  test('404 page returns HTTP 404', async ({ request }) => {
    const res = await request.get('/status_codes/404');
    expect(res.status()).toBe(404);
  });
});
