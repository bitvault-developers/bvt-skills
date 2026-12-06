<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-offline-sync.svg" width="96" align="right" alt="Offline-First Data &amp; Cache Invalidation symbol">

# Offline-First Data &amp; Cache Invalidation

`bvt-offline-sync` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements offline-first encrypted local data and chain state cache invalidation for crypto apps using SQLite.

## What it is

Offline-first encrypted local data with SQLite, and rules for when cached chain data must be refreshed.

In the skill's own words: Implements offline-first encrypted local data and chain state cache invalidation for crypto apps using SQLite. Use when caching balances, token lists, transaction history or order data on device, when the app must work without connectivity, or when reconciling cached state against layer one and layer two chains.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Users open the app on a train with no signal. Showing nothing is poor; showing old balances as current is dangerous.

## What it does

- **Storage:** op-sqlite (JSI, fast) or expo-sqlite. Encrypted at rest — SQLCipher-backed, key from secure storage.
- **Schema principles:** Every cached row carries provenance: Amounts as TEXT holding the decimal bigint. REAL silently destroys wei precision.; chainid in every primary key — one chain's data must never bleed into another network's view.
- **Invalidation against chain state:** Cached values are stamped with the block they were read at, and the UI shows staleness once it exceeds a threshold.
- **Offline behaviour:** Read paths work fully offline from cache, with a visible "last updated" marker.
- **Migrations:** Versioned, forward-only, tested on a populated database. A failed migration on a wallet must fall back to rebuilding the cache from chain, never to data loss — the cache is derived data and should be safe to drop...

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Storage**

- **op-sqlite** (JSI, fast) or `expo-sqlite`. **Encrypted at rest** — SQLCipher-backed, key from secure storage.
- MMKV for small non-secret key-values (settings, flags). Never for secrets.
- No secrets in the SQLite DB at all, encrypted or not: the seed lives in the keystore, full stop.

**Schema principles**

- Every cached row carries provenance:
- **Amounts as TEXT** holding the decimal bigint. `REAL` silently destroys wei precision.
- `chain_id` in every primary key — one chain's data must never bleed into another network's view.
- `block_hash` is what makes reorg handling possible.

**Invalidation against chain state**

- Cached values are stamped with the block they were read at, and the UI shows staleness once it exceeds a threshold.
- **Reorg on the PoW L1:** detect via parent-hash mismatch, then delete every cached row whose `block_hash` is on the orphaned branch and refetch. Do not patch rows in place.
- Confirmations gate display: below the threshold a transaction renders as pending, never as confirmed.
- On a chain switch or account switch, scope queries by the new key — never reuse a cached row across accounts.

**Offline behaviour**

- Read paths work fully offline from cache, with a visible "last updated" marker.
- Write paths (send, subscribe, trade) are **disabled offline**, not queued — a queued signed transaction with a stale nonce broadcasts into a different world when connectivity returns. Queue the *intent* and re-derive at send time if you must.
- Sync on foreground, on network regain, and on a modest interval — not a tight poll that drains battery.

**Migrations**

- Versioned, forward-only, tested on a populated database. A failed migration on a wallet must fall back to **rebuilding the cache from chain**, never to data loss — the cache is derived data and should be safe to drop entirely.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Cache balances, token lists or history
- Make the app usable offline
- When to use it, from the skill: Use when caching balances, token lists, transaction history or order data on device, when the app must work without connectivity, or when reconciling cached state against layer one and layer two chains.

## Help points

- Stores data locally and encrypted with SQLite.
- Marks data as fresh or old.
- Sets when chain data must be refreshed.
- Syncs changes when the network returns.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- The app opens instantly and works on bad networks.
- An app that opens instantly anywhere.
- Honest display of data age.
- Private local data.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Cache transaction history for offline use.”
- “Make my wallet work offline.”
- “Encrypt my local database.”
- “When must I refresh a cached balance?”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- MMKV for small non-secret key-values (settings, flags). Never for secrets.
- account TEXT, token TEXT, amount TEXT, -- bigint as TEXT, never REAL
- chainid in every primary key — one chain's data must never bleed into another network's view.
- Reorg on the PoW L1: detect via parent-hash mismatch, then delete every cached row whose blockhash is on the orphaned branch and refetch. Do not patch rows in place.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-app-state-management.svg" width="20" alt=""> [**App State Management**](../../../bvt-app-playbooks/skills/bvt-app-state-management) (`bvt-app-state-management`): Structures client state for crypto apps — server and chain state via a query cache, ephemeral UI state locally, and persisted user state in encrypted…
- <img src="../../../../docs/icons/bvt-mobile-secure-storage.svg" width="20" alt=""> [**Mobile &amp; Desktop Secure Storage**](../../../bvt-app-playbooks/skills/bvt-mobile-secure-storage) (`bvt-mobile-secure-storage`): Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore…
- <img src="../../../../docs/icons/bvt-pwa-shell.svg" width="20" alt=""> [**Web / PWA Shell**](../../../bvt-app-playbooks/skills/bvt-pwa-shell) (`bvt-pwa-shell`): Maintains a crypto app's web and progressive web app shell including the service worker, offline behaviour, install prompts and browser storage…

## Tips and common mistakes

- Always show when a balance was last updated.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I send while offline?** A transaction can be prepared, but it needs the network to be sent.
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

In the Claude apps (web, desktop, phone): download [`bvt-offline-sync.zip`](../../../../dist/bvt-offline-sync.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
