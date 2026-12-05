// Access check between two TEST users on YOUR OWN API: user A must not read user B's data.
// TEMPLATE: set the env vars or edit the paths. Defensive test, owned targets only.
import { test, expect, request } from '@playwright/test';

const A_STATE = process.env.USER_A_STATE || 'playwright/.auth/userA.json';
const B_STATE = process.env.USER_B_STATE || 'playwright/.auth/userB.json';
// Comma list of API paths that belong to user B, for example: /api/orders/123,/api/wallets/45
const B_ONLY = (process.env.USER_B_PATHS || '').split(',').map((s) => s.trim()).filter(Boolean);

test.skip(B_ONLY.length === 0, 'Set USER_B_PATHS to run the access check.');

for (const p of B_ONLY) {
  test(`user A cannot read ${p}`, async ({ baseURL }) => {
    const asB = await request.newContext({ baseURL, storageState: B_STATE });
    const own = await asB.get(p);
    expect(own.status(), 'user B can read their own data (the test is set up right)').toBe(200);

    const asA = await request.newContext({ baseURL, storageState: A_STATE });
    const other = await asA.get(p);
    expect([401, 403, 404], `user A got ${other.status()} for user B's data`).toContain(other.status());

    const anon = await request.newContext({ baseURL });
    const none = await anon.get(p);
    expect([401, 403, 404], `a logged-out visitor got ${none.status()}`).toContain(none.status());

    await Promise.all([asA.dispose(), asB.dispose(), anon.dispose()]);
  });
}
