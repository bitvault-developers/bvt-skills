// Test wallet for flows: announces itself by EIP-6963 and window.ethereum and forwards calls to a LOCAL test chain.
// No extension, no popup, works headless. It refuses any chain that is not on this machine.
const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/;

async function rpc(url, method, params) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params: params ?? [] }) });
  const j = await r.json(); return j.error ? { error: { code: j.error.code ?? -32000, message: j.error.message || 'RPC error' } } : { result: j.result };
}

export async function installWallet(context, opts = {}) {
  const url = String(opts.rpc || process.env.CHAIN_RPC || 'http://127.0.0.1:8545');
  if (!LOCAL.test(url)) throw new Error(`The test wallet only talks to a local test chain (Anvil, Hardhat, Ganache). Got ${url}. Never use a real network or real funds.`);
  let account = opts.account || process.env.TEST_ACCOUNT;
  if (!account) { const a = await rpc(url, 'eth_accounts').catch((e) => ({ error: { message: e.message } })); if (a.error || !a.result || !a.result.length) throw new Error(`No test chain answers at ${url} (${a.error ? a.error.message : 'no unlocked account'}). Start one first, for example: anvil`); account = a.result[0]; }
  const calls = []; const rejects = new Set();
  await context.exposeFunction('__bvtWalletRpc', async (method, params) => {
    calls.push({ method, params });
    if (rejects.delete(method)) return { error: { code: 4001, message: 'User rejected the request.' } };
    if (method === 'eth_requestAccounts' || method === 'eth_accounts') return { result: [account] };
    if (method === 'wallet_requestPermissions') return { result: [{ parentCapability: 'eth_accounts' }] };
    if (method === 'wallet_switchEthereumChain' || method === 'wallet_addEthereumChain') return { result: null };
    if (method === 'eth_sendTransaction' && Array.isArray(params) && params[0] && !params[0].from) params[0].from = account;
    try {
      const r = await rpc(url, method, params);
      // some test chains (Ganache) have no personal_sign: eth_sign(address, data) signs the same prefixed message
      if (method === 'personal_sign' && r.error && /not exist|not found|not available|not supported|-32601/i.test(`${r.error.code} ${r.error.message}`)) return await rpc(url, 'eth_sign', [params[1], params[0]]);
      return r;
    } catch (e) { return { error: { code: -32603, message: `Test chain did not answer: ${e.message}` } }; }
  });
  await context.addInitScript(() => {
    const listeners = {};
    const provider = {
      isBvtTestWallet: true,
      request: async ({ method, params }) => { const r = await window.__bvtWalletRpc(method, params); if (r.error) throw Object.assign(new Error(r.error.message), { code: r.error.code }); return r.result; },
      on: (ev, fn) => { (listeners[ev] ||= []).push(fn); return provider; },
      removeListener: (ev, fn) => { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); return provider; },
    };
    const info = Object.freeze({ uuid: '6f6c9c2e-0b0a-4b6e-9d3a-b5c1e2f3a4d5', name: 'BVT Test Wallet', rdns: 'test.bvt.wallet',
      icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%226%22 fill=%22%23222%22/%3E%3C/svg%3E' });
    const announce = () => window.dispatchEvent(new CustomEvent('eip6963:announceProvider', { detail: Object.freeze({ info, provider }) }));
    window.addEventListener('eip6963:requestProvider', announce); announce();
    if (!window.ethereum) window.ethereum = provider;
  });
  return { account, rpc: url, calls, rejectNext: (m) => rejects.add(m) };
}
