<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-mobile-secure-storage.svg" width="96" align="right" alt="Mobile &amp; Desktop Secure Storage symbol">

# Mobile &amp; Desktop Secure Storage

`bvt-mobile-secure-storage` · part of [BVT App Playbooks](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore and StrongBox, and desktop operating system keystores.

## What it is

Stores secrets with hardware protection: iOS Secure Enclave and Keychain, Android Keystore and StrongBox, desktop keystores.

In the skill's own words: Implements secure secret storage and hardware-backed key protection for crypto apps across the iOS Secure Enclave and Keychain, the Android Keystore and StrongBox, and desktop operating system keystores. Use when storing or retrieving seeds, keys, PINs or session tokens, when adding biometric gating to storage, or when choosing between platform storage APIs.

It is one of 29 skills in the [BVT App Playbooks](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Keys and tokens saved in ordinary app storage can be read from a backup or a rooted phone. The device's secure hardware exists for this job.

## What it does

- **iOS — the Secure Enclave cannot hold your key:** The Secure Enclave supports ECDSA on NIST P-256 only. It cannot store or sign with secp256k1 (Bitcoin/Ethereum) or ed25519, and cannot store arbitrary data.
- **Android:** Android Keystore, hardware-backed via StrongBox (dedicated secure element) or TEE (TrustZone). Use setIsStrongBoxBacked(true) with a TEE fallback — not all devices have StrongBox.
- **Desktop — state the ceiling honestly:** macOS Keychain · Windows Credential Manager (DPAPI) · Linux Secret Service (libsecret / GNOME Keyring / KWallet).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**iOS — the Secure Enclave cannot hold your key**

- The Secure Enclave supports **ECDSA on NIST P-256 only**. It cannot store or sign with **secp256k1** (Bitcoin/Ethereum) or ed25519, and cannot store arbitrary data.
- **The pattern every wallet uses — wrap, don't store:**
- Generate a **P-256 keypair inside the Secure Enclave**, non-exportable, biometric-gated.
- Use it to **encrypt (wrap) the BIP-39 seed / keystore blob**.
- Store the wrapped blob in the Keychain.
- The seed is useless without a biometric unlock on that exact device, and the wrapping key never leaves hardware.
- Keychain flags:
- `kSecAttrAccessibleWhenUnlockedThisDeviceOnly` — excludes the item from backups and blocks restore onto another device.
- …and 3 more points in this part of `SKILL.md`.

**Android**

- **Android Keystore**, hardware-backed via **StrongBox** (dedicated secure element) or **TEE** (TrustZone). Use `setIsStrongBoxBacked(true)` with a TEE fallback — not all devices have StrongBox.
- `setUserAuthenticationRequired(true)` + `BiometricPrompt`; set a short validity window rather than an unbounded one.
- **`EncryptedSharedPreferences` is deprecated** (androidx.security-crypto 1.1.0-alpha07). New code uses **Jetpack DataStore + Tink + Keystore**. Do not add it to a new build.
- **StrongBox is slow.** Use it to protect a wrapping key, not for bulk encryption on a hot path.
- Use hardware key attestation to prove the key is hardware-backed before enabling high-value flows.

**Desktop — state the ceiling honestly**

- macOS Keychain · Windows Credential Manager (DPAPI) · Linux Secret Service (libsecret / GNOME Keyring / KWallet).
- **None of these isolate keys from same-user processes.** Once the user's session is unlocked, any process running as that user can read them. That is the realistic desktop threat and the OS store does not stop it. Therefore:
- Always encrypt the seed with a **user passphrase/PIN** via **Argon2id**, stored nowhere.
- The OS store holds the *encrypted* blob, not the seed.
- Real hardware isolation on desktop means an external signer (Ledger/Trezor). Say so in the UI rather than implying more security than exists.
- Linux Secret Service may be **absent** on minimal/headless desktops — handle its absence as a supported path, not a crash.

**Cross-platform libraries**

- **expo-secure-store:** Keychain / Keystore · good default, small values only
- **react-native-keychain:** Keychain / Keystore · richer access-control + biometric flags
- **tauri-plugin-stronghold:** IOTA Stronghold vault · password hash must be **exactly 32 bytes**; default Argon2 params are modest — raise them

**Rules**

- Never store a seed unencrypted, on any platform, for any duration.
- Never put key material in AsyncStorage, MMKV (unencrypted), `localStorage`, or `chrome.storage.local` in plaintext.
- Every read is gated by an unlock; there is no "cached unlocked" path that outlives the lock timeout.

</details>

## How it works

1. You describe the feature or share the code.
2. Claude loads the matching playbook.
3. It applies the rules and patterns to your code.
4. It writes or reviews the code.
5. It lists what to test.
6. It points to the next playbook when the task crosses into another area.

## Use points

- Store a key or token
- Choose protection level
- Move secrets out of plain storage
- When to use it, from the skill: Use when storing or retrieving seeds, keys, PINs or session tokens, when adding biometric gating to storage, or when choosing between platform storage APIs.

## Help points

- Uses iOS Keychain and Secure Enclave.
- Uses Android Keystore and StrongBox.
- Covers desktop keystores.
- Sets rules for what may be stored where.
- Gives a senior engineer's answer for each part of an app.
- Keeps every platform consistent.
- Stops money and key bugs early.
- Speeds up code review.

## Benefit points

- Secrets survive a stolen or hacked device.
- Secrets protected by hardware.
- Safer backups.
- Less damage from a stolen phone.
- Faster building.
- Fewer bugs in production.
- Safer user funds and data.
- Easier onboarding for new developers.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile app studios, fintech, crypto wallets, any company shipping to app stores

Typical users: Mobile, desktop and web developers, wallet and exchange teams, tech leads and reviewers.

## Say to Claude

- “Store the wallet key in the Secure Enclave.”
- “Store my wallet key securely on iOS and Android.”
- “Is AsyncStorage safe for tokens?”
- “Require biometrics to read this secret.”

## What you get

- Code written to the playbook's rules.
- A review with the reason for each change.
- A test checklist.
- Notes on risks.

## What you need

- Tools it may use: Expo.

## Rules and limits

- The Secure Enclave supports ECDSA on NIST P-256 only. It cannot store or sign with secp256k1 (Bitcoin/Ethereum) or ed25519, and cannot store arbitrary data.
- The pattern every wallet uses — wrap, don't store:
- The seed is useless without a biometric unlock on that exact device, and the wrapping key never leaves hardware.
- The simulator has no Secure Enclave — SE operations fail. Fall back to software P-256 in the simulator only, never in a release build.
- Guidance for engineers; it does not replace testing or a security audit.
- Library versions and store rules change; check the current ones.

## Works well with

- <img src="../../../../docs/icons/bvt-app-auth-biometrics.svg" width="20" alt=""> [**App Lock, Biometrics &amp; TOTP**](../../../bvt-app-playbooks/skills/bvt-app-auth-biometrics) (`bvt-app-auth-biometrics`): Implements app lock, biometric authentication and time-based one-time password two-factor for crypto apps across mobile and desktop.
- <img src="../../../../docs/icons/bvt-rn-crypto-primitives.svg" width="20" alt=""> [**Crypto Primitives (React Native / shared core)**](../../../bvt-app-playbooks/skills/bvt-rn-crypto-primitives) (`bvt-rn-crypto-primitives`): Generates and reviews cryptographic key code for React Native and shared-core crypto apps, covering secp256k1 signing, BIP-39 mnemonics, BIP-32 and…
- <img src="../../../../docs/icons/custody-and-key-management.svg" width="20" alt=""> [**Custody &amp; Key Management**](../../../bvt-crypto-architecture/skills/custody-and-key-management) (`custody-and-key-management`): Designs custody for exchange and treasury funds.

## Tips and common mistakes

- Never put a secret in plain storage, even for a moment.
- Tell Claude your framework and platform first.
- Use the playbooks in code review as well as in writing code.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is the Secure Enclave?** A chip area that keeps keys where the app and system cannot copy them out.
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

In the Claude apps (web, desktop, phone): download [`bvt-mobile-secure-storage.zip`](../../../../dist/bvt-mobile-secure-storage.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
