import { Page, Locator, expect } from '@playwright/test';

export class DynamicLoadingPage {
  readonly startButton: Locator;
  readonly loading: Locator;
  readonly finishHeading: Locator;
  private readonly exampleUrl: string;

  constructor(private readonly page: Page, example: 1 | 2) {
    this.startButton = page.getByRole('button', { name: 'Start' });
    this.loading = page.locator('#loading');
    this.finishHeading = page.locator('#finish h4');
    this.exampleUrl = `/dynamic_loading/${example}`;
  }

  async goto() {
    await this.page.goto(this.exampleUrl);
  }

  async start() {
    await this.startButton.click();
  }

  async expectFinished(text = 'Hello World!') {
    await expect(this.finishHeading).toHaveText(text, { timeout: 10_000 });
  }
}
