# Hour 4: Auth, Files and Reliable Assertions

**Goal:** build tests around login, uploads and downloads, and structure them with Page Objects and fixtures so they scale.

## Concept (10 min)

- **Page Object Model (POM):** one class per page holds locators and actions. Tests read like user intent. Interviewers ask about this constantly.
- **Fixtures:** Playwright's dependency injection. Use them for page objects and test data.
- **Reliable assertions:** assert the business outcome (message, URL, data), not internal implementation.
- **Auth state reuse:** log in once, save storage state, reuse it. Faster and cleaner than logging in every test.

## Lab 4.1: Page Objects (20 min)

Create `pages/LoginPage.ts`:

```ts
import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly flash: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByLabel('Username');
    this.password = page.getByLabel('Password');
    this.loginButton = page.getByRole('button', { name: /login/i });
    this.flash = page.locator('#flash');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(user: string, pass: string) {
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.loginButton.click();
  }

  async expectFlash(text: string) {
    await expect(this.flash).toContainText(text);
  }
}
```

Create `fixtures/users.ts`:

```ts
export const users = {
  valid: { username: 'tomsmith', password: 'SuperSecretPassword!' },
  invalidUser: { username: 'notAUser', password: 'SuperSecretPassword!' },
  invalidPass: { username: 'tomsmith', password: 'wrongPassword' },
};
```

These are the public demo credentials the site publishes. Never put real credentials in a lab file.

## Lab 4.2: Login tests (20 min)

Create `tests/hour4/login.spec.ts`:

```ts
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
```

## Lab 4.3: Reuse auth with storage state (15 min)

Create `tests/hour4/auth.setup.ts`:

```ts
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { users } from '../../fixtures/users';

setup('authenticate', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(users.valid.username, users.valid.password);
  await expect(page).toHaveURL(/\/secure$/);
  await page.context().storageState({ path: '.auth/user.json' });
});
```

Add to `playwright.config.ts` projects:

```ts
{ name: 'setup', testMatch: /.*\.setup\.ts/ },
{
  name: 'secure',
  testMatch: /tests\/hour4\/secure.*\.spec\.ts/,
  dependencies: ['setup'],
  use: { ...devices['Desktop Chrome'], storageState: '.auth/user.json' },
},
```

Create `tests/hour4/secure.spec.ts`, which opens `/secure` directly with no login step, and asserts the Logout button is visible.

Add `.auth/` to `.gitignore` because it holds session cookies.

## Lab 4.4: File upload and download (20 min)

```ts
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

test('download a file and verify its content', async ({ page }) => {
  await page.goto('/download');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.example a[href^="download/"]').first().click(),
  ]);
  expect(download.suggestedFilename().length).toBeGreaterThan(0);
  const filePath = await download.path();
  expect(filePath).not.toBeNull();
});
```

Create `fixtures/sample.txt` with any short text first.

**Note:** the download links on this site are a bit random, so the test asserts a file was received rather than a fixed filename. Explain in your notes why that is a deliberate choice.

## Lab 4.5: Status codes and API-aware check (15 min)

`/status_codes/404` returns HTTP 404 and shows a page about it. Use the API request fixture to check the status without a browser:

```ts
import { test, expect } from '@playwright/test';

test('status code page returns 404 over HTTP', async ({ request }) => {
  const res = await request.get('https://the-internet.herokuapp.com/status_codes/404');
  expect(res.status()).toBe(404);
});

test('status code page shows the code in the UI', async ({ page }) => {
  const response = await page.goto('/status_codes/404');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'here' })).toBeVisible();
});
```

Discussion: why combine UI and API checks? (Answer: API checks are faster and more precise; UI checks prove the user sees the right thing.)

## AI exercise: refactor to a Page Object (10 min)

Give the AI one of your un-structured tests and this prompt:

> "Refactor this test into a Page Object following the pattern in pages/LoginPage.ts. Keep assertions on user-visible outcomes. Do not add waits."

Compare the output with your own version. Keep whichever is clearer, and say why.

## Checkpoint

1. Why do we save storage state instead of logging in every test?
2. What belongs in a Page Object, and what belongs in the test?
3. Why is `expect(download.suggestedFilename())` safer than checking one exact name here?

<details>
<summary>Answers</summary>

1. Faster, less load on the app, and tests stay independent of the login flow. Login is still tested once, explicitly.
2. Locators and actions belong in the page object. Assertions about the scenario and the test data belong in the test.
3. The site's download filenames can change, so an exact-name check would make the test brittle without testing anything the user cares about.

</details>

## Hour 4 done when

- [ ] Login, secure-area and upload/download tests pass
- [ ] `LoginPage` is used by every login test
- [ ] Authenticated tests run without logging in each time
