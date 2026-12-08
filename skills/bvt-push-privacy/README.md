<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-push-privacy.svg" width="96" align="right" alt="Push Notifications Without Leaking Addresses symbol">

# Push Notifications Without Leaking Addresses

`bvt-push-privacy` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements transaction, price and order push notifications for crypto apps without leaking wallet addresses or balances to the push infrastructure.

## What it is

Push notifications for transfers, prices and orders without leaking addresses or balances to notification services.

In the skill's own words: Implements transaction, price and order push notifications for crypto apps without leaking wallet addresses or balances to the push infrastructure. Use when adding notifications for incoming transfers, price alerts or order fills, when designing the notification backend, or when handling notification payloads on device.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Push messages pass through Apple's and Google's servers and appear on lock screens. 'You received 2 BTC at address…' tells too much to too many.

## What it does

- **The threat:** A conventional push backend maps devicetoken → walletaddress and receives every balance change. That server becomes a deanonymizing database of who owns which address, and APNs/FCM see the payloads.
- **Approaches, strongest first:** On-device watching (best privacy). The app subscribes to chain events itself while foregrounded and uses local notifications. Costs: no background delivery guarantee, battery.
- **Payload rules:** Never put an address, amount, balance, token symbol tied to an account, or transaction hash in a push payload.
- **Implementation:** expo-notifications for permissions/handling; APNs and FCM under it.
- **Price alerts:** Price alerts are not account-specific — subscribe to a public topic per pair. Do not bundle them with account events, or the subscription set leaks holdings.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**The threat**

- A conventional push backend maps `device_token → wallet_address` and receives every balance change. That server becomes a deanonymizing database of who owns which address, and APNs/FCM see the payloads. For a wallet this is a privacy failure even when nothing is stolen.

**Approaches, strongest first**

- **On-device watching (best privacy).** The app subscribes to chain events itself while foregrounded and uses local notifications. Costs: no background delivery guarantee, battery.
- **Blinded topics.** The device subscribes to a topic derived as `HMAC(server_salt_epoch, address)` truncated. The server publishes to topic hashes without a reverse mapping. Rotate the epoch periodically. Some correlation risk remains via subscription timing.
- **Silent push + local fetch.** Server sends a **contentless** wake-up; the device fetches details itself and raises the local notification. The server learns *that* something happened, not what — and the payload holds no address or amount.
- **Plain address→token mapping.** Only acceptable for the custodial products (an exchange or a crypto bank) where the server already knows the account. Never for the non-custodial wallet.

**Payload rules**

- **Never** put an address, amount, balance, token symbol tied to an account, or transaction hash in a push payload.
- Notification body is generic until the device decrypts or fetches: "Activity in your wallet", then the local notification carries detail.
- If a payload must carry data, encrypt it to a device key and decrypt in a notification service extension (iOS) / `FirebaseMessagingService` (Android).

**Implementation**

- `expo-notifications` for permissions/handling; APNs and FCM under it.
- Ask for permission **in context** (after the user enables an alert), not on first launch — a wallet that prompts immediately gets denied.
- Deep link from a notification goes to a **read-only** screen. A notification must never trigger a signing action directly (see `bvt-deeplinks-walletconnect`).
- Respect the lock: notification content is suppressed on the lock screen for account-specific alerts.

**Price alerts**

- Price alerts are not account-specific — subscribe to a public topic per pair. Do not bundle them with account events, or the subscription set leaks holdings.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add "you received funds" alerts
- Price alerts
- When to use it, from the skill: Use when adding notifications for incoming transfers, price alerts or order fills, when designing the notification backend, or when handling notification payloads on device.

## Help points

- Designs messages without addresses or balances.
- Fetches details inside the app after opening.
- Limits what the push service learns.
- Covers transfers, prices and orders.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Useful alerts with no privacy leak.
- Useful alerts without leaks.
- Privacy on the lock screen.
- Less data held by third parties.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Add transaction notifications without leaking addresses.”
- “Design private push notifications for transfers.”
- “What must never be in a push message?”
- “Add price alerts without leaking holdings.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- Plain address→token mapping. Only acceptable for the custodial products (an exchange or a crypto bank) where the server already knows the account. Never for the non-custodial wallet.
- Never put an address, amount, balance, token symbol tied to an account, or transaction hash in a push payload.
- Deep link from a notification goes to a read-only screen. A notification must never trigger a signing action directly (see bvt-deeplinks-walletconnect).
- Price alerts are not account-specific — subscribe to a public topic per pair. Do not bundle them with account events, or the subscription set leaks holdings.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-app-observability.svg" width="20" alt=""> [**App Observability (privacy-safe)**](../../../bvt-app-playbooks/skills/bvt-app-observability) (`bvt-app-observability`): Adds crash reporting, error tracking and privacy safe analytics to crypto apps without leaking wallet addresses, balances or key material.
- <img src="../../../../docs/icons/bvt-rn-expo-conventions.svg" width="20" alt=""> [**React Native + Expo Conventions**](../../../bvt-app-playbooks/skills/bvt-rn-expo-conventions) (`bvt-rn-expo-conventions`): Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and…
- <img src="../../../../docs/icons/bvtwallet-architecture.svg" width="20" alt=""> [**Self-Custody Wallet Architecture**](../../../bvt-crypto-architecture/skills/bvtwallet-architecture) (`bvtwallet-architecture`): Builds self-custody wallet features across web, mobile and browser extension builds.

## Tips and common mistakes

- Send a signal to refresh, not the data itself.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can push be encrypted?** The playbook explains the options on each platform.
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

In the Claude apps (web, desktop, phone): download [`bvt-push-privacy.zip`](../../../../dist/bvt-push-privacy.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
