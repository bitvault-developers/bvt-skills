<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/mv3-extension-constraints.svg" width="96" align="right" alt="MV3 Extension Constraints symbol">

# MV3 Extension Constraints

`mv3-extension-constraints` · part of [BVT Smart Contracts](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Builds Chrome and Edge Manifest V3 extensions, with emphasis on crypto wallet constraints.

## What it is

Builds Chrome and Edge extensions on Manifest V3, with focus on wallet limits: the service worker stopping, storage choices and messaging.

In the skill's own words: Builds Chrome and Edge Manifest V3 extensions, with emphasis on crypto wallet constraints. Use when writing the service worker, handling its termination and restart, choosing between session and local storage, injecting a page provider through a content script, configuring the manifest and content security policy, or debugging state that vanished between extension events.

It is one of 7 skills in the [BVT Smart Contracts](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Chrome's Manifest V3 stops an extension's background worker when idle. A wallet that loses its state mid-signing fails the user.

## What it does

- **Service worker lifecycle — the core constraint:** The MV3 background is a service worker that terminates, typically after ~30s idle, and restarts on the next event. Consequences: Module-scoped variables are not durable state.;
- **Storage choice:** Never put secret material in local unencrypted or in sync at all.
- **Provider injection:** Content script (world: "MAIN" or an injected script tag) exposes the provider on the page; it relays to the background via chrome.runtime messaging.
- **Manifest and CSP:** manifestversion: 3, background.serviceworker
- **Messaging:** chrome.runtime.sendMessage for one-shot; connect/Port for streams.
- **Debug checklist for "state disappeared":** Did the worker terminate? (chrome://serviceworker-internals)

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Service worker lifecycle — the core constraint**

- The MV3 background is a **service worker that terminates**, typically after ~30s idle, and restarts on the next event. Consequences:
- Module-scoped variables are **not** durable state.
- Timers (`setTimeout`/`setInterval`) do not survive; use `chrome.alarms` (minimum ~1 min period).
- Long operations must be resumable, not assumed-continuous.
- Any listener must be registered **synchronously at top level**, or the event that woke the worker is missed.

**Storage choice**

- **chrome.storage.local:** across restarts · encrypted vault, settings, address book
- **chrome.storage.session:** in-memory, cleared on browser close · **unlocked keys, session tokens**
- **chrome.storage.sync:** synced, small quota · non-secret preferences only
- Never put secret material in `local` unencrypted or in `sync` at all.

**Provider injection**

- Content script (`world: "MAIN"` or an injected script tag) exposes the provider on the page; it relays to the background via `chrome.runtime` messaging. Announce with **EIP-6963** so the wallet coexists with others instead of fighting over `window.ethereum` (see `wallet-dapp-connectivity`).

**Manifest and CSP**

- `manifest_version: 3`, `background.service_worker`
- Request the **minimum** permissions; `` host permissions on a wallet will draw review scrutiny — scope where possible
- No remote code. No `eval`, no `new Function`, no CDN scripts. Bundle everything.
- `content_security_policy.extension_pages` stays strict.

**Messaging**

- `chrome.runtime.sendMessage` for one-shot; `connect`/`Port` for streams.
- Return `true` from an `onMessage` listener when responding asynchronously, or the channel closes.
- Validate the sender on every message. A content script's message is attacker-influenced.

**Debug checklist for "state disappeared"**

- Did the worker terminate? (`chrome://serviceworker-internals`)
- Was the value in a module variable rather than storage?
- Was the listener registered at top level?
- Was a `setTimeout` expected to survive?

</details>

## How it works

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Use points

- Write the service worker
- Survive restarts
- Choose session or local storage
- When to use it, from the skill: Use when writing the service worker, handling its termination and restart, choosing between session and local storage, injecting a page provider through a content script, configuring the manifest and content security policy, or debugging state that vanished between extension events.

## Help points

- Designs around the service worker stopping.
- Chooses storage correctly.
- Designs messaging between parts.
- Covers wallet-specific limits.
- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Extensions that pass store review and do not lose data.
- An extension that does not lose state.
- Store approval.
- Reliable signing.
- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

App studios, fintech, crypto wallets and exchanges, SaaS

Typical users: Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Say to Claude

- “My extension loses state when the worker sleeps. Fix it.”
- “Why does my extension forget state?”
- “Design messaging for my wallet extension.”
- “Which storage should my extension use?”

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Timers (setTimeout/setInterval) do not survive; use chrome.alarms (minimum ~1 min period).
- Never put secret material in local unencrypted or in sync at all.
- Not a replacement for a professional audit.
- Always test on a test network first.

## Works well with

- <img src="../../../../docs/icons/wallet-dapp-connectivity.svg" width="20" alt=""> [**Wallet ↔ dApp Connectivity**](../../../bvt-smart-contracts/skills/wallet-dapp-connectivity) (`wallet-dapp-connectivity`): Implements wallet to dapp connectivity standards.
- <img src="../../../../docs/icons/bvt-app-checks.svg" width="20" alt=""> [**BVT app checks**](../../../bvt-security/skills/bvt-app-checks) (`bvt-app-checks`): Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests…
- <img src="../../../../docs/icons/bvtwallet-architecture.svg" width="20" alt=""> [**Self-Custody Wallet Architecture**](../../../bvt-crypto-architecture/skills/bvtwallet-architecture) (`bvtwallet-architecture`): Builds self-custody wallet features across web, mobile and browser extension builds.

## Tips and common mistakes

- Assume the worker can stop at any moment.
- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is MV3?** The current extension platform for Chrome and Edge, with stricter rules.
- **Is this an audit?** No. It is a pre-audit review that makes a real audit faster.
- **Which chains?** Any EVM chain.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-smart-contracts@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`mv3-extension-constraints.zip`](../../../../dist/mv3-extension-constraints.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
