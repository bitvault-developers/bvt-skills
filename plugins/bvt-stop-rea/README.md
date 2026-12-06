<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT STOP REA symbol"></p>

# BVT STOP REA

<p align="center"><code>bvt-stop-rea</code> · version 2.0.0 · 1 skill · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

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

<!-- bvt-docs:more:start -->
## The problem it solves

A finished app can be downloaded, taken apart and rebuilt by someone else, and AI agents now do this quickly. Hiding code alone no longer works against a tool that reads and explains it.

Its main rule is honest: nothing that runs on someone else's device can be made impossible to copy. So the valuable logic and secrets move to your server, the app becomes a thin shell, and each real install proves itself before the server answers. This is called Clone Guard.

## How it works, step by step

1. Claude lists what in your app is worth stealing.
2. It moves that logic and every secret to the server.
3. It adds Clone Guard so each install proves it is real.
4. It hardens each build for its platform.
5. It adds traps, marks and clone detection.
6. It gives you a checklist to keep it up at every release.

## Use points

- Protect an app before release
- Add device attestation
- Plant fake keys that expose a cloner
- Decide what must move to the server
- Check store rules for hardening
- A quick "what should I protect first" list
- When to use it, from the skill: Use when building, shipping, or securing any app you own (web, Electron, React Native/Expo, Tauri, extension, native).
- As part of a bigger job: Before release: move secrets and key logic to the server, then add Clone Guard.
- As part of a bigger job: After a clone appears: use honeytokens and watermarks to prove it and prepare a takedown.

## Help points

- Decides which logic must move to the server and which can stay.
- Uses the device's secure chip so a key cannot be copied out.
- Adds checks for tampering, debuggers and hooked code.
- Plants fake keys that raise an alarm when used.
- Watches server traffic for the pattern of a clone.
- Shows what really protects an app and what only looks like protection.
- Saves money by doing the strongest step first.
- Gives proof when someone copies you.
- Explains the trade-off between protection and speed.

## Benefit points

- Keeps the valuable part where a cloner cannot reach it.
- A copied app gets no answer from your server.
- Each build looks different, so one attack does not fit all.
- Slows down AI tools that read code.
- Fake keys and marks reveal who copied.
- Covers web, mobile, desktop and extensions.
- Gives a clear order: what to protect first.
- Helps with store rules for hardened apps.
- Stops clones from earning money with your work, even when an AI tool decompiles the app.
- Your work is harder to steal.
- A stolen copy cannot serve users.
- Evidence for a takedown request.
- A protection plan sized to your app.
- Copies stop working, not just get harder to make.
- Protection that keeps up with AI tools.
- Less damage if the app file leaks.
- Honest about limits.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Mobile and desktop app makers, games, fintech, SaaS

Typical users: App founders, product teams, game and fintech developers, and anyone whose app could be cloned.

## Say to Claude

- “Make my Expo app hard to clone.”
- “What should I move to the server first?”
- “Add Clone Guard to my API.”
- “Add honeytokens and a watermark to my build.”
- “Someone copied my app. What can I do?”

## What you get

- A protection plan in priority order.
- Code and settings for server authority and Clone Guard.
- Build hardening steps per platform.
- A clone response checklist.

## What you need

- Tools it may use: Expo, Rust.

## Rules and limits

- Use it on your own apps only. Replace the example app id with yours before shipping.
- No app that runs on someone else's device can be made 100% impossible to copy. Everything that ships can be opened with enough effort.
- Server authority — logic, prices, validation, entitlements, secrets live server-side. Client renders + collects input only.
- Request signing — sign every call with an ASYMMETRIC key generated inside Secure Enclave (iOS) / StrongBox (Android) / OS keystore — non-extractable.
- Client: generate a non-extractable keypair in secure hardware on first run, register the public key, then sign method+path+bodyHash+ts+nonce on every call and attach the attestation token.
- It raises the cost of copying; it is not a guarantee.
- Use it on your own apps only.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Use whenever building, shipping, or securing any app you own (web/React, Electron, React Native/Expo, Tauri, MV3 extension, native .exe).

**The one rule that matters (read first)**

- No app that runs on someone else's device can be made 100% impossible to copy. Everything that ships can be opened with enough effort. So never promise "uncrackable." The ceiling is ECONOMIC: raise the cost above the payoff, and make the clone useless.
- What actually works: keep the real logic and secrets on YOUR server (ideally inside a hardware enclave) and ship a thin shell. A copy of the shell has nothing to run on. Everything else buys time and raises cost.

**The attacker is an AI agent (REA) — what that changes**

