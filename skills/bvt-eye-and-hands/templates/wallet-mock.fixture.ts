// Test wallet for dApp pages. No extension, no popup, works headless.
// It announces itself by EIP-6963 and as window.ethereum, and sends every call to a LOCAL test chain
// (Anvil or Hardhat node), whose default accounts are unlocked. Never point CHAIN_RPC at a real network.
import { test as base, expect } from '@playwright/test';

const RPC = process.env.CHAIN_RPC || 'http://127.0.0.1:8545';
// TEST_ACCOUNT picks the account. Without it, the first unlocked account of the local chain is used.

type Call = { method: string; params?: unknown };
type Wallet = { account: string; calls: Call[]; rejectNext: (method: string) => void };

export const test = base.extend<{ wallet: Wallet }>({
  wallet: async ({ page }, use) => {
    if (!/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?/.test(RPC)) {
      throw new Error(`CHAIN_RPC must be a local test chain. Got ${RPC}`);
    }
    let ACCOUNT = process.env.TEST_ACCOUNT || '';
    if (!ACCOUNT) {
      const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_accounts', params: [] }) });
      ACCOUNT = (await r.json()).result?.[0];
      if (!ACCOUNT) throw new Error(`No unlocked account on the test chain at ${RPC}. Start Anvil, Hardhat or Ganache first.`);
    }
    const calls: Call[] = [];
    const rejects = new Set<string>();

    await page.exposeFunction('__bvtWalletRpc', async (method: string, params?: unknown) => {
      calls.push({ method, params });
      if (rejects.delete(method)) return { error: { code: 4001, message: 'User rejected the request.' } };
      if (method === 'eth_requestAccounts' || method === 'eth_accounts') return { result: [ACCOUNT] };
      if (method === 'wallet_requestPermissions') return { result: [{ parentCapability: 'eth_accounts' }] };
      if (method === 'wallet_switchEthereumChain' || method === 'wallet_addEthereumChain') return { result: null };
      if (method === 'eth_sendTransaction' && Array.isArray(params) && params[0] && !(params[0] as any).from) (params[0] as any).from = ACCOUNT;
      const r = await fetch(RPC, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params: params ?? [] }),
      });
      const j = await r.json();
      // some test chains (Ganache) have no personal_sign: eth_sign(address, data) signs the same prefixed message
      if (method === 'personal_sign' && j.error && /not exist|not found|not available|not supported/i.test(String(j.error.message))) {
        const p = params as string[];
        const r2 = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: 'eth_sign', params: [p[1], p[0]] }) });
        const j2 = await r2.json();
        return j2.error ? { error: j2.error } : { result: j2.result };
      }
      return j.error ? { error: j.error } : { result: j.result };
    });

    await page.addInitScript(() => {
      const listeners: Record<string, Array<(...a: unknown[]) => void>> = {};
      const provider = {
        isBvtTestWallet: true,
        request: async ({ method, params }: { method: string; params?: unknown }) => {
          const r = await (window as any).__bvtWalletRpc(method, params);
          if (r.error) throw Object.assign(new Error(r.error.message), { code: r.error.code });
          return r.result;
        },
        on: (ev: string, fn: (...a: unknown[]) => void) => { (listeners[ev] ||= []).push(fn); return provider; },
        removeListener: (ev: string, fn: (...a: unknown[]) => void) => { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); return provider; },
      };
      const info = Object.freeze({
        uuid: '6f6c9c2e-0b0a-4b6e-9d3a-b5c1e2f3a4d5',
        name: 'BVT Test Wallet',
        icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%226%22 fill=%22%23222%22/%3E%3C/svg%3E',
        rdns: 'test.bvt.wallet',
      });
      const announce = () => window.dispatchEvent(new CustomEvent('eip6963:announceProvider', { detail: Object.freeze({ info, provider }) }));
      window.addEventListener('eip6963:requestProvider', announce);
      announce();
      if (!(window as any).ethereum) (window as any).ethereum = provider;
    });

    await use({ account: ACCOUNT, calls, rejectNext: (m) => rejects.add(m) });
  },
});

export { expect };

// Example:
// test('connect wallet shows the address', async ({ page, wallet }) => {
//   await page.goto('/');
//   await page.getByRole('button', { name: /connect wallet/i }).click();
//   await expect(page.getByText(wallet.account.slice(0, 6), { exact: false })).toBeVisible();
// });
// test('user rejects the signature', async ({ page, wallet }) => {
//   wallet.rejectNext('personal_sign');
//   ...
// });
