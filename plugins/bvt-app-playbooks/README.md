<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT App Playbooks symbol"></p>

# BVT App Playbooks

<p align="center"><code>bvt-app-playbooks</code> · version 1.0.0 · 29 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

Twenty-nine engineering skills for building crypto wallet and exchange apps across mobile, desktop, web and browser extension.

| Skill | What it covers |
|---|---|
| <img src="../../docs/icons/bvt-app-api-client.svg" width="28" alt=""> [`bvt-app-api-client`](skills/bvt-app-api-client) | Designs typed client code for backend and exchange APIs including request signing, idempotency, pagination, error taxonomy and response validation. |
| <img src="../../docs/icons/bvt-app-auth-biometrics.svg" width="28" alt=""> [`bvt-app-auth-biometrics`](skills/bvt-app-auth-biometrics) | Implements app lock, biometric authentication and time-based one-time password two-factor for crypto apps across mobile and desktop. |
| <img src="../../docs/icons/bvt-app-design-system.svg" width="28" alt=""> [`bvt-app-design-system`](skills/bvt-app-design-system) | Applies your design system across the mobile, desktop, web and extension app shells, covering design tokens, token colour conventions, component structure and dark mode. |
| <img src="../../docs/icons/bvt-app-observability.svg" width="28" alt=""> [`bvt-app-observability`](skills/bvt-app-observability) | Adds crash reporting, error tracking and privacy safe analytics to crypto apps without leaking wallet addresses, balances or key material. |
| <img src="../../docs/icons/bvt-app-rpc-resilience.svg" width="28" alt=""> [`bvt-app-rpc-resilience`](skills/bvt-app-rpc-resilience) | Builds resilient chain connectivity for crypto apps against layer one and layer two nodes, covering endpoint failover, retry and backoff, request batching, timeouts, reorg awareness and network switching. |
| <img src="../../docs/icons/bvt-app-state-management.svg" width="28" alt=""> [`bvt-app-state-management`](skills/bvt-app-state-management) | Structures client state for crypto apps — server and chain state via a query cache, ephemeral UI state locally, and persisted user state in encrypted storage. |
| <img src="../../docs/icons/bvt-appstore-release.svg" width="28" alt=""> [`bvt-appstore-release`](skills/bvt-appstore-release) | Prepares crypto apps for App Store and Google Play submission, covering Apple's cryptocurrency rules, Google Play's crypto and financial policies, developer account enrolment, review notes, staged rollout and over the air update limits. |
| <img src="../../docs/icons/bvt-charts-and-market-viz.svg" width="28" alt=""> [`bvt-charts-and-market-viz`](skills/bvt-charts-and-market-viz) | Implements charts and market data visualization for crypto apps including candlestick charts, portfolio and sparkline views, and performant rendering on mobile. |
| <img src="../../docs/icons/bvt-ci-mobile-no-mac.svg" width="28" alt=""> [`bvt-ci-mobile-no-mac`](skills/bvt-ci-mobile-no-mac) | Builds, signs and ships iOS and Android apps from a Linux or Windows Subsystem for Linux machine with no Mac, using cloud build services. |
| <img src="../../docs/icons/bvt-deeplinks-walletconnect.svg" width="28" alt=""> [`bvt-deeplinks-walletconnect`](skills/bvt-deeplinks-walletconnect) | Implements WalletConnect v2 session handling and deep linking for a crypto wallet across iOS, Android, desktop and the browser extension. |
| <img src="../../docs/icons/bvt-desktop-signing-updates.svg" width="28" alt=""> [`bvt-desktop-signing-updates`](skills/bvt-desktop-signing-updates) | Handles desktop code signing, notarization and auto update for desktop apps on Windows, macOS and Linux. |
| <img src="../../docs/icons/bvt-exchange-client-ui.svg" width="28" alt=""> [`bvt-exchange-client-ui`](skills/bvt-exchange-client-ui) | Builds a crypto exchange client interface including real time order book rendering, websocket reconnection with sequence gap recovery, order entry, and application background and foreground handling. |
| <img src="../../docs/icons/bvt-frontend-system.svg" width="28" alt=""> [`bvt-frontend-system`](skills/bvt-frontend-system) | Builds and maintains your single-file React applications. |
| <img src="../../docs/icons/bvt-i18n-a11y.svg" width="28" alt=""> [`bvt-i18n-a11y`](skills/bvt-i18n-a11y) | Implements localization and accessibility for crypto apps, covering Hindi and other Indian languages, number and currency formatting, screen reader support and dynamic type. |
| <img src="../../docs/icons/bvt-mobile-perf.svg" width="28" alt=""> [`bvt-mobile-perf`](skills/bvt-mobile-perf) | Optimizes crypto mobile app performance including virtualizing large token lists, coin logo image pipelines, startup time, JavaScript bundle size and animation smoothness. |
| <img src="../../docs/icons/bvt-mobile-secure-storage.svg" width="28" alt=""> [`bvt-mobile-secure-storage`](skills/bvt-mobile-secure-storage) | Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore and StrongBox, and desktop operating system keystores. |
| <img src="../../docs/icons/bvt-mobile-testing.svg" width="28" alt=""> [`bvt-mobile-testing`](skills/bvt-mobile-testing) | Writes and runs tests for crypto mobile apps including end to end user journeys, crypto flow tests against testnets, and device coverage. |
| <img src="../../docs/icons/bvt-mobile-threat-hardening.svg" width="28" alt=""> [`bvt-mobile-threat-hardening`](skills/bvt-mobile-threat-hardening) | Hardens crypto mobile and desktop apps against device-level compromise. |
| <img src="../../docs/icons/bvt-offline-sync.svg" width="28" alt=""> [`bvt-offline-sync`](skills/bvt-offline-sync) | Implements offline-first encrypted local data and chain state cache invalidation for crypto apps using SQLite. |
| <img src="../../docs/icons/bvt-push-privacy.svg" width="28" alt=""> [`bvt-push-privacy`](skills/bvt-push-privacy) | Implements transaction, price and order push notifications for crypto apps without leaking wallet addresses or balances to the push infrastructure. |
| <img src="../../docs/icons/bvt-pwa-shell.svg" width="28" alt=""> [`bvt-pwa-shell`](skills/bvt-pwa-shell) | Maintains a crypto app's web and progressive web app shell including the service worker, offline behaviour, install prompts and browser storage limits. |
| <img src="../../docs/icons/bvt-rn-crypto-primitives.svg" width="28" alt=""> [`bvt-rn-crypto-primitives`](skills/bvt-rn-crypto-primitives) | Generates and reviews cryptographic key code for React Native and shared-core crypto apps, covering secp256k1 signing, BIP-39 mnemonics, BIP-32 and BIP-44 derivation, entropy sources and key material hygiene. |
| <img src="../../docs/icons/bvt-rn-expo-conventions.svg" width="28" alt=""> [`bvt-rn-expo-conventions`](skills/bvt-rn-expo-conventions) | Writes React Native and Expo code to strict, crypto-safe conventions covering the New Architecture, Expo Router navigation, EAS Build, Submit and Update, config plugins and native module boundaries. |
| <img src="../../docs/icons/bvt-rn-native-modules.svg" width="28" alt=""> [`bvt-rn-native-modules`](skills/bvt-rn-native-modules) | Designs and writes native modules for React Native apps when JavaScript cannot do the job, using Expo Modules API or TurboModules with JSI. |
| <img src="../../docs/icons/bvt-seed-phrase-ux.svg" width="28" alt=""> [`bvt-seed-phrase-ux`](skills/bvt-seed-phrase-ux) | Builds seed phrase creation, backup, verification and recovery screens for crypto wallets with correct screen-capture protection and clipboard handling. |
| <img src="../../docs/icons/bvt-shared-core-monorepo.svg" width="28" alt=""> [`bvt-shared-core-monorepo`](skills/bvt-shared-core-monorepo) | Enforces your shared-core monorepo architecture using pnpm workspaces and Turborepo, with packages for crypto, RPC and business logic and thin per-platform app shells. |
| <img src="../../docs/icons/bvt-singlefile-migration.svg" width="28" alt=""> [`bvt-singlefile-migration`](skills/bvt-singlefile-migration) | Migrates hand-synced single-file React builds (web, mobile, extension) into a shared TypeScript core with thin platform shells. |
| <img src="../../docs/icons/bvt-tauri-desktop.svg" width="28" alt=""> [`bvt-tauri-desktop`](skills/bvt-tauri-desktop) | Builds and packages a crypto desktop app with Tauri version two, covering the capabilities and permissions model, webview content security policy, inter process communication, secret storage and Rust command design. |
| <img src="../../docs/icons/bvt-ts-conventions.svg" width="28" alt=""> [`bvt-ts-conventions`](skills/bvt-ts-conventions) | Writes TypeScript to strict, crypto-safe conventions across the monorepo — strict compiler settings, explicit error handling over thrown exceptions in core, branded types for addresses and amounts, and integer-only money handling. |

