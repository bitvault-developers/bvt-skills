// Loads your own Manifest V3 extension (for example the wallet extension) in Chromium.
// Extensions need a persistent context. channel: 'chromium' lets them run headless.
// EXTENSION_DIR = folder that holds the built manifest.json (default: dist).
import { test as base, chromium, expect, type BrowserContext } from '@playwright/test';
import path from 'node:path';

export const test = base.extend<{ context: BrowserContext; extensionId: string }>({
  // eslint-disable-next-line no-empty-pattern
  context: async ({}, use) => {
    const ext = path.resolve(process.env.EXTENSION_DIR || 'dist');
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    let [worker] = context.serviceWorkers();
    if (!worker) worker = await context.waitForEvent('serviceworker');
    await use(worker.url().split('/')[2]);
  },
});

export { expect };

// Example:
// test('popup opens', async ({ page, extensionId }) => {
//   await page.goto(`chrome-extension://${extensionId}/popup.html`);
//   await expect(page.locator('body')).toBeVisible();
// });
