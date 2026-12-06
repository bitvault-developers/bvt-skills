<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-deeplinks-walletconnect.svg" width="96" align="right" alt="WalletConnect v2 &amp; Deep Links symbol">

# WalletConnect v2 &amp; Deep Links

`bvt-deeplinks-walletconnect` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements WalletConnect v2 session handling and deep linking for a crypto wallet across iOS, Android, desktop and the browser extension.

## What it is

WalletConnect v2 sessions and deep links on iOS, Android, desktop and extension.

In the skill's own words: Implements WalletConnect v2 session handling and deep linking for a crypto wallet across iOS, Android, desktop and the browser extension. Use when pairing with dapps, handling session proposals and requests, configuring universal links or URI schemes, or debugging reconnection and redirect behaviour.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Connecting a wallet to a dapp across apps and devices depends on links and sessions that break in different ways on each platform.

## What it does

- **Setup order matters:** import '@walletconnect/react-native-compat'; // MUST be first
- **Session flow:** pair(uri) → sessionproposal → explicit user approval screen → approveSession(namespaces) → sessionrequest per signing action → approve/reject → respondSessionRequest.
- **Every sessionrequest gets a human-readable screen:** Decode the calldata against the known ABI and show the effect: contract, function, token, amount, recipient, fee. An undecodable request renders as raw calldata with a prominent warning — never as a bare "Approve".
- **Deep links:** Universal Links (iOS) / App Links (Android) preferred over custom schemes; keep a custom yourapp:// scheme as fallback.
- **The hard rule:** A deep link may navigate; it may never authorize. No link, notification, or WalletConnect request bypasses the lock screen or a signing confirmation.
- **Extension coexistence:** The MV3 build announces via EIP-6963 rather than fighting over window.ethereum, and renders any announced provider icon only through &lt;img src&gt; — never as raw markup.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Setup order matters**

- The compat shim must be imported **before any Reown/WalletConnect import** or the SDK initialises against missing globals and fails in ways that look unrelated.
- One shared `Core` instance per app. One project id.

**Session flow**

- `pair(uri)` → `session_proposal` → **explicit user approval screen** → `approveSession(namespaces)` → `session_request` per signing action → approve/reject → `respondSessionRequest`.
- **Never auto-approve a proposal.** Show the dapp origin, the requested chains, the requested methods, and the accounts being exposed.
- **Scope namespaces tightly.** Approve only your chain (for example `eip155:1`) and only the accounts the user picked. Blanket-approving every requested chain is how a wallet ends up signing on a network the user never intended.
- Handle `session_delete`, `session_expire`, and `session_update`; show active sessions in a settings screen with a per-session disconnect.
- Persist sessions and restore on cold start.

**Every `session_request` gets a human-readable screen**

- Decode the calldata against the known ABI and show the *effect*: contract, function, token, amount, recipient, fee. An undecodable request renders as raw calldata with a prominent warning — never as a bare "Approve".

**Deep links**

- Universal Links (iOS) / App Links (Android) preferred over custom schemes; keep a custom `yourapp://` scheme as fallback.
- **Validate and parse every incoming link with a schema.** A deep link is untrusted input from any app or web page on the device.
- Redirect back to the dapp after responding, using the session's `redirect` metadata, or the user is stranded in the wallet.

**The hard rule**

- **A deep link may navigate; it may never authorize.** No link, notification, or WalletConnect request bypasses the lock screen or a signing confirmation. The root layout's lock gate runs first, always — including when the app is cold-started by the link.

**Extension coexistence**

- The MV3 build announces via EIP-6963 rather than fighting over `window.ethereum`, and renders any announced provider icon only through `` — never as raw markup.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Pair with a dapp
- Handle a signing request
- Open the app from a link
- When to use it, from the skill: Use when pairing with dapps, handling session proposals and requests, configuring universal links or URI schemes, or debugging reconnection and redirect behaviour.

## Help points

- Sets up WalletConnect v2 sessions.
- Configures deep links and universal links.
- Covers iOS, Android, desktop and extension.
- Handles session expiry and rejected requests.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- The wallet works with thousands of dapps.
- Connections that work first time.
- Users returned to the right screen.
- Fewer stuck sessions.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add WalletConnect to the mobile wallet.”
- “Add WalletConnect to my mobile wallet.”
- “My deep link opens the app but not the screen. Fix it.”
- “Handle a rejected signing request.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Never auto-approve a proposal. Show the dapp origin, the requested chains, the requested methods, and the accounts being exposed.
- Scope namespaces tightly. Approve only your chain (for example eip155:1) and only the accounts the user picked.
- Decode the calldata against the known ABI and show the effect: contract, function, token, amount, recipient, fee.
- A deep link may navigate; it may never authorize. No link, notification, or WalletConnect request bypasses the lock screen or a signing confirmation.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/wallet-dapp-connectivity.svg" width="20" alt=""> [**Wallet ↔ dApp Connectivity**](../../../bvt-smart-contracts/skills/wallet-dapp-connectivity) (`wallet-dapp-connectivity`): Implements wallet to dapp connectivity standards.
- <img src="../../../../docs/icons/bvtwallet-architecture.svg" width="20" alt=""> [**Self-Custody Wallet Architecture**](../../../bvt-crypto-architecture/skills/bvtwallet-architecture) (`bvtwallet-architecture`): Builds self-custody wallet features across web, mobile and browser extension builds.
- <img src="../../../../docs/icons/bvt-rn-expo-conventions.svg" width="20" alt=""> [**React Native + Expo Conventions**](../../../bvt-app-playbooks/skills/bvt-rn-expo-conventions) (`bvt-rn-expo-conventions`): Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and…

## Tips and common mistakes

- Test links from a cold start, not only when the app is open.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Deep link or universal link?** The playbook explains when each is needed.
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

In the Claude apps (web, desktop, phone): download [`bvt-deeplinks-walletconnect.zip`](../../../../dist/bvt-deeplinks-walletconnect.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
