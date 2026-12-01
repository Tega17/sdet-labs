import { Page, Locator } from '@playwright/test';

export class DropdownPage {
  readonly select: Locator;
  readonly selectedOption: Locator;

  constructor(private readonly page: Page) {
    this.select = page.locator('#dropdown');
    this.selectedOption = page.locator('#dropdown option:checked');
  }

  async goto() {
    await this.page.goto('/dropdown');
  }
}
