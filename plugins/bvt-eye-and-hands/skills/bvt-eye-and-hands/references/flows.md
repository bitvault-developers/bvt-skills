# Flow files for `hands.mjs flow`

A flow is a JSON list of steps. It runs headless, stops at the first failure, and writes proof.

```json
{
  "name": "place-test-order",
  "baseUrl": "http://localhost:3000",
  "steps": [
    { "goto": "/trade" },
    { "fill": { "label": "Price" }, "value": "1.25" },
    { "fill": { "label": "Amount" }, "value": "${VAR:amount}" },
    { "click": { "role": "button", "name": "Buy" } },
    { "expectVisible": { "text": "Order placed" } },
    { "screenshot": "after-order" }
  ]
}
```

Run: `node S/scripts/hands.mjs flow order.json --url http://localhost:3000 --var amount=10`

## Targets (how to point at an element)

Use what a person sees, in this order:

| Target | Example |
|---|---|
| role + name | `{ "role": "button", "name": "Sign in" }` |
| label | `{ "label": "Email" }` |
| placeholder | `{ "placeholder": "Search" }` |
| text | `{ "text": "Order placed" }` |
| testId | `{ "testId": "orderbook-asks" }` |
| title / alt | `{ "title": "Close" }`, `{ "alt": "Logo" }` |
| css (last choice) | `{ "css": "#price" }` |

Extras on any target: `"exact": true`, `"nth": 0`, `"within": { ...parent target }`, `"frame": "iframe#widget"`.

## Steps

| Step | Meaning |
|---|---|
| `{ "goto": "/path" }` | open a page (relative to `--url` or `baseUrl`) |
| `{ "click": T }` `{ "dblclick": T }` `{ "hover": T }` | mouse |
| `{ "fill": T, "value": "..." }` | set a field at once |
| `{ "type": T, "value": "..." }` | type key by key (for fields that react to keys) |
| `{ "press": "Enter" }` or `{ "press": "Enter", "on": T }` | keyboard |
| `{ "select": T, "value": "..." }` `{ "check": T }` `{ "uncheck": T }` | form controls |
| `{ "upload": T, "files": ["a.png"] }` | file input |
| `{ "expectVisible": T }` `{ "expectHidden": T }` | check |
| `{ "expectText": T, "text": "..." }` | element contains the text |
| `{ "expectValue": T, "value": "..." }` `{ "expectCount": T, "count": 3 }` | check |
| `{ "expectUrl": "**/dashboard" }` `{ "expectTitle": "Dashboard" }` | check |
| `{ "waitFor": T }` | wait until visible |
| `{ "wait": 500 }` | fixed sleep. Avoid it; use a check instead |
| `{ "reload": true }` `{ "back": true }` | reload the page / go back |
| `{ "acceptCookies": true }` | click a cookie banner if there is one |
| `{ "screenshot": "name" }` `{ "snapshot": "name" }` | save a picture / the page structure |
| `{ "mock": "**/api/price*", "json": { "price": 0 }, "status": 200 }` | answer matching requests with fake data (also `"body"` + `"contentType"`). The newest mock for a pattern wins |
| `{ "block": "**/api/price*" }` | make matching requests fail like a network error |
| `{ "delay": "**/api/**", "ms": 3000 }` | slow matching requests down |
| `{ "unmock": "**/api/price*" }` | remove every mock, block and delay for that pattern |
| `{ "clock": "2026-12-31T23:59:50Z" }` | freeze the page clock at that time (put it BEFORE the `goto`) |
| `{ "tick": 15000 }` | move the page clock forward and run its timers (countdowns, session expiry, candles) |
| `{ "offline": true }` / `{ "offline": false }` | drop / restore the network |

Add `"note": "..."` to any step; it becomes a comment in the codified spec. A step with only a note is a reminder and does nothing.

## Plain-English steps (v1.9)

`{ "do": "click the Sign in button" }`, `{ "do": "type the email", "value": "${ENV:ST_EMAIL}" }`, `{ "do": "see the Dashboard heading" }`. The skill finds the element (saved answer, then word match, then AI), saves what worked, and replays it with no AI next time. If a step stops with exit code 4 (NEEDS A DECISION), answer with `hands.mjs solve`. Full guide: references/plain-english.md.

## Live feed chaos, passkeys, exchange maths (v1.9)

| Step | What it does |
|---|---|
| `{ "wsChaos": "**/ws*", "delay": 400, "jitter": 200, "drop": 0.2, "duplicate": 0.1, "reorder": 3, "seed": 7 }` | every matching WebSocket goes through BVT: messages late, lost, repeated or out of order (put it BEFORE the goto) |
| `{ "wsChaos": "**/ws*", "freeze": 4000, "freezeAfter": 2000 }` | no messages for 4 s after 2 s: does the page say the price is stale? |
| `{ "wsChaos": "**/ws*", "closeAfter": 6000 }` | cut the connection after 6 s: does the page show "reconnecting" and come back? |
| `{ "passkey": "on" }` / `"fail"` / `"pass"` / `"off"`, `{ "expectPasskeys": 1 }` | a virtual passkey device (Chromium): register and sign in with passkeys, make the next fingerprint check fail |
| `{ "exchangeSnapshot": "before" }`, `{ "exchangeCheck": true }`, `{ "exchangeCheck": { "same": "before" } }` | exchange money maths with exact decimals (references/packs-crypto.md) |

