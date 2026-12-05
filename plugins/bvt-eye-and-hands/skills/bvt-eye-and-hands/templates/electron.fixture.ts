// BVT EYE & HANDS: Playwright test fixture for an Electron desktop app.
// Save as tests/support/electron.ts. Tests then get `page` (the app's first window) and `electronApp` (the main process).
// Set ELECTRON_APP to the app folder or main .js file (default: the project folder), or to a packaged app executable.
// Linux server with no screen: xvfb-run -a npx playwright test
import { test as base, expect, _electron as electron, type ElectronApplication, type Page } from '@playwright/test';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

function launchOptions() {
  const target = path.resolve(process.env.ELECTRON_APP || '.');
  const script = fs.statSync(target).isDirectory() || /\.(c|m)?js$/.test(target);
  const args: string[] = [];
  if (process.platform === 'linux' && process.getuid?.() === 0) args.push('--no-sandbox'); // Chromium refuses root otherwise
  if (!script) return { executablePath: target, args };
  const dir = fs.statSync(target).isDirectory() ? target : path.dirname(target);
  const executablePath = process.env.ELECTRON_BIN || (createRequire(path.join(dir, 'noop.js'))('electron') as string);
  return { executablePath, args: [...args, target] };
}

export const test = base.extend<{ electronApp: ElectronApplication; page: Page }>({
  electronApp: async ({}, use) => {
    const app = await electron.launch(launchOptions());
    await use(app);
    await app.close();
  },
  page: async ({ electronApp }, use) => {
    const page = await electronApp.firstWindow();
    await page.waitForLoadState('load');
    await use(page);
  },
});
export { expect };
