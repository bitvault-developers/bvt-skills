---
name: bvt-stop-rea
description: "Hardens your own apps against reverse-engineering and cloning, including AI-agent RE (REA-style): thin-shell + server authority/TEE, Clone Guard (attestation + signed requests), polymorphic per-build hardening, anti-AI obfuscation, behavioral clone detection, honeytokens, WASM core, watermarking. Use when building, shipping, or securing any app you own (web, Electron, React Native/Expo, Tauri, extension, native)."
---

# BVT STOP REA — make your apps hard to copy, and make copies useless

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-stop-rea` plugin in the BitVault bvt-skills repository on GitHub.

Use whenever building, shipping, or securing any app you own (web/React, Electron, React Native/Expo, Tauri, MV3 extension, native .exe).

## The one rule that matters (read first)

No app that runs on someone else's device can be made 100% impossible to copy. Everything that ships can be opened with enough effort. So never promise "uncrackable." The ceiling is ECONOMIC: raise the cost above the payoff, and make the clone useless.

What actually works: keep the real logic and secrets on YOUR server (ideally inside a hardware enclave) and ship a thin shell. A copy of the shell has nothing to run on. Everything else buys time and raises cost.

## The attacker is an AI agent (REA) — what that changes

REA runs a loop: decompile → understand (an LLM) → recreate. This flips the strategy. Against a human you hide code; against an automated agent your three strongest weapons are:

1. Non-transferability — make every build different (polymorphism), so a crack or clone from build N does not work on build N+1. This collapses the economics of automated attacks.
2. Detection — catch the clone when it runs (behavior + honeytokens), since you can't stop it being read.
3. Traceability — watermark each build so a leak points to one account.

Bonus: the "understand" step is an LLM, so control-flow obfuscation that explodes its reasoning is unusually effective (see Anti-AI obfuscation). Concealment alone is the weakest bet; non-transferability + detection are durable.

## Three outcomes, and how each is reached

1. Hard to read/recreate → obfuscation + bytecode + native/WASM + anti-AI tricks.
2. Detect tampering → integrity + RASP, with stealthy responses.
3. Clone won't work → Clone Guard + server authority + detection. This is the priority.

## Clone Guard — the core that kills copies

There is no magic data-type that makes code un-recreatable. The real mechanism: the genuine app holds a key it cannot hand over, signs every request, and proves it is genuine via attestation; your server refuses anything not correctly signed AND attested. A clone can produce neither, so it is refused at the server.

Four required pieces:

1. Server authority — logic, prices, validation, entitlements, secrets live server-side. Client renders + collects input only.
2. Request signing — sign every call with an ASYMMETRIC key generated inside Secure Enclave (iOS) / StrongBox (Android) / OS keystore — non-extractable. (A baked-in HMAC secret CAN be pulled from the binary — low-value web only.)
3. Attestation — Play Integrity (Android), App Attest/DeviceCheck (iOS). Server nonce → app returns signed verdict → server verifies it's a genuine unmodified build of YOUR app, bound to a live signed operation.
4. Kill-switch + device binding — per-install key bound to device+account; server-side flags disable a detected clone instantly with no app update.

Minimal server check:

```js
function verifyRequest(req) {
  const { sig, pubkey, ts, nonce, attestation } = req.headers;
  if (Math.abs(Date.now() - Number(ts)) > 5*60*1000) return deny('stale');
  if (usedNonces.has(nonce)) return deny('replay'); usedNonces.add(nonce);
  const body = canonical(req.method, req.path, sha256(req.rawBody), ts, nonce);
  if (!verifyAsymmetric(pubkey, body, sig)) return deny('bad signature');
  if (!pubkeyBoundToInstall(pubkey)) return deny('unknown install');
  if (!verifyAttestation(attestation, nonce, pubkey)) return deny('not genuine app');
  if (killSwitch.isBlocked(pubkey)) return deny('revoked');
  return allow();
}
```

Client: generate a non-extractable keypair in secure hardware on first run, register the public key, then sign method+path+bodyHash+ts+nonce on every call and attach the attestation token. Never store a private key in JS, localStorage, or the bundle. If you do ONE thing beyond the thin shell: asymmetric request signing + server verify — that alone breaks naive clones.

## Per-platform hardening (fundamentals — buys time)

- Web/React: minify (Terser/esbuild); never ship `.map`; `javascript-obfuscator` (control-flow flattening + string encryption + selfDefending). ~15-80% slower on obfuscated paths. Treat web code as readable — lean on the server + WASM.
- Electron: asar is not protection (`asar extract` opens it); enable asar integrity + fuses. Ship V8 bytecode (bytenode/electron-vite), but put real secrets in a native addon (N-API C/C++/Rust). Code-sign.
- React Native/Expo: Hermes bytecode (still disassemblable with hermes-dec/hbctool); move secret logic to native modules (JSI/TurboModules); ProGuard/R8 on Android; strip iOS symbols.
- Tauri: Rust is the vault — secrets/licensing/business rules in `#[tauri::command]`; webview `dist` is public (obfuscate, strict CSP, validate all IPC in Rust); OLLVM + `-Cstrip=symbols -Cdebuginfo=0`.
- MV3 extension: obfuscation is BANNED (minify only). Protect logic server-side + copyright/DMCA. No remotely-hosted code.
- Native (.exe): C/C++ → VMProtect/Themida; .NET → ConfuserEx/.NET Reactor (IL decompiles easily); Go → `garble -literals -tiny`; Rust → OLLVM + strip. UPX is compression, not protection.

