// Two users in one test (maker and taker, or admin and user). TEMPLATE: change the selectors to your app.
// Run only against a local stack or staging with test accounts. Never against real funds.
import { test, expect, type Browser, type Page } from '@playwright/test';

async function actor(browser: Browser, stateFile: string): Promise<Page> {
  const context = await browser.newContext({ storageState: stateFile });
  return context.newPage();
}

test('an order placed by the maker shows up for the taker', async ({ browser }) => {
  // Make these two files with:  hands.mjs flow login.json --save-state playwright/.auth/maker.json
  const maker = await actor(browser, process.env.MAKER_STATE || 'playwright/.auth/maker.json');
  const taker = await actor(browser, process.env.TAKER_STATE || 'playwright/.auth/taker.json');

  // Record live messages the taker receives (order book, trades).
  const frames: string[] = [];
  taker.on('websocket', (ws) => ws.on('framereceived', (f) => frames.push(String(f.payload).slice(0, 500))));

  await Promise.all([maker.goto('/trade/BVT-USDT'), taker.goto('/trade/BVT-USDT')]);

  const price = '1.2345';
  await maker.getByLabel(/price/i).fill(price);
  await maker.getByLabel(/amount/i).fill('10');
  await maker.getByRole('button', { name: /^sell/i }).click();
  await expect(maker.getByText(/order placed/i)).toBeVisible();

  // The same order must appear on the other user's screen without a reload.
  await expect(taker.getByTestId('orderbook-asks').getByText(price)).toBeVisible();

  // Order book rule: best bid is below best ask on both screens.
  for (const p of [maker, taker]) {
    const bid = Number(await p.getByTestId('best-bid').innerText());
    const ask = Number(await p.getByTestId('best-ask').innerText());
    expect(bid, 'best bid must be below best ask').toBeLessThan(ask);
  }

  expect(frames.length, 'taker received live messages').toBeGreaterThan(0);
  await maker.context().close();
  await taker.context().close();
});

test('two orders at the same moment do not both fill the same liquidity', async ({ browser }) => {
  const a = await actor(browser, process.env.MAKER_STATE || 'playwright/.auth/maker.json');
  const b = await actor(browser, process.env.TAKER_STATE || 'playwright/.auth/taker.json');
  await Promise.all([a.goto('/trade/BVT-USDT'), b.goto('/trade/BVT-USDT')]);
  // Fire both clicks together to look for a race.
  await Promise.all([
    a.getByRole('button', { name: /^buy/i }).click(),
    b.getByRole('button', { name: /^buy/i }).click(),
  ]);
  // TODO: assert your own invariant here (balances add up, no negative balance, no double fill).
  await a.context().close();
  await b.context().close();
});
