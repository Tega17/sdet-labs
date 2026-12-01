# Hour 3: Waits, Dynamic Content, Frames and Windows

**Goal:** handle the timing and context problems that cause most flaky tests, without any `sleep()`.

## Concept (10 min)

- **Flakiness** usually comes from timing, shared state or environment, not from the feature under test.
- Playwright auto-waits before actions. You still must wait for **outcomes** (text, URL, count, visibility) when the app updates asynchronously.
- **Interview point:** `waitForTimeout(3000)` hides the real condition. Replace it with a condition the test can name.
- **Context switches:** iframes need `frameLocator`. New windows arrive as a `Page` event. Alerts arrive as a `dialog` event that must be handled.

## Lab 3.1: Dynamic loading (20 min)

`/dynamic_loading/1` hides an element, then shows it after a delay. `/dynamic_loading/2` renders it after a delay.

> **Note: the default timeout is not enough on example 1.** The "Hello World!" text appears after about 5 seconds, which is the default assertion timeout. A test using the default fails every time (we confirmed 3 of 3 runs failed at 5000ms). Give the heading assertion an explicit timeout (`{ timeout: 10_000 }`), and keep waiting for the outcome rather than using a fixed sleep. Some AI tools suggest the default timeout is enough; test it before accepting that advice.

```ts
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
```

**Discuss:** why is the first `expect` on `#loading` a good practice? It proves the wait started before the test checks the end state.

## Lab 3.2: Dynamic controls (20 min)

`/dynamic_controls` enables and removes elements with a delay.

```ts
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
```

## Lab 3.3: Frames (20 min)

- `/iframe` contains a rich text editor inside an iframe.
- `/nested_frames` nests frames (top, then left/middle/right, bottom).

```ts
test('type into the TinyMCE editor inside an iframe', async ({ page }) => {
  await page.goto('/iframe');
  const editor = page.frameLocator('#mce_0_ifr').locator('#tinymce');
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
```

If the iframe ID differs in your run, use the MCP `browser_snapshot` to find it, then update the locator. Recording that step is part of the lab.

## Lab 3.4: Windows and alerts (20 min)

```ts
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
```

**Pitfall:** register the dialog handler *before* the click. Otherwise the dialog blocks the page.

## Lab 3.5: Find the flake (15 min)

Run your Hour 3 tests 10 times:

```bash
npx playwright test tests/hour3 --repeat-each=10
```

If any test fails, do not add a sleep. Ask the AI:

> "This test failed intermittently: [paste error]. Identify the likely race condition and propose a fix that waits for a specific condition."

Verify the fix by running with `--repeat-each=10` again.

## AI exercise (5 min)

Ask Playwright MCP to open `/dynamic_loading/2` and report the element's state before and after clicking Start. Use the answer to decide which assertion is the right one.

## Checkpoint

1. What is wrong with `await page.waitForTimeout(5000)` before an assertion?
2. Why must `page.once('dialog', ...)` come before the click?
3. What does `frameLocator` give you that `page.locator` does not?

<details>
<summary>Answers</summary>

1. It waits a fixed time whether or not the app is ready: slow on fast runs, flaky on slow runs. Wait for the condition instead.
2. The dialog opens synchronously when the click happens. If no handler is registered, the page is blocked and the test cannot continue.
3. It scopes locators inside an iframe. A plain `page.locator` cannot see elements in a different document.

</details>

## Hour 3 done when

- [ ] `npx playwright test tests/hour3 --repeat-each=10` passes with zero flakes
- [ ] You can explain how to handle an iframe, a new window and a dialog
