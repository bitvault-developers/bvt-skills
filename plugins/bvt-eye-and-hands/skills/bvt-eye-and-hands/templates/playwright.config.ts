// BVT EYE & HANDS test project config. Headless, traces on failure, machine-readable reports.
// Written for Playwright 1.65 (checked with 1.65.2). On an older Playwright, remove the lines marked [1.6x+].
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://localhost:3000';
const AUTH = 'playwright/.auth/user.json';
const CI = !!process.env.CI;

const ELECTRON = /.*\.electron\.spec\.ts/;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 1,
  retryStrategy: 'isolated', // [1.62+] a retry runs in a fresh worker, so one bad test does not spoil the next
  workers: CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 7_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled' },
  },
  reporter: [
    CI ? ['failures'] : ['list'], // [1.65+] 'failures' prints only what failed
    ['html', { open: 'never' }],
    ['json', { outputFile: 'playwright-report/results.json' }], // read by scripts/triage.mjs
    ['junit', { outputFile: 'playwright-report/junit.xml', onlyFailures: true }], // [1.65+] onlyFailures
  ],
  use: {
    baseURL,
    headless: true,
    // [1.63+] the trace also keeps the page structure (aria) and a screen picture at each step
    trace: { mode: 'retain-on-failure', snapshots: { dom: true, aria: true, screen: true } },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    locale: process.env.TEST_LOCALE || 'en-US',
    timezoneId: process.env.TEST_TZ || 'Asia/Kolkata',
  },
  projects: [
    // Logs in once. No trace or video here, so the password is never recorded.
    { name: 'setup', testMatch: /.*\.setup\.ts/, use: { trace: 'off', video: 'off', screenshot: 'off' } },
    { name: 'chromium', testIgnore: ELECTRON, use: { ...devices['Desktop Chrome'], storageState: AUTH }, dependencies: ['setup'] },
    { name: 'mobile', testIgnore: ELECTRON, use: { ...devices['Pixel 7'], storageState: AUTH }, dependencies: ['setup'] },
    // [1.64+] default: false = only runs when asked: npx playwright test --project=firefox --project=webkit
    { name: 'firefox', default: false, testIgnore: ELECTRON, use: { ...devices['Desktop Firefox'], storageState: AUTH }, dependencies: ['setup'] },
    { name: 'webkit', default: false, testIgnore: ELECTRON, use: { ...devices['Desktop Safari'], storageState: AUTH }, dependencies: ['setup'] },
    // Electron desktop app tests (*.electron.spec.ts, fixture tests/support/electron.ts): run once, no browser, no login setup
    { name: 'electron', testMatch: ELECTRON },
  ],
  // START_CMD="npm run dev" starts your app for the run and stops it after.
  webServer: process.env.START_CMD
    ? { command: process.env.START_CMD, url: baseURL, reuseExistingServer: true, timeout: 120_000 }
    : undefined,
});