## Anti-tamper / RASP

Verify own signing-cert hash, package/bundle ID, resource checksums at runtime. Detect debuggers + hooking (Frida/Xposed) with MANY scattered native redundant checks (a single JS check is hooked in seconds). Root/jailbreak/emulator detection (RootBeer, JailMonkey, or freeRASP by Talsec — free tier covers RN/Flutter/native, paid adds AppiCrypt + dynamic pinning; commercial for high value: Guardsquare DexGuard/iXGuard, Appdome, Promon, Digital.ai, Verimatrix). On tamper: never crash at the check line — respond stealthily (see Stealthy responses).

## ADVANCED HYBRID LAYERS (the upgrade)

Add in this order — highest protection per unit effort first.

### Tier 1 — do first

- Anti-AI obfuscation. Control-flow flattening (FLA) + bogus control flow (BCF) + opaque predicates, via OLLVM or Tigress, applied to native/Rust/WASM. Evidence: these collapsed the best LLM decompiler's success rate by ~90% (FLA) and ~78% (BCF) — the single best anti-AI primitive. For native targets add anti-decompiler tricks: junk-byte insertion (partial instructions to desync disassembly), overlapping/jump-into-mid-instruction, bogus jump tables, stack/CFG confusion that makes Ghidra emit wrong pseudocode. Cost LOW-MED. All platforms (via WASM on web).
- Polymorphic / moving-target. Make every build (ideally per-user) structurally unique: seed the obfuscator per build, randomize + relocate integrity checks, rotate keys, rotate API contracts/endpoints server-side. A clone or bypass from one build does not transfer to the next — THE counter to an automated attacker. Guardsquare/Promon/Appdome do this; home-grown = build-seed + server-coordinated contract rotation. Cost LOW-MED. All platforms.
- Behavioral / telemetry clone + bot detection. Catch clones by how they behave, even if they pass signing/attestation: device fingerprinting (e.g. FingerprintJS), velocity / impossible-travel / anomaly scoring, headless/instrumented-client detection, ML abuse scoring. Durable backstop — doesn't depend on client secrecy. Treat flags as RISK SIGNALS → step-up auth / payout holds, NOT hard blocks (avoid locking out real travelers/VPN users). Cost LOW-MED (server). All platforms.
- Honeytokens / canary secrets + decoy endpoints. Embed fake API keys/endpoints/credentials with no legitimate use; the backend alerts the instant anything uses them — by construction, someone extracted your build. Near-zero false positives; make tokens realistic so scanners don't flag them; salt per-user to tie extraction to an account. Add decoy endpoints (e.g. `/api/admin/sql`) that fire on probing. Cost LOW. All platforms. Best early-warning ROI.

