import { Page, Locator } from '@playwright/test';

export class CheckboxesPage {
  readonly boxes: Locator;

  constructor(private readonly page: Page) {
    this.boxes = page.getByRole('checkbox');
  }

  async goto() {
    await this.page.goto('/checkboxes');
  }

  box(index: number): Locator {
    return this.boxes.nth(index);
  }
}