Written for public use: replace the example tokens, chains and app names with your own. Made by the BitVault team.

## Install

```text
/plugin install bvt-app-playbooks --marketplace bitvault-developers/bvt-skills
```

Or, in your terminal:

```bash
claude plugin install bvt-app-playbooks --marketplace bitvault-developers/bvt-skills
```

For the Claude app, download single skills as zips from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](../../dist) folder and upload them where you add skills in Claude's settings.

<!-- bvt-docs:more:start -->
## Why it exists

Each playbook covers one part of an app: the API client, login and biometrics, design system, state, storage of secrets, offline data, push messages, charts, testing, performance, release to stores, desktop signing, and the code structure that lets one core serve every platform.

They exist because the same mistakes repeat in every app: money stored as decimals, keys in plain storage, retries that send an order twice, notifications that leak balances. Each playbook gives the rule, the reason and the code pattern.

## Skill pages

Each skill in the table at the top has its own page with its full description: the problem it solves, what it does, use points, help points, benefit points, example requests, tips, and questions and answers. Tap a skill's name to open it.

## Key benefits

- Proven patterns instead of reinventing each part.
- Safer handling of keys, money and private data.
- One shared core for mobile, desktop, web and extension.
- Apps that stay fast with long lists and live data.
- Fewer store rejections.
- Builds and releases without a Mac.
- Clear TypeScript rules for the whole team.
- Tests that cover real user journeys.

## Typical workflows

1. New app: shared core, TypeScript rules, design system, state, then API client.
2. Wallet: crypto primitives, secure storage, recovery-phrase screens, biometrics, threat hardening.
3. Release: mobile testing, performance, store release, desktop signing and updates.

## How it works, step by step

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Help points

- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## Who it is for

Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Honest limits

- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Tips and common mistakes

- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Only for crypto apps?** No. Many playbooks fit any app; the examples come from wallets and exchanges.
- **Which frameworks?** Mainly React Native with Expo, Tauri for desktop, React for web, and Chrome extensions.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
