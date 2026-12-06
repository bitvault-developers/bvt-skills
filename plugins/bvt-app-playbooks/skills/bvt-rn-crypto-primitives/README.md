<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-rn-crypto-primitives.svg" width="96" align="right" alt="Crypto Primitives (React Native / shared core) symbol">

# Crypto Primitives (React Native / shared core)

`bvt-rn-crypto-primitives` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Generates and reviews cryptographic key code for React Native and shared-core crypto apps, covering secp256k1 signing, BIP-39 mnemonics, BIP-32 and BIP-44 derivation, entropy sources and key material hygiene.

## What it is

Writes and reviews key code: secp256k1 signing, recovery phrases, key derivation paths, randomness and handling key material.

In the skill's own words: Generates and reviews cryptographic key code for React Native and shared-core crypto apps, covering secp256k1 signing, BIP-39 mnemonics, BIP-32 and BIP-44 derivation, entropy sources and key material hygiene. Use whenever code touches private keys, seed phrases, mnemonic generation, transaction signing, randomness, or crypto.getRandomValues.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Key generation and signing code is easy to get subtly wrong: weak randomness, a wrong derivation path, a key left in memory. Such mistakes lose funds.

## What it does

- **THE RNG TRAP — read first:** React Native has no built-in crypto.getRandomValues. Without a polyfill, key generation may silently produce weak or empty entropy. This is a fund-loss bug that passes every functional test.
- **Libraries:** @noble/curves (secp256k1) + @noble/hashes — audited, minimal, constant-time-conscious, lowS: true by default (BIP-62 / EIP-2 compliant, non-malleable). Use these.
- **Derivation:** m/44'/60'/0'/0/i for EVM accounts. Store the index, never the derived key.
- **Mnemonics:** 12 words = 128-bit entropy. Generate from the CSPRNG only.
- **Memory hygiene:** Key material lives in Uint8Array, never String. JS strings are immutable and cannot be wiped.
- **Test vectors, not confidence:** Ship the official BIP-39 and BIP-32 test vectors as a test suite in packages/core. Run them in CI and on-device — a JS engine difference between Hermes and V8 that breaks derivation must fail a test, not a user.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**THE RNG TRAP — read first**

- React Native has **no built-in `crypto.getRandomValues`**. Without a polyfill, key generation may silently produce weak or empty entropy. This is a fund-loss bug that passes every functional test.
- Then, in `packages/core`, refuse to run without it:
- Note: noble signs deterministically (RFC 6979), so **signing** survives a broken RNG. **Key generation does not.** A passing signature test proves nothing about your entropy.

**Libraries**

- **`@noble/curves`** (secp256k1) + **`@noble/hashes`** — audited, minimal, constant-time-conscious, `lowS: true` by default (BIP-62 / EIP-2 compliant, non-malleable). Use these.
- **`@scure/bip39`** and **`@scure/bip32`** for mnemonics and HD derivation.
- `react-native-quick-crypto` (JSI/native OpenSSL) only where profiling proves a bottleneck.
- Do **not** use `indutny/elliptic`. Do not hand-roll.
- `ethers`/`viem` are fine for ABI encoding and RPC; prefer noble underneath for raw signing.

**Derivation**

- `m/44'/60'/0'/0/i` for EVM accounts. Store the **index**, never the derived key. Validate the path shape before deriving; reject anything not matching the expected pattern.

**Mnemonics**

- 12 words = 128-bit entropy. Generate from the CSPRNG only.
- On import: trim, collapse whitespace, lowercase, NFKD-normalise, then **validate the checksum** and reject with a clear message. Never silently accept an invalid phrase.
- Validate against the English wordlist; report the first invalid word's position without echoing the phrase.

**Memory hygiene**

- Key material lives in **`Uint8Array`**, never `String`. JS strings are immutable and cannot be wiped.
- Wipe after use: `arr.fill(0)`.
- Decrypt as late as possible, use for milliseconds, wipe immediately.
- **Never** log, `JSON.stringify`, send to an error reporter, put in a state store, or include in a stack trace.
- Add an ESLint rule banning `console` in the crypto module.

**Test vectors, not confidence**

- Ship the official BIP-39 and BIP-32 test vectors as a test suite in `packages/core`. Run them in CI **and on-device** — a JS engine difference between Hermes and V8 that breaks derivation must fail a test, not a user.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Generate a wallet
- Sign a transaction
- Review key code
- When to use it, from the skill: Use whenever code touches private keys, seed phrases, mnemonic generation, transaction signing, randomness, or crypto.
- As part of a bigger job: Wallet: crypto primitives, secure storage, recovery-phrase screens, biometrics, threat hardening.

## Help points

- Writes and reviews secp256k1 signing.
- Handles recovery phrases and derivation paths.
- Uses secure randomness.
- Sets rules for handling key material.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Correct cryptography, where one mistake loses funds.
- Keys generated safely.
- Wallets compatible with others.
- Reviewed crypto code.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Review this key-generation code.”
- “Review my key derivation code.”
- “Generate a wallet from a recovery phrase in React Native.”
- “Is my random source secure?”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- react-native-quick-crypto (JSI/native OpenSSL) only where profiling proves a bottleneck.
- Do not use indutny/elliptic. Do not hand-roll.
- m/44'/60'/0'/0/i for EVM accounts. Store the index, never the derived key.
- 12 words = 128-bit entropy. Generate from the CSPRNG only.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-mobile-secure-storage.svg" width="20" alt=""> [**Mobile &amp; Desktop Secure Storage**](../../../bvt-app-playbooks/skills/bvt-mobile-secure-storage) (`bvt-mobile-secure-storage`): Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore…
- <img src="../../../../docs/icons/bvt-seed-phrase-ux.svg" width="20" alt=""> [**Seed Phrase UX &amp; Screen Protection**](../../../bvt-app-playbooks/skills/bvt-seed-phrase-ux) (`bvt-seed-phrase-ux`): Builds seed phrase creation, backup, verification and recovery screens for crypto wallets with correct screen-capture protection and clipboard…
- <img src="../../../../docs/icons/bvtwallet-architecture.svg" width="20" alt=""> [**Self-Custody Wallet Architecture**](../../../bvt-crypto-architecture/skills/bvtwallet-architecture) (`bvtwallet-architecture`): Builds self-custody wallet features across web, mobile and browser extension builds.

## Tips and common mistakes

- Use audited libraries; never write your own curve maths.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which derivation path?** The playbook lists standard paths and when each applies.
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

In the Claude apps (web, desktop, phone): download [`bvt-rn-crypto-primitives.zip`](../../../../dist/bvt-rn-crypto-primitives.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
