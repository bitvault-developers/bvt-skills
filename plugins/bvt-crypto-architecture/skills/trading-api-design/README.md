<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/trading-api-design.svg" width="96" align="right" alt="Trading API Design symbol">

# Trading API Design

`trading-api-design` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Designs an exchange public and private trading API.

## What it is

A public and private trading API: REST and WebSocket endpoints, request signing, time windows, safe order retries and rate limits.

In the skill's own words: Designs an exchange public and private trading API. Use when defining REST and WebSocket endpoints, request signing, nonce and timestamp windows, idempotency keys for order placement, rate limiting and weight budgets, error code taxonomy, pagination, or API key permission scopes. Order placement must be idempotent so a client retry cannot double-fill.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Traders and bots use the API. If signing is weak, retries create double orders or limits are unclear, users lose money and trust.

## What it does

- **Surfaces:** Public REST — markets, ticker, depth, trades, klines, server time
- **Authentication:** API key + secret. Sign a canonical string: timestamp + method + path + body, HMAC-SHA256, hex.
- **Idempotency — the one that matters:** Every order placement carries a client order id. The server stores it with a uniqueness constraint per account.
- **Rate limiting:** Weight-based, not request-count-based: heavy endpoints cost more. Publish the weights. Return X-RateLimit- headers and 429 with Retry-After.
- **Errors:** Stable numeric codes plus a message. Distinguish clearly: bad request · unauthorised · insufficient balance · market halted · rate limited · internal. Never leak internal state in an error message.
- **Pagination:** Cursor-based for anything time-ordered (fromId / startTime + limit). Offset pagination breaks under concurrent inserts.
- **Versioning and change policy:** Prefix with /api/v1. Additive changes only within a version. Publish a deprecation window and a changelog; breaking a trading API silently breaks bots holding positions.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Surfaces**

- **Public REST** — markets, ticker, depth, trades, klines, server time
- **Private REST** — order place/cancel/query, balances, fills, transfers, withdrawals
- **Public WS** — depth, trades, ticker, klines
- **Private WS** — order updates, balance updates, fills

**Authentication**

- API key + secret. Sign a canonical string: `timestamp + method + path + body`, HMAC-SHA256, hex.
- `recvWindow` (default 5000ms) — reject requests outside it, and reject future timestamps.
- Bind each key to **scopes**: read · trade · withdraw. Withdraw is off by default and requires a separate confirmation to enable.
- Optional IP allowlist per key; require it for withdraw scope.
- Never accept credentials in a query string.

**Idempotency — the one that matters**

- Every order placement carries a **client order id**. The server stores it with a uniqueness constraint per account.
- Same id resubmitted → return the **original** result, do not place again.
- A client that times out and retries must not double-fill. This is not optional; network retries are certain.
- Cancels are naturally idempotent — cancelling an already-cancelled order returns success with the current state, not an error.

**Rate limiting**

- Weight-based, not request-count-based: heavy endpoints cost more. Publish the weights. Return `X-RateLimit-*` headers and `429` with `Retry-After`. Separate budgets for order-placement and for data reads so a market-data burst cannot lock a user out of cancelling.

**Errors**

- Stable numeric codes plus a message. Distinguish clearly: bad request · unauthorised · insufficient balance · market halted · rate limited · internal. **Never leak internal state in an error message.** Keep the code list versioned and documented; clients branch on it.

**Pagination**

- Cursor-based for anything time-ordered (`fromId` / `startTime` + `limit`). Offset pagination breaks under concurrent inserts.

**Versioning and change policy**

- Prefix with `/api/v1`. Additive changes only within a version. Publish a deprecation window and a changelog; breaking a trading API silently breaks bots holding positions.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Design an exchange API
- Add API keys
- Write API docs
- When to use it, from the skill: Use when defining REST and WebSocket endpoints, request signing, nonce and timestamp windows, idempotency keys for order placement, rate limiting and weight budgets, error code taxonomy, pagination, or API key permission scopes.

## Help points

- Designs REST and WebSocket endpoints.
- Sets request signing and time windows.
- Makes order retries safe.
- Sets rate limits.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- An API bots and partners can use safely.
- An API bots can use safely.
- No duplicate orders.
- Clear documentation.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Crypto exchanges, brokers, payment companies, fintech, trading firms

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Design the order placement API with idempotency.”
- “Design a trading API for my exchange.”
- “How should clients sign requests?”
- “Set rate limits for my API.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Never accept credentials in a query string.
- Same id resubmitted → return the original result, do not place again.
- A client that times out and retries must not double-fill. This is not optional; network retries are certain.
- Stable numeric codes plus a message. Distinguish clearly: bad request · unauthorised · insufficient balance · market halted · rate limited · internal. Never leak internal state in an error message.
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/bvt-app-api-client.svg" width="20" alt=""> [**App API Client**](../../../bvt-app-playbooks/skills/bvt-app-api-client) (`bvt-app-api-client`): Designs typed client code for backend and exchange APIs including request signing, idempotency, pagination, error taxonomy and response validation.
- <img src="../../../../docs/icons/market-data-feeds.svg" width="20" alt=""> [**Market Data Feeds**](../../../bvt-crypto-architecture/skills/market-data-feeds) (`market-data-feeds`): Builds exchange market data distribution.
- <img src="../../../../docs/icons/matching-engine-design.svg" width="20" alt=""> [**Matching Engine Design**](../../../bvt-crypto-architecture/skills/matching-engine-design) (`matching-engine-design`): Designs and reviews an order matching engine.

## Tips and common mistakes

- Let clients send their own order ID.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **REST or WebSocket?** Both: REST for actions, WebSocket for live data.
- **Can it design my exchange?** It gives the design and build order. You still need engineers, audits and licences.
- **Does it cover my country's law?** One guide covers India. For others, use a local adviser.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-crypto-architecture@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`trading-api-design.zip`](../../../../dist/trading-api-design.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