### Tier 2 — high value, more effort

- WASM core for web/Electron/extension. Compile the few critical frontend routines to WebAssembly (shared Rust→WASM core reusable across web, extension, Tauri), then obfuscate/virtualize the WASM. Stronger than JS obfuscation — no readable source; secrets live in WASM linear memory (invisible to prototype traversal / content scripts). Limits: WASM still disassembles to WAT and debugs in DevTools; needs a JS glue layer that stays exposed; MV3 requires `wasm-unsafe-eval`, no remote code, service worker dies after ~30s idle (recompiles on wake). WASM protects LOGIC recovery, not bad crypto (Trust Wallet shipped a 32-bit-seeded PRNG in WASM — CVE-2023-31290, ~$30M at risk). Cost MED.
- Server-side TEE / confidential computing. The ultimate server authority: run secret logic + wallet signing keys inside AWS Nitro Enclaves (pragmatic default) / Intel SGX / AMD SEV, with remote attestation — KMS releases keys only to an enclave whose measurements match. Used by Fireblocks, Circle, Anchorage. Makes "recreate the behavior" impossible for logic that never ships. Caveat: SGX has a long side-channel history; Nitro has a cleaner model for non-specialists. Cost MED (Nitro)-HIGH (SGX). Server.
- Supply-chain / build integrity. Reproducible builds + signed/attested pipelines (SLSA provenance, Sigstore/cosign, in-toto) so no one tampers upstream or ships a poisoned clone through your own channel; publish build hashes. Also underpins enclave attestation. A poisoned update is worse than a reverse-engineered app. Cost LOW-MED. CI/CD.

### Tier 3 — targeted add-ons

- Code virtualization (VMProtect/Themida) for a HANDFUL of native critical functions (license check, a key-derivation step, an integrity gate). Strong but orders-of-magnitude slower — reserve for tiny routines. Eventually defeated by symbolic devirtualizers; value is cost + per-build polymorphism. Buy it; don't build a custom VM.
- White-box crypto — LAST RESORT only for a key that MUST live in software with no hardware option (web/Electron). Assume it is extractable (DFA/DCA break standard white-boxes; no unbroken public design exists). Use only with rapid server-side key rotation + short lifetimes; never as sole protection for funds-bearing keys. Prefer a TEE.
- Forensic watermarking / per-user fingerprint. Embed a per-user invisible ID in each build so a leaked/cloned build traces to an account → targeted revocation. Piggybacks on per-user polymorphic builds. Cost MED. Collusion-resistant coding (Tardos) is overkill unless shipping many keyed builds.
- Licensing / activation (desktop). Online activation + device-locked tokens with server revocation (Keygen, Cryptolens). Key design: a MAX-OFFLINE window after which the client must revalidate (your chance to revoke). Situational — for a wallet, account entitlement + device binding + server authority usually matter more.

### Also cheap + high value (apply broadly)

