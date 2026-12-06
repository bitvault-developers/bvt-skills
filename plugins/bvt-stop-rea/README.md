# BVT STOP REA

A Claude plugin that makes your own apps hard to copy, and makes copies useless. It is written for today's attacker: an AI agent that decompiles an app, reads it with a language model and rebuilds it.

## What it does
- **The one rule:** nothing that runs on someone else's device is uncopyable, so the real logic and secrets stay on your server and the app is a thin shell.
- **Clone Guard:** each install gets its own key in the phone's or computer's secure chip, proves it is your real app (Play Integrity, App Attest) and signs every request. A copied app has no valid key, so your server refuses it.
- **Drop-in kit:** working Clone Guard code for the web, React Native / Expo, Tauri and a Node server, in `skills/bvt-stop-rea/references/clone-guard`.
- **Harder to automate:** every build different, code that confuses AI decompilers, honeytokens that flag a cloner the moment they use a planted fake key, clone detection from behaviour, a WASM core and watermarks.
- **Store and legal limits:** what Apple and Google allow, so hardening does not get your app rejected.

## Install

```text
/plugin install bvt-stop-rea --marketplace bitvault-developers/bvt-skills
```

Or download `bvt-stop-rea.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.

## How to use it
Ask Claude, for example:

- "Make my Expo app hard to clone."
- "Add Clone Guard to my Tauri app and my Node API."
- "What should I protect first in my Chrome extension?"

## Before you ship
- Replace `com.example.app` in `server/attestation.js` and `tauri/clone_guard.rs` with your own app id, and set your Team ID.
- Keep real keys in your server's secret store. The kit holds no keys, and the honeytoken strings are fake on purpose.
- Use it only on apps you own. Test it by attacking your own build, never someone else's.

MIT licence. BitVault Founding Team.
