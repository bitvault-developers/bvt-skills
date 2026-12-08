// Logs in ONE time and saves the session. Every other test starts already logged in.
// Needs a TEST account only: TEST_EMAIL, TEST_PASSWORD, and TEST_TOTP_SECRET if the account has 2FA.
import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { totp } from './support/totp';

const AUTH = 'playwright/.auth/user.json';

setup('log in once', async ({ page }) => {
  fs.mkdirSync(path.dirname(AUTH), { recursive: true });
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;

  if (!email || !password) {
    // No test account given: save an empty session so the other tests run logged out.
    await page.context().storageState({ path: AUTH });
    setup.info().annotations.push({ type: 'note', description: 'TEST_EMAIL / TEST_PASSWORD not set. Tests run logged out.' });
    return;
  }

  await page.goto(process.env.LOGIN_PATH || '/login');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  if (process.env.TEST_TOTP_SECRET) {
    await page.getByLabel(/code|2fa|otp|authenticator/i).fill(await totp(process.env.TEST_TOTP_SECRET));
  }
  await page.getByRole('button', { name: /sign in|log in/i }).click();

  // Prove the login worked: we left the login page.
  await expect(page).not.toHaveURL(/login/);
  await page.context().storageState({ path: AUTH }); // holds session tokens: git-ignored, never commit
});
