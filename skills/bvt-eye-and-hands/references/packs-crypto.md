# Packs for exchange, wallet and extension work

All of this is for local stacks, staging and test accounts. No real funds. No real seed phrases. No orders on a live market.

## Exchange: two users in one test

Fast way: a flow file with `actors` (flows.md, `S/templates/flow-two-users.json`), run with `hands.mjs flow`, then `--codify`. Hand-written spec template: `S/templates/two-actor.spec.ts`.

1. Make one login file per actor: `hands.mjs flow login.json --save-state playwright/.auth/maker.json` (run it again with the taker's env vars for `taker.json`).
2. Each actor is a separate browser session. In a spec: one `browser`, two `browser.newContext({ storageState })`.
3. Maker places an order. Taker's screen must show it without reload.
4. Check order book rules on both screens: best bid below best ask, totals add up, no ghost rows after cancel.
5. Race check: fire two clicks with `Promise.all` and assert the balance rule (no double fill, no negative balance).
6. Live data: `eye.mjs ws <url> --seconds 30 --min-messages 20 --max-gap 5000` checks the feed is alive and steady. `eye.mjs memory <url> --rounds 12 --interval 5000` checks the page does not keep growing while the feed runs. In a spec, `page.on('websocket', ws => ws.on('framereceived', ...))` records frames. `page.routeWebSocket()` fakes a feed for fixed prices. `page.clock` fixes time for candles and countdowns.

Access check between users: `S/templates/idor.spec.ts`. User A must get 401/403/404 for user B's API paths.

## Wallet and chain

Three layers, cheapest first:

| Layer | What | When |
|---|---|---|
| 1. Mock wallet | `S/templates/wallet-mock.fixture.ts`: announces by EIP-6963 and `window.ethereum`, forwards calls to a local chain | every run; headless; no popup |
| 2. Local chain | Anvil (Foundry) or Hardhat node on `127.0.0.1:8545` with unlocked test accounts | deterministic balances and blocks |
| 3. Real wallet extension | dappwright (MetaMask, Coinbase Wallet) or Synpress (MetaMask, Phantom) | slow release checks only; template `S/templates/metamask.fixture.ts` |

In a flow file: add a `wallet` block and use `walletReject` / `expectWalletCall` steps (flows.md). Proven here against real local chains (Anvil 1.5.1 and Ganache 7.9.2) and a real dApp built with wagmi 2.22 and viem 2.58: wagmi found the wallet through EIP-6963, connected, turned a reject into its normal "rejected" error, signed, and sent 1 ETH that was confirmed on chain.

Real MetaMask (layer 3): `S/templates/metamask.fixture.ts` uses dappwright 2.13.20, which installs MetaMask 13.56.0, imports the public test phrase, adds the Anvil network and handles the popups (`wallet.approve()`, `sign()`, `reject()`, `confirmTransaction()`). It runs MetaMask in Chromium's new headless mode. NOT proven in the cloud workspace: dappwright looks up the MetaMask download through GitHub's API, which was rate-limited there. Try it on the user's PC first (ask before installing), with one worker.

In a spec (the fixture):

```ts
import { test, expect } from './support/wallet';
test('connect shows the address', async ({ page, wallet }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /connect wallet/i }).click();
  await expect(page.getByText(wallet.account.slice(0, 6))).toBeVisible();
});
test('user rejects signing', async ({ page, wallet }) => {
  wallet.rejectNext('personal_sign');   // the next personal_sign fails with code 4001
  // ...click sign, expect the app's "rejected" message
});
```

- `wallet.calls` lists every RPC call the page made. Assert on it (`eth_sendTransaction` params, chain id).
- The fixture refuses any `CHAIN_RPC` that is not local. It uses the first unlocked account of the chain, or `TEST_ACCOUNT`.
- Local chain choices: Anvil (Foundry, the maintained choice), `npx hardhat node`, or `npx ganache` (old, but installs from npm alone). Same default accounts when started with the usual test mnemonic.
- Chains without `personal_sign` (Ganache) are handled: the wallet falls back to `eth_sign`.
- Local chain tricks (Anvil RPC): `evm_snapshot` / `evm_revert` to reset state, `evm_mine` to make blocks, `anvil_setBalance`, `anvil_impersonateAccount`, `anvil_dumpState` / `anvil_loadState`. A custom chain id is set when the node starts.
- After a transaction on a public test network, compare what the UI shows with the explorer (hybrid-tools.md, Blockscout).

## Batch calls (EIP-5792) as real wallets answer them (v1.9)

`"wallet": { "rpc": "http://127.0.0.1:8545", "profile": "metamask-13" }` or `--wallet-profile metamask-13`:

| Profile | wallet_getCapabilities | wallet_sendCalls |
|---|---|---|
| `basic` (default) | method unknown (-32601) | method unknown |
| `old-wallet` | 4200 not supported | 4200 not supported |
| `metamask-13` | no atomic capability on this chain | **5710** "EIP-7702 not supported on chain: 0x7a69", with no prompt (MetaMask 13.x on Anvil) |
| `smart-account` | atomic `supported` | runs the calls, returns an id; `wallet_getCallsStatus` gives status 200 and receipts |
| `upgradeable` | atomic `ready` | like smart-account; `walletReject: "wallet_sendCalls"` gives **5750** (upgrade refused) |

Unknown bundle id: 5730; duplicate id: 5720; wrong chain: 5710. Use it to prove a BitVault dApp falls back to one-by-one transactions when batching is refused.

## Exchange money maths (v1.9)

In the flow file: `"exchange": { "api": { "balances": "/api/balances", "book": "/api/orderbook?pair=BTC_USDT" }, "precision": { "BTC": 8, "USDT": 2 }, "pricePrecision": 2, "qtyPrecision": 6 }`.
`{ "exchangeCheck": true }` checks, with exact decimals (no floating point):
- no negative balance;
- free + locked = total;
- no more decimals than each asset allows;
- the order book is not crossed (best bid < best ask);
- bids go down and asks go up;
- no zero or negative sizes.

Between snapshots, `{ "exchangeSnapshot": "before" }` then:
- `{ "exchangeCheck": { "same": "before" } }`: place + cancel gives back every cent.
- `{ "exchangeCheck": { "delta": { "from": "before", "expect": { "USDT": "-100.10", "BTC": "+0.001" }, "tolerance": { "USDT": "0.01" } } } }`.

`"ui": { "USDT": { "css": "#usdt" } }` checks that the page shows the API's number at the asset's precision. Balances can be a list (`asset/currency/coin`, `free/available`, `locked/hold/inOrder`, `total/balance`) or a map; map other names with `"fields"`. The calls use the page's own login cookies. Test accounts on staging only.

## Live feed under bad networks (v1.9)

`wsChaos` (references/flows.md) delays, drops, repeats, reorders, freezes or cuts the price and order-book WebSocket. The page must show "stale" or "reconnecting", never a wrong price as if it were live. Same `seed` = same chaos, so a failure can be replayed.

## Your own MV3 extension (wallet extension)

Template: `S/templates/extension.fixture.ts`. Set `EXTENSION_DIR` to the built folder with `manifest.json`.

- Extensions load only in Chromium, in a persistent context. `channel: 'chromium'` lets them run headless.
- The fixture gives `extensionId`. Open `chrome-extension://<id>/popup.html` like a normal page.
- Service worker: `context.serviceWorkers()`; evaluate inside it to read state.
- Test both sides: the popup page, and a dApp page talking to the injected provider.
- Never load a wallet extension with a real seed phrase.

## Login, 2FA, OTP, passkeys

Virtual passkeys (v1.9): `{ "passkey": "on" }` in a flow gives Chromium a passkey device; `{ "passkey": "fail" }` makes the next fingerprint check fail; `{ "expectPasskeys": 1 }` counts saved passkeys. Use `localhost` (not 127.0.0.1) as the base URL: passkeys need a domain name.


- Password login once: `tests/auth.setup.ts`. Flows: `${ENV:...}` values.
- TOTP: `hands.mjs totp TEST_TOTP_SECRET` or `${TOTP:TEST_TOTP_SECRET}` in a flow, or `totp()` from `tests/support/totp.ts`. The secret is the base32 key of a TEST account.
- Email OTP or magic link: run Mailpit on the test stack and use `${MAILCODE:ENV}` / `${MAILLINK:ENV}` in a flow (flows.md), or `mailCode()` / `mailLink()` from `templates/mail.ts` in a spec. Proven here against Mailpit 1.34.1 with real SMTP mail. The user's own test inbox through a connected mail tool also works. Never a personal inbox without the user's say.
- Passkeys: Playwright has a virtual authenticator (release notes 1.61). Check the installed version's docs.

## Clean data

- Seed and reset through the API (`request` fixture) or a script before tests. Each test owns its data.
- Firebase apps: run the Firebase Emulator Suite locally, point the app at it, then `data.mjs seed seed.json --project demo-app --clear` before each run (api-data-reports.md, `S/templates/seed-firebase.json`). Test security rules next to the E2E tests.

## API and network

- `api.mjs check openapi.json --base <url>` checks every endpoint against the API file (api-data-reports.md).
- `request.get/post` for backend tests and for setup.
- `page.route('**/api/price', r => r.fulfill({ json: {...} }))` for fixed answers.
- `page.routeFromHAR('prices.har', { update: true })` records once, replays later. HAR files can hold tokens: git-ignore them.
- Offline and slow network: `{ "offline": true }` in a flow, or `--network slow3g` / `--cpu 4` on any command (Chromium). In a spec: `context.setOffline(true)`.
- Fake answers for edge cases (price 0, API down, rate limited): `mock` / `block` / `delay` steps in a flow (flows.md).
