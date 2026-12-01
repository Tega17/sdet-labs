# Hour 2: Locators and Core Interactions

**Goal:** choose stable locators, and automate forms, dropdowns, checkboxes, hovers, context menus and drag and drop.

## Concept (10 min)

**Locator priority (most to least preferred):**

1. `getByRole('button', { name: 'Submit' })`: matches what users and assistive tech see
2. `getByLabel`, `getByPlaceholder`, `getByText`
3. `getByTestId` (when you control the app and add `data-testid`)
4. CSS or XPath: last resort, and document why

Locators are **lazy**. `page.locator()` does not search the DOM until you act on it or assert, so you can build them early.

## Lab 2.1: Checkboxes and dropdowns (15 min)

Create `tests/hour2/forms.spec.ts`:

```ts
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
  test('select Option 2 by visible label and by value', async ({ page }) => {
    await page.goto('/dropdown');
    const dropdown = page.locator('#dropdown');

    await dropdown.selectOption({ label: 'Option 1' });
    await expect(dropdown).toHaveValue('1');

    await dropdown.selectOption('2');
    await expect(dropdown).toHaveValue('2');
    await expect(page.locator('#dropdown option:checked')).toHaveText('Option 2');
  });
});
```

**Why no sleep?** `check()` and `selectOption()` wait for the element to be actionable.

## Lab 2.2: Mouse interactions (20 min)

Create `tests/hour2/mouse.spec.ts`:

```ts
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
  expect(dialogMessages).toEqual(['You selected a context menu']);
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
```

**Note:** the drag-and-drop page uses HTML5 drag events. If `dragTo` does not swap the headers in your run, use `page.dragAndDrop` or the MCP `browser_drag` tool to observe the behaviour, then document what you found.

## Lab 2.3: Explore with the AI (10 min)

Ask Playwright MCP:

1. "Open /dropdown and tell me the accessible name of the select."
2. "Open /hovers and tell me which element becomes visible on hover."
3. "Open /checkboxes. Are the checkboxes initially checked?"

Then ask:

> "Write a test for /add_remove_elements: add three elements, verify three 'Delete' buttons exist, delete one, verify two remain."

Review the generated test. Confirm it uses `getByRole('button', { name: 'Delete' })` and counts with `toHaveCount`.

## Lab 2.4: Broken links and images (10 min)

The `/broken_images` page has images that fail to load. Write a test that:

1. Navigates to `/broken_images`.
2. Collects every `img` element and checks `naturalWidth`.
3. Asserts that at least one image is broken, and reports the count.

```ts
test('report broken images', async ({ page }) => {
  await page.goto('/broken_images');
  const broken = await page.locator('img').evaluateAll((imgs) =>
    imgs.filter((img) => (img as HTMLImageElement).naturalWidth === 0).length,
  );
  expect(broken).toBeGreaterThan(0);
});
```

Discuss: is "at least one" the right assertion for a page that is intentionally broken? Why would a real product test be stricter?

## AI exercise: locator review (5 min)

Paste one of your tests into the AI and ask:

> "Review these locators. Rank each by stability and suggest a more robust alternative where it is weak. Explain why."

Accept suggestions only after you check them in the browser.

## Checkpoint

1. Why is `getByRole` more stable than `#dropdown option:checked`?
2. What happens if you call `page.locator('.figure')` and it matches four elements, then call `.hover()`? (Hint: strict mode.)
3. Why does `expect(boxes).toHaveCount(2)` come before clicking?

<details>
<summary>Answers</summary>

1. Role-based locators survive markup and class changes. The CSS path depends on the DOM structure and on a pseudo-class, so a markup refactor breaks it.
2. Strict mode throws, because an action needs exactly one element. Use `.nth(0)` or a more specific locator.
3. It confirms the page is in the expected state before you act, which makes failures easier to diagnose.

</details>

## Hour 2 done when

- [ ] `npx playwright test tests/hour2` passes (or you have documented any drag-and-drop difference)
- [ ] You can name three locator types and when to use each
- [ ] You have reviewed one AI-generated locator set