- REA runs a loop: decompile → understand (an LLM) → recreate. This flips the strategy. Against a human you hide code; against an automated agent your three strongest weapons are:
- Non-transferability — make every build different (polymorphism), so a crack or clone from build N does not work on build N+1. This collapses the economics of automated attacks.
- Detection — catch the clone when it runs (behavior + honeytokens), since you can't stop it being read.
- Traceability — watermark each build so a leak points to one account.
- Bonus: the "understand" step is an LLM, so control-flow obfuscation that explodes its reasoning is unusually effective (see Anti-AI obfuscation). Concealment alone is the weakest bet; non-transferability + detection are durable.

**Three outcomes, and how each is reached**

- Hard to read/recreate → obfuscation + bytecode + native/WASM + anti-AI tricks.
- Detect tampering → integrity + RASP, with stealthy responses.
- Clone won't work → Clone Guard + server authority + detection. This is the priority.

**Clone Guard — the core that kills copies**

- There is no magic data-type that makes code un-recreatable. The real mechanism: the genuine app holds a key it cannot hand over, signs every request, and proves it is genuine via attestation; your server refuses anything not correctly signed AND attested. A clone can produce neither, so it is refused at the server.
- Four required pieces:
- Server authority — logic, prices, validation, entitlements, secrets live server-side. Client renders + collects input only.
- Request signing — sign every call with an ASYMMETRIC key generated inside Secure Enclave (iOS) / StrongBox (Android) / OS keystore — non-extractable. (A baked-in HMAC secret CAN be pulled from the binary — low-value web only.)
- Attestation — Play Integrity (Android), App Attest/DeviceCheck (iOS). Server nonce → app returns signed verdict → server verifies it's a genuine unmodified build of YOUR app, bound to a live signed operation.
- Kill-switch + device binding — per-install key bound to device+account; server-side flags disable a detected clone instantly with no app update.
- Minimal server check:
- Client: generate a non-extractable keypair in secure hardware on first run, register the public key, then sign method+path+bodyHash+ts+nonce on every call and attach the attestation token. Never store a private key in JS, localStorage, or the bundle. If you do ONE thing beyond the thin shell: asymmetric request signing + server verify — that alone breaks naive clones.

**Per-platform hardening (fundamentals — buys time)**

- Web/React: minify (Terser/esbuild); never ship `.map`; `javascript-obfuscator` (control-flow flattening + string encryption + selfDefending). ~15-80% slower on obfuscated paths. Treat web code as readable — lean on the server + WASM.
- Electron: asar is not protection (`asar extract` opens it); enable asar integrity + fuses. Ship V8 bytecode (bytenode/electron-vite), but put real secrets in a native addon (N-API C/C++/Rust). Code-sign.
- React Native/Expo: Hermes bytecode (still disassemblable with hermes-dec/hbctool); move secret logic to native modules (JSI/TurboModules); ProGuard/R8 on Android; strip iOS symbols.
- Tauri: Rust is the vault — secrets/licensing/business rules in `#[tauri::command]`; webview `dist` is public (obfuscate, strict CSP, validate all IPC in Rust); OLLVM + `-Cstrip=symbols -Cdebuginfo=0`.
- MV3 extension: obfuscation is BANNED (minify only). Protect logic server-side + copyright/DMCA. No remotely-hosted code.
- Native (.exe): C/C++ → VMProtect/Themida; .NET → ConfuserEx/.NET Reactor (IL decompiles easily); Go → `garble -literals -tiny`; Rust → OLLVM + strip. UPX is compression, not protection.

**Anti-tamper / RASP**

