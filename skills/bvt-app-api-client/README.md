<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-app-api-client.svg" width="96" align="right" alt="App API Client symbol">

# App API Client

`bvt-app-api-client` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Designs typed client code for backend and exchange APIs including request signing, idempotency, pagination, error taxonomy and response validation.

## What it is

Typed client code for backend and exchange APIs: request signing, safe retries, paging, error types and response checks.

In the skill's own words: Designs typed client code for backend and exchange APIs including request signing, idempotency, pagination, error taxonomy and response validation. Use when calling an exchange trading API, a subscription or profile backend, or any HTTP or websocket service from an app shell.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Calls to a backend or exchange fail in many ways: timeouts, expired signatures, half-finished orders. Untyped, ad-hoc request code hides these until money is involved.

## What it does

- **Generate, don't hand-write:** Derive the client from the API's OpenAPI/schema where one exists; otherwise define request/response schemas with Zod and parse every response.
- **Auth:** HMAC-SHA256 over a canonical string: timestamp + method + path + body.
- **Idempotency:** Every mutating call (place order, subscribe, transfer) carries a client-generated id. The same id resubmitted returns the original result. Mobile networks time out constantly;
- **Errors:** Map to a tagged union with a stable code, and branch on the code, never on the message string. Distinguish: network · auth · rate-limited · validation · insufficient-balance · market-halted · server.
- **Pagination:** Cursor-based (fromId / startTime + limit). Offset pagination duplicates and skips rows under concurrent inserts — visible to users as a missing trade in their history.
- **Subscription flow (on-chain, not an API):** A stablecoin-paid subscription is a chain interaction, not an HTTP call: token.approve(subscriptionContract, amount) then subscribe().
- **Websocket:** Same discipline as the REST client: typed events parsed at the boundary, explicit reconnect, sequence tracking (see bvt-exchange-client-ui).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Generate, don't hand-write**

- Derive the client from the API's OpenAPI/schema where one exists; otherwise define request/response schemas with **Zod** and parse every response. **Never cast an API response with `as`** — a shape change then fails silently at the point of use instead of loudly at the boundary.
- Client code lives in `packages/rpc` (chain) or `packages/business` (services) — never in a shell.

**Auth**

- HMAC-SHA256 over a canonical string: `timestamp + method + path + body`.
- Include a `recvWindow`; reject responses to requests whose timestamp has aged out.
- API secrets live in secure storage, never in a state store or a config file. On mobile, an exchange API key is a secret with the same handling as a seed.
- Scope keys: read · trade · withdraw. **Withdraw scope is never enabled by default** and requires explicit re-authentication to turn on.

**Idempotency**

- Every mutating call (place order, subscribe, transfer) carries a **client-generated id**. The same id resubmitted returns the original result. Mobile networks time out constantly; without this, a retry double-fills an order or double-charges a subscription.
- Generate the id **before** the first attempt and reuse it across retries — generating it inside the retry loop defeats the entire mechanism.

**Errors**

- Map to a tagged union with a stable `code`, and branch on the code, never on the message string. Distinguish: network · auth · rate-limited · validation · insufficient-balance · market-halted · server. Only the first three are retryable; a validation error retried is just noise.
- Respect `429` + `Retry-After` and back off globally, not per-call.

**Pagination**

- Cursor-based (`fromId` / `startTime` + `limit`). Offset pagination duplicates and skips rows under concurrent inserts — visible to users as a missing trade in their history.

**Subscription flow (on-chain, not an API)**

- A stablecoin-paid subscription is a **chain interaction**, not an HTTP call: `token.approve(subscriptionContract, amount)` then `subscribe()`. Show both steps in the UI — a user who approves and then backgrounds the app has not subscribed, and must be able to resume at step two. Never re-request approval if allowance is already sufficient.

**Websocket**

- Same discipline as the REST client: typed events parsed at the boundary, explicit reconnect, sequence tracking (see `bvt-exchange-client-ui`).

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Call a trading API
- Add a new endpoint
- Handle API errors properly
- When to use it, from the skill: Use when calling an exchange trading API, a subscription or profile backend, or any HTTP or websocket service from an app shell.

## Help points

- Builds one typed client for all calls.
- Signs requests correctly.
- Retries only what is safe to retry.
- Checks every response before the app uses it.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Reliable communication with servers, no double orders.
- No double orders from a retry.
- Errors the app can explain to users.
- One place to change when the API changes.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Write a typed client for this API.”
- “Write a typed API client for my exchange backend.”
- “Make my order call safe to retry.”
- “Add paging and error types to my client.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Derive the client from the API's OpenAPI/schema where one exists; otherwise define request/response schemas with Zod and parse every response.
- Client code lives in packages/rpc (chain) or packages/business (services) — never in a shell.
- API secrets live in secure storage, never in a state store or a config file. On mobile, an exchange API key is a secret with the same handling as a seed.
- Scope keys: read · trade · withdraw. Withdraw scope is never enabled by default and requires explicit re-authentication to turn on.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/trading-api-design.svg" width="20" alt=""> [**Trading API Design**](../../../bvt-crypto-architecture/skills/trading-api-design) (`trading-api-design`): Designs an exchange public and private trading API.
- <img src="../../../../docs/icons/bvt-ts-conventions.svg" width="20" alt=""> [**TypeScript Conventions**](../../../bvt-app-playbooks/skills/bvt-ts-conventions) (`bvt-ts-conventions`): Writes TypeScript to strict, crypto-safe conventions across the monorepo — strict compiler settings, explicit error handling over thrown exceptions…
- <img src="../../../../docs/icons/bvt-app-state-management.svg" width="20" alt=""> [**App State Management**](../../../bvt-app-playbooks/skills/bvt-app-state-management) (`bvt-app-state-management`): Structures client state for crypto apps — server and chain state via a query cache, ephemeral UI state locally, and persisted user state in encrypted…

## Tips and common mistakes

- Give every write request an idempotency key.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Why validate responses?** A server bug or attack should not become wrong numbers on screen.
- **Only for crypto apps?** No. Many playbooks fit any app; the examples come from wallets and exchanges.
- **Which frameworks?** Mainly React Native with Expo, Tauri for desktop, React for web, and Chrome extensions.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-app-playbooks@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-app-api-client.zip`](../../../../dist/bvt-app-api-client.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
