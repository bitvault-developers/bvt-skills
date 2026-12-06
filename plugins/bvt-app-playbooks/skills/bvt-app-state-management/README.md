<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-app-state-management.svg" width="96" align="right" alt="App State Management symbol">

# App State Management

`bvt-app-state-management` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Structures client state for crypto apps — server and chain state via a query cache, ephemeral UI state locally, and persisted user state in encrypted storage.

## What it is

Structures app state: server and chain data in a query cache, screen state locally, saved user state in encrypted storage.

In the skill's own words: Structures client state for crypto apps — server and chain state via a query cache, ephemeral UI state locally, and persisted user state in encrypted storage. Use when adding stores, caching chain reads, handling loading and error states, or deciding where a piece of state belongs across the mobile, desktop, web and extension shells.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Apps mix server data, chain data, screen state and saved settings in one store. The result is stale balances and bugs that are hard to trace.

## What it does

- **Three buckets, three tools:** Secrets never enter a state store. Not Zustand, not Query cache, not Redux devtools, not a persisted atom. A store is serialized, logged, and dev-inspected — all three leak.
- **Chain state rules:** Key every query by [chainId, account, block-relevant-input]. The chain id in the key prevents cross-network bleed after a switch.
- **Cross-shell portability:** Stores live in packages/business and are platform-free. Persistence is injected by the shell (MMKV/op-sqlite on mobile, Tauri store on desktop, chrome.storage in the extension).
- **Lock behaviour:** On lock, background, or timeout: clear the unlocked key, clear any query cache holding account-scoped data, and reset navigation to the lock screen.
- **Anti-patterns:** One global store holding everything — becomes an untestable god object.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Three buckets, three tools**

- **Server / chain state:** balances, token list, tx history, order book · TanStack Query · cache only, revalidated
- **Client state:** selected account, theme, filters, lock status · Zustand · some, non-secret only
- **Secret state:** seed, keys, session unlock · `SecureStore` port · encrypted, never in a store
- **Secrets never enter a state store.** Not Zustand, not Query cache, not Redux devtools, not a persisted atom. A store is serialized, logged, and dev-inspected — all three leak.

**Chain state rules**

- Key every query by `[chainId, account, block-relevant-input]`. The chain id in the key prevents cross-network bleed after a switch.
- Balances are `staleTime: 0` with a block-height watermark; a cached balance shown as current after a reorg is a correctness bug, not a UX one.
- Pending transactions live in their own store with an explicit state machine: `building → signed → broadcast → pending → confirmed | replaced | failed`. `tx.wait()` returning `null` means **replaced** — handle it, don't treat it as failure.
- Optimistic updates are allowed for UI affordances, **never for a balance**.

**Cross-shell portability**

- Stores live in `packages/business` and are platform-free. Persistence is injected by the shell (MMKV/op-sqlite on mobile, Tauri store on desktop, `chrome.storage` in the extension). Core defines the interface, shells supply it.

**Lock behaviour**

- On lock, background, or timeout: clear the unlocked key, clear any query cache holding account-scoped data, and reset navigation to the lock screen. **Clearing the UI without clearing the cache leaves balances and addresses readable after lock.**

**Anti-patterns**

- One global store holding everything — becomes an untestable god object.
- Deriving balance in a selector from multiple caches — race conditions on refetch.
- Storing a formatted string in state and parsing it back.
- Persisting the whole store blindly; enumerate exactly what persists.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add a store
- Cache chain data
- Decide what to save on the device
- When to use it, from the skill: Use when adding stores, caching chain reads, handling loading and error states, or deciding where a piece of state belongs across the mobile, desktop, web and extension shells.

## Help points

- Puts server and chain data in a query cache.
- Keeps screen state local.
- Saves user state in encrypted storage.
- Sets refresh rules for each kind of data.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Faster apps with fewer stale-data bugs.
- Fresh data without extra calls.
- Simpler code.
- Fewer stale-screen bugs.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “How should I store the user's token list?”
- “Structure state for my wallet app.”
- “Where should the selected account live?”
- “My balance is stale after a send. Fix it.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Secrets never enter a state store. Not Zustand, not Query cache, not Redux devtools, not a persisted atom. A store is serialized, logged, and dev-inspected — all three leak.
- Pending transactions live in their own store with an explicit state machine: building → signed → broadcast → pending → confirmed | replaced | failed.
- Optimistic updates are allowed for UI affordances, never for a balance.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-app-api-client.svg" width="20" alt=""> [**App API Client**](../../../bvt-app-playbooks/skills/bvt-app-api-client) (`bvt-app-api-client`): Designs typed client code for backend and exchange APIs including request signing, idempotency, pagination, error taxonomy and response validation.
- <img src="../../../../docs/icons/bvt-offline-sync.svg" width="20" alt=""> [**Offline-First Data &amp; Cache Invalidation**](../../../bvt-app-playbooks/skills/bvt-offline-sync) (`bvt-offline-sync`): Implements offline-first encrypted local data and chain state cache invalidation for crypto apps using SQLite.
- <img src="../../../../docs/icons/vercel-react.svg" width="20" alt=""> [**Vercel React**](../../../bvt-skill-loaders/skills/vercel-react) (`vercel-react`): Vercel's official skills: React and Next.js performance best practices, component composition patterns, view transitions, web design and writing…

## Tips and common mistakes

- Ask where each piece of data comes from before choosing where it lives.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need a big state library?** Often not; the playbook shows the smallest setup.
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

In the Claude apps (web, desktop, phone): download [`bvt-app-state-management.zip`](../../../../dist/bvt-app-state-management.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
