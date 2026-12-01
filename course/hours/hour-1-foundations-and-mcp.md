# Hour 1: Test Foundations and Playwright MCP Setup

**Goal:** understand what automated testing is for, write your first passing Playwright test, and use Playwright MCP to explore a page with AI.

## Concept (10 min)

- **Test pyramid:** many fast unit tests, fewer integration/API tests, fewest end-to-end (E2E) UI tests. UI tests are slow and brittle, so reserve them for critical user journeys.
- **SDET:** a software engineer who builds the test infrastructure, frameworks and quality gates, not only the tests.
- **Anatomy of a test:** arrange (set up), act (do one thing), assert (check the outcome).
- **Playwright basics:** `page` represents a browser tab. `expect` retries assertions automatically until they pass or time out. Web-first assertions such as `toBeVisible()` are the default; avoid manual `sleep`.

## Lab 1.1: Confirm the environment (5 min)

1. In `~/sdet-labs`, run `npx playwright --version`.
2. Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: 'https://the-internet.herokuapp.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  reporter: [['list'], ['html', { open: 'never' }]],
});
```

## Lab 1.2: Your first test (15 min)

Create `tests/hour1/first-test.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test.describe('the-internet: smoke', () => {
  test('home page loads and lists examples', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/The Internet/);
    await expect(page.getByRole('heading', { name: 'Welcome to the-internet' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Checkboxes' })).toBeVisible();
  });

  test('clicking a link navigates to its page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Add/Remove Elements' }).click();
    await expect(page).toHaveURL(/\/add_remove_elements\/$/);
    await expect(page.getByRole('heading', { name: 'Add/Remove Elements' })).toBeVisible();
  });
});
```

Run it:

```bash
npx playwright test tests/hour1 --headed
npx playwright show-report
```

**Checkpoint:** both tests pass. If the title check fails, open the page and read the actual title, then update the regex. Learning to read failures is the skill here.

## Lab 1.3: Explore with Playwright MCP (15 min)

In your Claude session with the `playwright` MCP server connected, ask in plain language:

1. "Navigate to https://the-internet.herokuapp.com/login and take a snapshot."
2. "List every interactive element on the page with its role and accessible name."
3. "Log in with username `tomsmith` and password `SuperSecretPassword!`, then tell me what message appears and what the URL is."
4. "Log out and confirm you are back on the login page."

For each step, write down:

- the element role and name the AI used
- whether the AI clicked by role/name or by a fragile CSS selector
- the success message text (you will assert on it later)

**Checkpoint:** you can explain the difference between a **snapshot** (accessibility tree the AI reads) and a **screenshot** (pixels).

## Lab 1.4: Turn an exploration into a test (10 min)

Ask the AI:

> "Using what you observed on /login, write a Playwright test in TypeScript for a successful login. Use getByLabel/getByRole locators, no CSS selectors, and assert on the flash message and the URL."

Save the output as `tests/hour1/login-ai-draft.spec.ts`, run it, and fix anything that fails.

Expected shape (compare with yours):

```ts
test('successful login shows secure area', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('tomsmith');
  await page.getByLabel('Password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: /login/i }).click();
  await expect(page).toHaveURL(/\/secure$/);
  await expect(page.getByText('You logged into a secure area!')).toBeVisible();
});
```

## AI exercise (10 min)

Give the AI this prompt and review its answer critically:

> "Here is my test. List three ways it could be flaky on a slow network and how to make it resilient, without adding sleeps."

Good answers mention web-first assertions, waiting on URL/visibility, and avoiding `waitForTimeout`. Reject any answer that suggests `page.waitForTimeout(5000)`.

## Checkpoint quiz

1. Why is an E2E test more expensive than a unit test?
2. What does `expect(locator).toBeVisible()` do that `expect(await locator.isVisible()).toBe(true)` does not?
3. Why prefer `getByRole` over `.class-name` selectors?

<details>
<summary>Answers</summary>

1. It starts a real browser, loads many resources and depends on the whole stack, so it is slower and more prone to environmental failures.
2. The web-first assertion retries until the condition holds or times out. The manual `isVisible()` check reads state once and fails immediately if the element has not appeared yet.
3. Role and accessible name reflect what users and assistive tech see, so they survive styling refactors.

</details>

## Hour 1 done when

- [ ] `npx playwright test tests/hour1` passes
- [ ] You have used Playwright MCP to navigate and log in
- [ ] You have an AI-drafted login test that you reviewed and ran