- API hardening beyond signing. Disable GraphQL/REST introspection in prod (but it's obscurity — the real control is persisted/allow-listed queries); cap query depth + cost (not just rate); field-level authz; decoy endpoints (double as honeytokens); rate-limit + tarpit automated clients; rotate contracts (ties to polymorphism).
- Stealthy / graduated responses. On tamper/clone detection, never crash at the check (teaches the attacker where to patch). Degrade quietly, feed FALSE data, or shadow-ban minutes later. Highest-leverage FREE change — makes automated bypass-testing slow and unreliable. (OWASP MASVS-RESILIENCE.)
- Obfuscate the defenses themselves so RASP/guards aren't the obvious patch target.
- Self-checking guard networks — lightweight stacked layer only. Generically defeated by the memory-split attack (self-hashing is not viable alone); use to raise effort, not as a keystone.

### Overkill for a solo team (buy, or skip)

Bespoke white-box AES/ECC; a hand-rolled custom VM; custom collusion-resistant watermarking; bespoke SGX enclaves. Prefer server-side authority + Nitro TEE instead.

## Crypto wallet / exchange — elevate (treat client as fully hostile)

- Keys generated + stored non-extractably in Secure Enclave / StrongBox, biometric/PIN gated; seed never leaves secure hardware in plaintext; AES-256 at rest. Prefer MPC/TEE custody — put signing keys in a Nitro enclave.
- `FLAG_SECURE` (Android) + screen-capture/app-switcher blur (iOS) on every seed/key/PIN/balance screen; clear sensitive clipboard on a timer.
- Attestation + signing on every signing/withdrawal request (bound to the transaction), not just login.
- Fail closed + wipe local secrets on root/hook/tamper; never sign on a flagged device. Cert pinning + request signing on all price/broadcast endpoints; kill-switch ready.

## Build order (cheapest + highest impact first)

1. Move secrets + critical logic server-side; publish a thin shell. (free, biggest win)
2. Strip source maps; minify; no debug symbols.
3. TLS + certificate/public-key pinning (backup pin + rotation).
4. Sign every API request (asymmetric, secure hardware) + timestamp + nonce; idempotency keys on money moves.
5. Platform attestation, verified on the backend, bound to a live operation.
6. Per-install device binding + server-side kill-switch/flags.
7. Anti-AI obfuscation (FLA+BCF+opaque predicates) + stealthy responses.
8. Polymorphic per-build hardening + rotating API contracts.
9. Behavioral/telemetry clone detection + honeytokens + decoy endpoints.
10. WASM-ize critical web/Electron/extension routines.
11. Move real secrets + signing into a TEE (Nitro) with attestation.
12. Supply-chain/build integrity (SLSA + Sigstore + reproducible builds + published hashes).
13. Targeted: code virtualization / watermarking / licensing as needed.
14. Legal layer — EULA anti-RE + anti-circumvention, copyright/DMCA takedowns ready.

## Store + legal limits (don't get rejected or sued)

- Apple (Guideline 2.5.19): obfuscation to HIDE features from App Review is banned; obfuscation for IP/tamper protection is fine — document features in review notes. No remote code that changes features (2.5.2); server config/flags OK.
- Google Play: obfuscation + hardening allowed; Play Integrity + Key Attestation expected for fintech.
- Chrome Web Store: obfuscated code prohibited (minify only); no remotely-hosted code.
- Anti-AI line: keep anti-agent measures to MISDIRECTION of your own binary's analysis (confuse the decompiler, feed false pseudocode). Do NOT embed payloads that execute on, exfiltrate from, or damage an analyst's machine — that's hack-back, legally risky (CFAA-type laws) and store-violating.

## Self-test — attack your own app

Before shipping, run REA / Ghidra / hermes-dec / MobSF / apktool / Frida against your own build. If you can extract a working secret, read business logic, or get a repackaged copy to talk to your server, the hardening failed — fix the server check first. Confirm a clone from last build no longer works against this build (polymorphism), and that a honeytoken fires. Goal: the attacker reads the shell but can never move value or reproduce behavior.

## Caveat to always state

Every client-side layer here is defeated somewhere in the literature (DFA/DCA on white-box; symbolic devirtualization of VMProtect/Themida; memory-split on self-checking; deobfuscation of CFF/opaque predicates). Only logic that never ships (server authority + TEE) truly can't be recreated. Against an AI agent, non-transferability (polymorphism), detection (behavior + honeytokens), and traceability (watermarks) beat concealment. Stacking advanced layers adds performance cost, false-positive risk, and build complexity — add incrementally, measure, use risk-scored graduated responses (step-up, not hard blocks), and keep the server-side layers as the backbone.