## Edge cases in one flow (fake data, broken API, fake time)

```json
{ "name": "price-edge-cases", "steps": [
  { "mock": "**/api/price*", "json": { "price": 0 } },
  { "clock": "2026-12-31T23:59:50Z" },
  { "goto": "/trade/BVT-USDT" },
  { "expectText": { "testId": "last-price" }, "text": "0" },
  { "tick": 12000 },
  { "expectVisible": { "text": "Market closed" } },
  { "mock": "**/api/price*", "status": 500, "json": { "error": "down" } },
  { "reload": true },
  { "expectVisible": { "text": "Price unavailable" } }
] }
```

Ready template: `templates/flow-edge-cases.json`. Good values to try on an exchange: price `0`, `null`, a negative number, `1e18`, a very long decimal, an empty list, a 500, a 429 (too many requests), a slow answer. Mocks act only inside the test browser; the server never sees them. `--codify` writes the matching `page.route(...)` and `page.clock` lines.

## The same flow for many rows of data

```bash
node S/scripts/hands.mjs flow buy.json --url http://localhost:3000 --data pairs.csv
```

`pairs.csv` (example: `templates/rows-example.csv`; or a JSON array of objects): the header names fill `${VAR:name}` in the flow, one run per row. A `label` (or `name` / `id`) column names the row in the result table. Every row runs in a fresh browser; failed rows keep their own evidence folder. With `--codify` (when all rows pass) the spec gets one test per row.

## Explore by numbers (`hands.mjs act`)

The fastest way to turn "look at the page" into a flow file:

```bash
node S/scripts/hands.mjs act start http://localhost:3000/login     # prints a table and a numbered picture
node S/scripts/hands.mjs act fill 1 '${ENV:TEST_EMAIL}'
node S/scripts/hands.mjs act fill 2 '${ENV:TEST_PASSWORD}'
node S/scripts/hands.mjs act click 4
node S/scripts/hands.mjs act expect-url '**/dashboard'
node S/scripts/hands.mjs act save login.json --codify tests/login.spec.ts
```

- After each command, Read the new numbered picture (or the table) and pick the next number.
- A number stands for a stable target (role + name, label, placeholder, test id), and that target is what gets recorded. The saved file is a normal flow.
- Each command replays the recorded steps in a fresh browser and then does the new step, so nothing depends on a browser staying open. Long sessions get slower; save and start a new one from a later page if needed.
- A step that does not work is not recorded; the picture shows the page as it is.
- Verbs: `click` `dblclick` `hover` `fill <n> "text"` `type` `select <n> value` `check` `uncheck` `expect <n>` `expect-text <n> "text"` `expect-url <pattern>` `press Enter` `back` `goto /path` `screenshot name` `undo` `show` `save <file>`. `--session s.json` keeps several sessions apart; `act start <url> --wallet` adds the test wallet.
- Before saving, add at least one `expect` so the flow proves something.

Numbers inside a flow file: `"marks": "marks-file.json"` at the top (made by `eye.mjs marks`), then `{ "click": { "mark": 4 } }`. The numbers are swapped for their stable targets when the flow loads.

## Several users in one flow (maker and taker, admin and user)

```json
{
  "name": "maker-and-taker",
  "actors": { "maker": { "state": "playwright/.auth/maker.json" }, "taker": { "state": "playwright/.auth/taker.json", "device": "Pixel 7" } },
  "steps": [
    { "as": "maker", "goto": "/trade" },
    { "as": "taker", "goto": "/trade" },
    { "as": "maker", "click": { "role": "button", "name": "Sell" } },
    { "as": "taker", "expectText": { "testId": "orderbook-asks" }, "text": "1.25" },
    { "together": [ { "as": "maker", "click": { "role": "button", "name": "Cancel" } }, { "as": "taker", "click": { "role": "button", "name": "Buy" } } ] }
  ]
}
```

- Each actor is a separate browser session: own cookies, own login (`state`), optional `device`, `locale`, `viewport`.
- `"as": "name"` picks who does the step. A step without `as` belongs to the first actor.
- `"together": [ ... ]` runs steps of different actors at the same moment. Use it to look for races, then check the rule that must hold (balances, no double fill).
- Make the login files first, one run per account: `hands.mjs flow login.json --save-state playwright/.auth/maker.json`.
- `--codify` writes a spec with one browser context per actor and `Promise.all` for `together`.
- On failure the evidence names the actor and shows that actor's page. Traces: one file per actor.
- Full example: `templates/flow-two-users.json`.

## Test wallet in a flow (connect, sign, send on a dApp)

