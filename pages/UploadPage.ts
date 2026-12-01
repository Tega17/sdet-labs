import { Page, Locator, expect } from '@playwright/test';

export class UploadPage {
  readonly fileInput: Locator;
  readonly uploadButton: Locator;
  readonly uploadedFiles: Locator;

  constructor(private readonly page: Page) {
    this.fileInput = page.locator('#file-upload');
    this.uploadButton = page.getByRole('button', { name: 'Upload' });
    this.uploadedFiles = page.locator('#uploaded-files');
  }

  async goto() {
    await this.page.goto('/upload');
  }

  async uploadFile(filePath: string) {
    await this.fileInput.setInputFiles(filePath);
    await this.uploadButton.click();
  }

  async expectUploaded(fileName: string) {
    await expect(this.page.getByRole('heading', { name: 'File Uploaded!' })).toBeVisible();
    await expect(this.uploadedFiles).toHaveText(fileName);
  }
}
