// Import { test, expect } from this file instead of '@playwright/test'.
// Every test then watches the page for crashes, console errors and server errors, for free.
import { test as base, expect } from '@playwright/test';

type Problems = { pageErrors: string[]; consoleErrors: string[]; serverErrors: string[] };

export const test = base.extend<{ problems: Problems }>({
  problems: [
    async ({ page }, use, testInfo) => {
      const p: Problems = { pageErrors: [], consoleErrors: [], serverErrors: [] };
      page.on('pageerror', (e) => p.pageErrors.push(String(e.message)));
      page.on('console', (m) => {
        if (m.type() === 'error') p.consoleErrors.push(m.text());
      });
      page.on('response', (r) => {
        if (r.status() >= 500) p.serverErrors.push(`${r.status()} ${r.url()}`);
      });

      await use(p);

      if (p.pageErrors.length || p.consoleErrors.length || p.serverErrors.length) {
        await testInfo.attach('page-problems', { body: JSON.stringify(p, null, 2), contentType: 'application/json' });
      }
      // A crash or a 5xx fails the test. Console errors are attached but do not fail it.
      expect.soft(p.pageErrors, 'uncaught errors on the page').toEqual([]);
      expect.soft(p.serverErrors, 'server errors (5xx)').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