```json
{
  "name": "connect-and-sign",
  "wallet": { "rpc": "http://127.0.0.1:8545" },
  "steps": [
    { "goto": "/" },
    { "click": { "role": "button", "name": "Connect wallet" } },
    { "expectVisible": { "text": "0xf39F" } },
    { "walletReject": "personal_sign" },
    { "click": { "role": "button", "name": "Sign in with wallet" } },
    { "expectVisible": { "text": "Signature rejected" } },
    { "click": { "role": "button", "name": "Sign in with wallet" } },
    { "expectWalletCall": "personal_sign", "count": 2 },
    { "click": { "role": "button", "name": "Send" } },
    { "expectWalletCall": "eth_sendTransaction" }
  ]
}
```

- The `wallet` block injects a test wallet into the page (found through EIP-6963 and `window.ethereum`). No extension, no popup, headless.
- It forwards every call to a LOCAL test chain and refuses anything else. Start one first: `anvil`, `npx hardhat node`, or `npx ganache`. The first unlocked account is used, or set `"account": "0x..."`.
- `{ "walletReject": "personal_sign" }` makes the next call of that method fail like a user pressing Reject (error code 4001). Works for any method: `eth_requestAccounts`, `eth_sendTransaction`, `eth_signTypedData_v4`.
- `{ "expectWalletCall": "eth_sendTransaction", "count": 1 }` checks the page really asked the wallet.
- With `actors`, each actor gets its own wallet; give each an `"account"`.
- The run prints every wallet call the page made. `--codify` writes a spec that uses `templates/wallet-mock.fixture.ts` (save it as `tests/support/wallet.ts`).
- Test chains only. Never a real network, never a real key.

## Values

- `${ENV:TEST_PASSWORD}` reads an env var. If it is not set, the flow stops and you ask the user. Never guess a credential.
- `${TOTP:TEST_TOTP_SECRET}` makes the current 2FA code from the base32 secret in that env var.
- `${VAR:name}` comes from `--var name=value`.
- `${MAILCODE:TEST_EMAIL}` waits for the newest mail to the address in env var `TEST_EMAIL` in the local test mailbox and takes the 6-digit code (change the pattern with `BVT_MAIL_CODE_REGEX`). `${MAILLINK:TEST_EMAIL}` takes the login or verify link instead; use it in a `goto` step: `{ "goto": "${MAILLINK:TEST_EMAIL}" }`.
  - The mailbox is Mailpit (free, one program): `mailpit` on the user's machine or in the test stack, with the app sending its test mail to it (SMTP port 1025). Address: `BVT_MAILPIT` (default `http://127.0.0.1:8025`). Local or allowed hosts only.
  - Only mail that arrived after the flow started counts, so an old code is never reused. A code and a link may come from the same mail.
  - Codes and links count as secrets: masked in output, no trace recorded. `--codify` writes `mailCode()` / `mailLink()` calls (from `templates/mail.ts`, copied by `init-tests`).

A flow that types `${ENV:...}`, `${TOTP:...}` or an email value records no trace, because a trace stores typed text. Use `--trace` to force one and keep that file private.

## Useful flags

- `--save-state playwright/.auth/user.json` saves the login. Later runs start logged in with `--state <file>` (also for `eye.mjs`).
- `--codify tests/login.spec.ts` writes a `@playwright/test` spec when the flow passes. Every `expect...` step becomes an `expect(...)`.
- `--timeout 15000` per step. `--device "Pixel 7"`. `--accept-cookies`.
- `--repeat 5` runs the flow five times and says STABLE, FLAKY (passed some of the time) or FAILS every time.
- `--har recording.har` records every network call of the run. Feed it to `api.mjs learn`. It can hold tokens: keep it private.

## When a step fails

### Automatic repair

`node S/scripts/hands.mjs heal flow.json --url <base>` runs the flow. When a step cannot find its element, it looks at every control on the live page, picks the closest one by role and name, checks that the new target points at exactly one element, and runs again (up to `--tries 3` repairs).

- It changes element targets only. Values, expected texts, URLs, counts and the list of steps never change.
- A check that finds its element but sees the wrong content (`expectText`, `expectValue`, `expectHidden`) is reported as a possible REAL BUG and is not touched.
- If two elements are equally close, or nothing is close enough, it stops and lists the closest ones for a person to choose.
- The result goes to `flow.healed.json`; the original stays as it was (`--write` overwrites it, only when the user asks). Show the user the printed changes.

### By hand

The output names the step. The folder holds `failure.png` and `error-context.md`: the error, the URL, console and network problems, every control visible on the page with its role and name, and the page structure. Read it, fix the target, run again. Typed secrets are masked in that file.

## Own scripts

`hands.mjs run script.mjs --url <start>` with:

```js
export default async ({ page, context, expect, helpers, out }) => {
  await page.getByRole('button', { name: 'Buy' }).click();
  await expect(page.getByText('Order placed')).toBeVisible();
  return { ok: true }; // printed as the result
};
```

`hands.mjs eval "return await page.title()" --url <url>` for one-liners. `helpers` has `clickCookieBanner`, `gotoSettled`, `totp`, `redact`, `detectDevServers`.
