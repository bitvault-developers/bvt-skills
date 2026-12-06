<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-mobile-testing.svg" width="96" align="right" alt="Mobile Testing symbol">

# Mobile Testing

`bvt-mobile-testing` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Writes and runs tests for crypto mobile apps including end to end user journeys, crypto flow tests against testnets, and device coverage.

## What it is

Tests for mobile apps: full user journeys, crypto flows against test networks and device coverage.

In the skill's own words: Writes and runs tests for crypto mobile apps including end to end user journeys, crypto flow tests against testnets, and device coverage. Use when adding end to end tests, testing send, receive, signing or import flows, setting up test automation in continuous integration, or deciding what to test on real devices.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Unit tests pass while the real journey fails: install, create wallet, receive, send. Crypto flows also need a chain to test against.

## What it does

- **Layers:** Default to Maestro. YAML flows, no native test build, runs against an EAS-built binary and on cloud devices. Reach for Detox only when flakiness demands RN-internal sync.
- **The rule that matters:** Never use real funds, mainnet keys, or a production seed in a test. Not "a small amount". Tests run in CI logs, on shared devices, and in artifacts.
- **What must have a test before shipping:** BIP-39/32/44 vectors, run in CI and on-device (Hermes vs Node divergence is real).
- **Device coverage:** Test the release build on: one low-end Android (2–3GB RAM, the realistic Indian-market device), one current Android, one older iPhone, one current iPhone.
- **CI:** Unit + component on every PR. E2E on a build artifact per release candidate, not per commit (build minutes are the constraint — see bvt-ci-mobile-no-mac). Screenshot tests are optional; behaviour tests are not.
- **Anti-flake:** No fixed sleep. Assert on visible state. Seed a deterministic app state via a launch argument rather than clicking through onboarding in every flow.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Layers**

- **unit:** Vitest/Jest · `packages/core` — crypto, derivation, formatting, business rules
- **component:** React Native Testing Library · screens with mocked ports
- **E2E:** **Maestro** (default) · real user journeys on a built binary
- **E2E (gray-box):** Detox · when you need RN idle-state synchronisation
- **Default to Maestro.** YAML flows, no native test build, runs against an EAS-built binary and on cloud devices. Reach for Detox only when flakiness demands RN-internal sync.

**The rule that matters**

- **Never use real funds, mainnet keys, or a production seed in a test.** Not "a small amount". Tests run in CI logs, on shared devices, and in artifacts.
- Fixed, publicly-known test mnemonics from the BIP-39 vectors.
- A dedicated testnet / local EVM node, funded from a faucet.
- Crypto correctness is proven by **official test vectors**, not by moving value.

**What must have a test before shipping**

- BIP-39/32/44 vectors, run in CI **and on-device** (Hermes vs Node divergence is real).
- Import → derive → address matches expected, for every supported path.
- Send flow: build → simulate → sign → broadcast, against a local node.
- Lock/unlock: after lock, key material is unreadable and cache is cleared.
- Reorg: cached confirmed tx reverts to pending.
- Large list: list of 900+ tokens scrolls and filters without dropped frames (perf assertion, not just render).

**Device coverage**

- Test the release build on: one low-end Android (2–3GB RAM, the realistic Indian-market device), one current Android, one older iPhone, one current iPhone. Simulators do not have a Secure Enclave and will not catch keystore failures — **any secure-storage test must run on physical hardware.**

**CI**

- Unit + component on every PR. E2E on a build artifact per release candidate, not per commit (build minutes are the constraint — see `bvt-ci-mobile-no-mac`). Screenshot tests are optional; behaviour tests are not.

**Anti-flake**

- No fixed `sleep`. Assert on visible state. Seed a deterministic app state via a launch argument rather than clicking through onboarding in every flow.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Add end-to-end tests
- Test send and receive
- Pick devices to test
- When to use it, from the skill: Use when adding end to end tests, testing send, receive, signing or import flows, setting up test automation in continuous integration, or deciding what to test on real devices.
- As part of a bigger job: Release: mobile testing, performance, store release, desktop signing and updates.

## Help points

- Tests full user journeys.
- Runs crypto flows on test networks.
- Covers many devices.
- Fits tests into CI.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Confidence before each release.
- Releases with confidence.
- Bugs caught before stores.
- Evidence that key flows work.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Write an end-to-end test for sending tokens.”
- “Write end-to-end tests for my wallet's send flow.”
- “Test my app against a test network.”
- “Which devices should I test on?”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Node.

## Rules and limits

- Default to Maestro. YAML flows, no native test build, runs against an EAS-built binary and on cloud devices. Reach for Detox only when flakiness demands RN-internal sync.
- Never use real funds, mainnet keys, or a production seed in a test. Not "a small amount". Tests run in CI logs, on shared devices, and in artifacts.
- Test the release build on: one low-end Android (2–3GB RAM, the realistic Indian-market device), one current Android, one older iPhone, one current iPhone.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-eye-and-hands.svg" width="20" alt=""> [**BVT EYE &amp; HANDS**](../../../bvt-eye-and-hands) (`bvt-eye-and-hands`): BVT EYE &amp; HANDS: see and operate a browser.
- <img src="../../../../docs/icons/bvt-ci-mobile-no-mac.svg" width="20" alt=""> [**Mobile CI Without a Mac**](../../../bvt-app-playbooks/skills/bvt-ci-mobile-no-mac) (`bvt-ci-mobile-no-mac`): Builds, signs and ships iOS and Android apps from a Linux or Windows Subsystem for Linux machine with no Mac, using cloud build services.
- <img src="../../../../docs/icons/bvt-i18n-testing.svg" width="20" alt=""> [**Localization Testing**](../../../bvt-i18n-playbooks/skills/bvt-i18n-testing) (`bvt-i18n-testing`): Tests app localization including pseudolocalization, per locale screenshots, missing and hardcoded string detection, right to left smoke tests and on…

## Tips and common mistakes

- Automate the three journeys that matter most first.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Real devices or emulators?** Both; the playbook says which for what.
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

In the Claude apps (web, desktop, phone): download [`bvt-mobile-testing.zip`](../../../../dist/bvt-mobile-testing.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
