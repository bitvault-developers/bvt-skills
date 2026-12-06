<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvtwallet-architecture.svg" width="96" align="right" alt="Self-Custody Wallet Architecture symbol">

# Self-Custody Wallet Architecture

`bvtwallet-architecture` · part of [BVT Crypto Architecture](../../) 1.1.0 · MIT licence · by the BitVault Founding Team

> Builds self-custody wallet features across web, mobile and browser extension builds.

## What it is

Builds wallet features across web, mobile and extension: phrase creation and import, key derivation, keystore encryption, 2FA and sending.

In the skill's own words: Builds self-custody wallet features across web, mobile and browser extension builds. Use for seed phrase generation and twelve word import, key derivation, keystore encryption, time-based one-time password two-factor setup, transaction construction and broadcast, token list rendering, and the secure storage differences between platforms. A decrypted seed must never persist in extension service worker state.

It is one of 19 skills in the [BVT Crypto Architecture](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A wallet must create and protect keys, work on web, mobile and extension, and never send funds by mistake.

## What it does

- **Seed and derivation:** BIP-39 mnemonic, 12 words (128-bit entropy). Entropy from crypto.getRandomValues only — never Math.random.
- **Storage of secrets:** Encrypt the seed at rest with a key derived from the user passphrase (PBKDF2 with a high iteration count, or scrypt), then AES-GCM. Store salt, IV and ciphertext; never the passphrase.
- **Auto-lock:** Lock on: timeout (default 5–15 min), explicit lock, tab/app close. Zero the key material on lock.
- **TOTP 2FA:** RFC 6238, 30s step, SHA-1, 6 digits, ±1 step drift window. Provision via otpauth:// URI + QR. Generate and display recovery codes at setup and require acknowledgement.
- **Send flow:** Build the transaction; resolve fee data.
- **Receive screen:** Address + QR + copy. Show the derivation index. Every screen needs its state declared (loading, ready, error): a missing one is a common cause of a screen that won't open.
- **Security copy that must not be softened:** The seed phrase is shown once, in a deliberate reveal, with a confirmation step.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**Seed and derivation**

- BIP-39 mnemonic, 12 words (128-bit entropy). Entropy from `crypto.getRandomValues` only — never `Math.random`.
- Validate the checksum on import and reject with a clear message; do not silently accept an invalid phrase.
- BIP-32/44 path `m/44'/60'/0'/0/i` for EVM accounts.
- Normalise input: trim, collapse whitespace, lowercase, NFKD.

**Storage of secrets**

- Encrypt the seed at rest with a key derived from the user passphrase (`PBKDF2` with a high iteration count, or `scrypt`), then `AES-GCM`. Store salt, IV and ciphertext; never the passphrase.
- **web / PWA:** IndexedDB, encrypted blob · unlocked key in a module-scoped variable, cleared on lock/tab close
- **mobile:** platform secure storage / keychain · cleared on background
- **extension:** `chrome.storage.local`, encrypted blob · **`chrome.storage.session` only** — see below
- **Extension rule: a decrypted seed must never persist in service-worker state.** MV3 workers terminate and restart arbitrarily; anything held in a module variable is lost silently and anything written to `local` unencrypted is exposed. Use `chrome.storage.session` for the unlocked state and re-prompt after the auto-lock timeout.

**Auto-lock**

- Lock on: timeout (default 5–15 min), explicit lock, tab/app close. Zero the key material on lock.

**TOTP 2FA**

- RFC 6238, 30s step, SHA-1, 6 digits, ±1 step drift window. Provision via `otpauth://` URI + QR. **Generate and display recovery codes at setup** and require acknowledgement. Note plainly: TOTP protects app access, **not** the seed — anyone with the seed phrase controls the funds regardless.

**Send flow**

- Build the transaction; resolve fee data.
- Simulate (`provider.call`) before asking for a signature.
- Show the human-readable effect: asset, amount, destination, fee, total.
- Sign, broadcast, then track by hash with a pending state.
- Handle replacement/repricing; `tx.wait()` returning `null` means replaced.
- If signing runs through a backend service, the backend never receives the seed — it receives a signed payload or a signing request bound to an authenticated session.

**Receive screen**

- Address + QR + copy. Show the derivation index. **Every screen needs its state declared** (loading, ready, error): a missing one is a common cause of a screen that won't open.

**Security copy that must not be softened**

- The seed phrase is shown once, in a deliberate reveal, with a confirmation step.
- Never transmit, log, screenshot-allow, or autofill the seed.
- No support flow ever asks for it.

</details>

## How it works

1. You describe the system you want to build or fix.
2. Claude loads the matching guide.
3. It lays out the parts and how they talk.
4. It gives the safe build order.
5. It lists the failure cases and how to handle them.
6. It says what needs an audit or legal check.

## Use points

- Add a wallet feature
- Review wallet security design
- When to use it, from the skill: Use for seed phrase generation and twelve word import, key derivation, keystore encryption, time-based one-time password two-factor setup, transaction construction and broadcast, token list rendering, and the secure storage differences between platforms.

## Help points

- Covers phrase creation and import.
- Sets key derivation and keystore encryption.
- Adds two-factor.
- Designs the send flow with checks.
- Shows the whole system before you commit to code.
- Warns about money-losing mistakes early.
- Gives engineers and founders one picture.
- Prepares you for an audit.

## Benefit points

- A consistent, safe wallet on every platform.
- One wallet design for all platforms.
- Keys protected at rest.
- Safer sending.
- Fewer redesigns.
- Safer user funds.
- Faster reviews.
- Clearer plans for investors and partners.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Wallet makers, dapp developers, blockchain support teams

Typical users: Exchange, wallet and chain builders, architects, backend engineers, founders and compliance leads.

## Say to Claude

- “Add token import to the wallet.”
- “Design a wallet for web, mobile and extension.”
- “How should I encrypt the keystore?”
- “Review my send flow.”

## What you get

- A design with parts, data and flows.
- A build order.
- A list of risks and controls.
- Code or schema sketches where useful.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- BIP-39 mnemonic, 12 words (128-bit entropy). Entropy from crypto.getRandomValues only — never Math.random.
- Validate the checksum on import and reject with a clear message; do not silently accept an invalid phrase.
- Encrypt the seed at rest with a key derived from the user passphrase (PBKDF2 with a high iteration count, or scrypt), then AES-GCM. Store salt, IV and ciphertext; never the passphrase.
- Extension rule: a decrypted seed must never persist in service-worker state. MV3 workers terminate and restart arbitrarily;
- Not a security audit and not legal advice.
- Laws differ by country and change; check the current rules.

## Works well with

- <img src="../../../../docs/icons/bvt-rn-crypto-primitives.svg" width="20" alt=""> [**Crypto Primitives (React Native / shared core)**](../../../bvt-app-playbooks/skills/bvt-rn-crypto-primitives) (`bvt-rn-crypto-primitives`): Generates and reviews cryptographic key code for React Native and shared-core crypto apps, covering secp256k1 signing, BIP-39 mnemonics, BIP-32 and…
- <img src="../../../../docs/icons/bvt-seed-phrase-ux.svg" width="20" alt=""> [**Seed Phrase UX &amp; Screen Protection**](../../../bvt-app-playbooks/skills/bvt-seed-phrase-ux) (`bvt-seed-phrase-ux`): Builds seed phrase creation, backup, verification and recovery screens for crypto wallets with correct screen-capture protection and clipboard…
- <img src="../../../../docs/icons/wallet-dapp-connectivity.svg" width="20" alt=""> [**Wallet ↔ dApp Connectivity**](../../../bvt-smart-contracts/skills/wallet-dapp-connectivity) (`wallet-dapp-connectivity`): Implements wallet to dapp connectivity standards.

## Tips and common mistakes

- Show the full address and amount for confirmation before signing.
- Build the ledger first; everything else depends on it.
- Decide failure handling before the happy path.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Custodial or self-custody?** This guide is for self-custody; see custody for held funds.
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

In the Claude apps (web, desktop, phone): download [`bvtwallet-architecture.zip`](../../../../dist/bvtwallet-architecture.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
