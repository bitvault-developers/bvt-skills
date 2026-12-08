// Test wallet for flows: announces itself by EIP-6963 and window.ethereum and forwards calls to a LOCAL test chain.
// No extension, no popup, works headless. It refuses any chain that is not on this machine.
const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/;
// How the wallet answers EIP-5792 batch calls (wallet_sendCalls). Pick with "wallet": { "profile": "..." } or --wallet-profile.
export const PROFILES = {
  basic: { batch: 'none', about: 'no batch support at all (the method is unknown)' },
  'old-wallet': { batch: 'none', about: 'an older wallet: every wallet_* batch method answers 4200 "not supported"' },
  'metamask-13': { batch: 'refuse', about: 'MetaMask 13.x on a chain without EIP-7702 (like Anvil): no atomic capability, wallet_sendCalls answers 5710 without asking the user' },
  'smart-account': { batch: 'supported', about: 'a smart account: atomic batching supported; calls run and wallet_getCallsStatus returns receipts' },
  upgradeable: { batch: 'ready', about: 'an EIP-7702 wallet that can upgrade: atomic "ready"; rejecting the upgrade answers 5750' },
};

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
  const profile = String(opts.profile || process.env.BVT_WALLET_PROFILE || 'basic');
  if (!PROFILES[profile]) throw new Error(`Unknown wallet profile "${profile}". Use: ${Object.keys(PROFILES).join(', ')}`);
  const bundles = new Map(); const chainIdOf = async () => { const c = await rpc(url, 'eth_chainId').catch(() => ({})); return c.result || '0x7a69'; };
  await context.exposeFunction('__bvtWalletRpc', async (method, params) => {
    calls.push({ method, params });
    if (rejects.delete(method)) return { error: { code: method === 'wallet_sendCalls' && profile === 'upgradeable' ? 5750 : 4001, message: method === 'wallet_sendCalls' && profile === 'upgradeable' ? 'The user rejected the account upgrade.' : 'User rejected the request.' } };
    if (/^wallet_(getCapabilities|sendCalls|getCallsStatus|showCallsStatus)$/.test(method)) return batchCall(method, params);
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
  // EIP-5792 (wallet_sendCalls) as different real wallets answer it. Error codes from EIP-5792 v2.0.0.
  async function batchCall(method, params) {
    const p = PROFILES[profile]; const cid = await chainIdOf();
    if (p.batch === 'none') return method === 'wallet_getCapabilities' && profile === 'basic' ? { error: { code: -32601, message: `the method ${method} does not exist/is not available` } } : { error: { code: 4200, message: 'The requested method is not supported by this wallet.' } };
    if (method === 'wallet_getCapabilities') return { result: { [cid]: p.batch === 'refuse' ? {} : { atomic: { status: p.batch === 'ready' ? 'ready' : 'supported' } } } };
    if (method === 'wallet_showCallsStatus') return bundles.has(params && params[0]) ? { result: null } : { error: { code: 5730, message: 'Unknown bundle id.' } };
    if (method === 'wallet_getCallsStatus') {
      const b = bundles.get(params && params[0]); if (!b) return { error: { code: 5730, message: 'Unknown bundle id.' } };
      const receipts = []; for (const h of b.hashes) { const r = await rpc(url, 'eth_getTransactionReceipt', [h]).catch(() => ({})); if (r.result) receipts.push(r.result); }
      const failed = receipts.some((r) => r.status === '0x0');
      return { result: { version: '2.0.0', id: b.id, chainId: cid, status: receipts.length < b.hashes.length ? 100 : failed ? 500 : 200, atomic: true, receipts } };
    }
    // wallet_sendCalls
    if (p.batch === 'refuse') return { error: { code: 5710, message: `EIP-7702 not supported on chain: ${cid}` } }; // MetaMask 13.x on a chain without EIP-7702 (for example Anvil 0x7a69)
    const req = (params && params[0]) || {};
    if (req.chainId && String(req.chainId).toLowerCase() !== String(cid).toLowerCase()) return { error: { code: 5710, message: `Unsupported chain id: ${req.chainId}` } };
    if (!Array.isArray(req.calls) || !req.calls.length) return { error: { code: -32602, message: 'calls must be a non-empty list' } };
    if (req.id && bundles.has(req.id)) return { error: { code: 5720, message: 'Duplicate bundle id.' } };
    const hashes = [];
    for (const c of req.calls) { const r = await rpc(url, 'eth_sendTransaction', [{ from: req.from || account, to: c.to, data: c.data, value: c.value }]); if (r.error) return r; hashes.push(r.result); }
    const id = req.id || `0x${[...crypto.getRandomValues(new Uint8Array(32))].map((x) => x.toString(16).padStart(2, '0')).join('')}`; bundles.set(id, { id, hashes });
    return { result: { id } };
  }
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
  return { account, rpc: url, calls, profile, rejectNext: (m) => rejects.add(m) };
}
