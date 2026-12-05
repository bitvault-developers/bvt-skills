// REAL MetaMask in tests, with dappwright (@tenkeylabs/dappwright, Apache-2.0). NOT proven in the cloud workspace:
// the MetaMask download goes through GitHub's API, which was rate-limited there. Run it on your own PC first.
// Install (ask first): npm i -D @tenkeylabs/dappwright
// The seed below is the PUBLIC Hardhat / Anvil test phrase. Never put a real seed phrase here.
// Start a local chain first (anvil), then: npx playwright test metamask --project=chromium --workers=1
import { test as base, expect } from '@playwright/test';
import type { BrowserContext } from 'playwright-core';
import { bootstrap, getWallet, MetaMaskWallet, type Dappwright } from '@tenkeylabs/dappwright';

const TEST_SEED = 'test test test test test test test test test test test junk';

export const test = base.extend<{ wallet: Dappwright }, { walletContext: BrowserContext }>({
  walletContext: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      const [wallet, , context] = await bootstrap('', { wallet: 'metamask', version: MetaMaskWallet.recommendedVersion, seed: TEST_SEED, headless: true });
      await wallet.addNetwork({ networkName: 'Anvil', rpc: process.env.CHAIN_RPC || 'http://127.0.0.1:8545', chainId: 31337, symbol: 'ETH' });
      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],
  context: async ({ walletContext }, use) => { await use(walletContext); },
  wallet: async ({ walletContext }, use) => { await use(await getWallet('metamask', walletContext)); },
});

export { expect };

// Example (the popups are handled by wallet.approve / wallet.sign / wallet.reject / wallet.confirmTransaction):
// test('connect, sign and send with MetaMask', async ({ page, wallet }) => {
//   await page.goto('/');
//   await page.getByRole('button', { name: /connect wallet/i }).click();
//   await page.getByText('MetaMask').click();          // your wallet picker
//   await wallet.approve();
//   await page.getByRole('button', { name: /sign/i }).click();
//   await wallet.sign();
//   await page.getByRole('button', { name: /send/i }).click();
//   await wallet.confirmTransaction();
//   await expect(page.getByText(/confirmed/i)).toBeVisible();
// });