- Verify own signing-cert hash, package/bundle ID, resource checksums at runtime. Detect debuggers + hooking (Frida/Xposed) with MANY scattered native redundant checks (a single JS check is hooked in seconds). Root/jailbreak/emulator detection (RootBeer, JailMonkey, or freeRASP by Talsec — free tier covers RN/Flutter/native, paid adds AppiCrypt + dynamic pinning; commercial for high value: Guardsquare…

**ADVANCED HYBRID LAYERS (the upgrade)**

- Add in this order — highest protection per unit effort first.

**Tier 1 — do first**

- Anti-AI obfuscation. Control-flow flattening (FLA) + bogus control flow (BCF) + opaque predicates, via OLLVM or Tigress, applied to native/Rust/WASM. Evidence: these collapsed the best LLM decompiler's success rate by ~90% (FLA) and ~78% (BCF) — the single best anti-AI primitive. For native targets add anti-decompiler tricks: junk-byte insertion (partial instructions to desync disassembly)…
- Polymorphic / moving-target. Make every build (ideally per-user) structurally unique: seed the obfuscator per build, randomize + relocate integrity checks, rotate keys, rotate API contracts/endpoints server-side. A clone or bypass from one build does not transfer to the next — THE counter to an automated attacker. Guardsquare/Promon/Appdome do this; home-grown = build-seed + server-coordinated contract rotation.…
- Behavioral / telemetry clone + bot detection. Catch clones by how they behave, even if they pass signing/attestation: device fingerprinting (e.g. FingerprintJS), velocity / impossible-travel / anomaly scoring, headless/instrumented-client detection, ML abuse scoring. Durable backstop — doesn't depend on client secrecy. Treat flags as RISK SIGNALS → step-up auth / payout holds, NOT hard blocks (avoid locking out real…
- Honeytokens / canary secrets + decoy endpoints. Embed fake API keys/endpoints/credentials with no legitimate use; the backend alerts the instant anything uses them — by construction, someone extracted your build. Near-zero false positives; make tokens realistic so scanners don't flag them; salt per-user to tie extraction to an account. Add decoy endpoints (e.g. `/api/admin/sql`) that fire on probing. Cost LOW. All…

**Tier 2 — high value, more effort**

- WASM core for web/Electron/extension. Compile the few critical frontend routines to WebAssembly (shared Rust→WASM core reusable across web, extension, Tauri), then obfuscate/virtualize the WASM. Stronger than JS obfuscation — no readable source; secrets live in WASM linear memory (invisible to prototype traversal / content scripts). Limits: WASM still disassembles to WAT and debugs in DevTools; needs a JS glue layer…
- Server-side TEE / confidential computing. The ultimate server authority: run secret logic + wallet signing keys inside AWS Nitro Enclaves (pragmatic default) / Intel SGX / AMD SEV, with remote attestation — KMS releases keys only to an enclave whose measurements match. Used by Fireblocks, Circle, Anchorage. Makes "recreate the behavior" impossible for logic that never ships. Caveat: SGX has a long side-channel…
- Supply-chain / build integrity. Reproducible builds + signed/attested pipelines (SLSA provenance, Sigstore/cosign, in-toto) so no one tampers upstream or ships a poisoned clone through your own channel; publish build hashes. Also underpins enclave attestation. A poisoned update is worse than a reverse-engineered app. Cost LOW-MED. CI/CD.

**Tier 3 — targeted add-ons**

- Code virtualization (VMProtect/Themida) for a HANDFUL of native critical functions (license check, a key-derivation step, an integrity gate). Strong but orders-of-magnitude slower — reserve for tiny routines. Eventually defeated by symbolic devirtualizers; value is cost + per-build polymorphism. Buy it; don't build a custom VM.
- White-box crypto — LAST RESORT only for a key that MUST live in software with no hardware option (web/Electron). Assume it is extractable (DFA/DCA break standard white-boxes; no unbroken public design exists). Use only with rapid server-side key rotation + short lifetimes; never as sole protection for funds-bearing keys. Prefer a TEE.
- Forensic watermarking / per-user fingerprint. Embed a per-user invisible ID in each build so a leaked/cloned build traces to an account → targeted revocation. Piggybacks on per-user polymorphic builds. Cost MED. Collusion-resistant coding (Tardos) is overkill unless shipping many keyed builds.
- Licensing / activation (desktop). Online activation + device-locked tokens with server revocation (Keygen, Cryptolens). Key design: a MAX-OFFLINE window after which the client must revalidate (your chance to revoke). Situational — for a wallet, account entitlement + device binding + server authority usually matter more.

**Also cheap + high value (apply broadly)**

- API hardening beyond signing. Disable GraphQL/REST introspection in prod (but it's obscurity — the real control is persisted/allow-listed queries); cap query depth + cost (not just rate); field-level authz; decoy endpoints (double as honeytokens); rate-limit + tarpit automated clients; rotate contracts (ties to polymorphism).
- Stealthy / graduated responses. On tamper/clone detection, never crash at the check (teaches the attacker where to patch). Degrade quietly, feed FALSE data, or shadow-ban minutes later. Highest-leverage FREE change — makes automated bypass-testing slow and unreliable. (OWASP MASVS-RESILIENCE.)
- Obfuscate the defenses themselves so RASP/guards aren't the obvious patch target.
- Self-checking guard networks — lightweight stacked layer only. Generically defeated by the memory-split attack (self-hashing is not viable alone); use to raise effort, not as a keystone.

**Overkill for a solo team (buy, or skip)**

- Bespoke white-box AES/ECC; a hand-rolled custom VM; custom collusion-resistant watermarking; bespoke SGX enclaves. Prefer server-side authority + Nitro TEE instead.

**Crypto wallet / exchange — elevate (treat client as fully hostile)**

- Keys generated + stored non-extractably in Secure Enclave / StrongBox, biometric/PIN gated; seed never leaves secure hardware in plaintext; AES-256 at rest. Prefer MPC/TEE custody — put signing keys in a Nitro enclave.
- `FLAG_SECURE` (Android) + screen-capture/app-switcher blur (iOS) on every seed/key/PIN/balance screen; clear sensitive clipboard on a timer.
- Attestation + signing on every signing/withdrawal request (bound to the transaction), not just login.
- Fail closed + wipe local secrets on root/hook/tamper; never sign on a flagged device. Cert pinning + request signing on all price/broadcast endpoints; kill-switch ready.

**Build order (cheapest + highest impact first)**

- Move secrets + critical logic server-side; publish a thin shell. (free, biggest win)
- Strip source maps; minify; no debug symbols.
- TLS + certificate/public-key pinning (backup pin + rotation).
- Sign every API request (asymmetric, secure hardware) + timestamp + nonce; idempotency keys on money moves.
- Platform attestation, verified on the backend, bound to a live operation.
- Per-install device binding + server-side kill-switch/flags.
- Anti-AI obfuscation (FLA+BCF+opaque predicates) + stealthy responses.
- Polymorphic per-build hardening + rotating API contracts.
- …and 6 more points in this part of `SKILL.md`.

**Store + legal limits (don't get rejected or sued)**

- Apple (Guideline 2.5.19): obfuscation to HIDE features from App Review is banned; obfuscation for IP/tamper protection is fine — document features in review notes. No remote code that changes features (2.5.2); server config/flags OK.
- Google Play: obfuscation + hardening allowed; Play Integrity + Key Attestation expected for fintech.
- Chrome Web Store: obfuscated code prohibited (minify only); no remotely-hosted code.
- Anti-AI line: keep anti-agent measures to MISDIRECTION of your own binary's analysis (confuse the decompiler, feed false pseudocode). Do NOT embed payloads that execute on, exfiltrate from, or damage an analyst's machine — that's hack-back, legally risky (CFAA-type laws) and store-violating.

**Self-test — attack your own app**

- Before shipping, run REA / Ghidra / hermes-dec / MobSF / apktool / Frida against your own build. If you can extract a working secret, read business logic, or get a repackaged copy to talk to your server, the hardening failed — fix the server check first. Confirm a clone from last build no longer works against this build (polymorphism), and that a honeytoken fires. Goal: the attacker reads the shell but can never…

**Caveat to always state**

- Every client-side layer here is defeated somewhere in the literature (DFA/DCA on white-box; symbolic devirtualization of VMProtect/Themida; memory-split on self-checking; deobfuscation of CFF/opaque predicates). Only logic that never ships (server authority + TEE) truly can't be recreated. Against an AI agent, non-transferability (polymorphism), detection (behavior + honeytokens), and traceability (watermarks) beat…

</details>

## Files that come with it

Reference guides and scripts in the skill's folder. Claude reads or runs them only when the task needs them.

- [`references/clone-guard/README.md`](skills/bvt-stop-rea/references/clone-guard/README.md): BVT Clone Guard — drop-in kit

## Works well with

- <img src="../../docs/icons/bvt-mobile-threat-hardening.svg" width="20" alt=""> [**Threat Hardening**](../bvt-app-playbooks/skills/bvt-mobile-threat-hardening) (`bvt-mobile-threat-hardening`): Hardens crypto mobile and desktop apps against device-level compromise.
- <img src="../../docs/icons/bvt-shield-and-hack.svg" width="20" alt=""> [**BVT SHIELD &amp; HACK**](../bvt-shield-and-hack) (`bvt-shield-and-hack`): BVT SHIELD &amp; HACK protects websites and apps built with AI from hackers.
- <img src="../../docs/icons/bvt-app-checks.svg" width="20" alt=""> [**BVT app checks**](../bvt-security/skills/bvt-app-checks) (`bvt-app-checks`): Find risky settings in your own desktop, browser-extension and phone apps: Tauri 2 capabilities, Electron window settings, Chrome MV3 manifests…

## Tips and common mistakes

- Protect the server API as carefully as the app.
- Change build hardening settings with each release.
- Do the server move first. Obfuscation alone does not stop a determined copier.
- Test app speed after hardening; heavy obfuscation slows code down.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Will it slow my app?** Server checks add little. Heavy obfuscation can slow code, so the skill applies it only where needed.
- **Does it work for web apps?** Yes, with the limits of the browser; the server-authority rule matters most there.
- **Can any app be made uncopyable?** No. That is why the real logic moves to your server.
- **Is this the same as BVT SHIELD &amp; HACK?** No. STOP REA stops copying. SHIELD &amp; HACK stops break-ins.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool it uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
