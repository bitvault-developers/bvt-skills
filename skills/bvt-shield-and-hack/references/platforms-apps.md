# Apps that ship to devices: Expo/React Native, Electron, Tauri, browser extensions

One rule covers all four: **anything shipped to a device can be opened and read.** No secret, no admin key, no "hidden" endpoint survives inside an app. The server decides everything that matters.

## Expo / React Native
- No API secrets in the bundle. Compiled JavaScript bytecode is reversible. `secret-scan.mjs --build` on the exported bundle, and `secret-scan.mjs --archive app.apk` (or `.ipa`, `.aab`) on the final package, the way an attacker would read it.
- Tokens in the platform keystore (Keychain / Keystore, e.g. expo-secure-store). It is for small values; do not put large blobs there. Never AsyncStorage for tokens.
- Sensitive backend calls require device attestation (App Attest, Play Integrity) checked on the server; pair with Firebase App Check if you use Firebase.
- Over-the-air updates are code-signed (EAS Update code signing). An unsigned update channel is a remote-control channel.
- Dev tooling: keep the React Native CLI at or above the must-patch floor and never expose the Metro dev server to a network (bind to 127.0.0.1).
- Deep links and universal links: validate every parameter; never perform an action or load a URL straight from a link.
- WebViews: no arbitrary URLs, JavaScript bridges limited to your own origin.
- Certificate pinning is optional and needs a rotation plan. Root/jailbreak detection only slows attackers; do not rely on it.
- Test your own build with MobSF and map results to OWASP MASVS. Keep store privacy declarations accurate.

## Electron
- Every window: `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, `webSecurity` left on. `config-audit.mjs` flags violations.
- A small preload script exposes a narrow API with `contextBridge`. Validate every IPC message and its sender in the main process.
- Strict CSP; load only local content or exact trusted origins; block navigation and new windows to anything else.
- Turn on Electron fuses, including ASAR integrity and "only load app from ASAR".
- Scan the packaged app: `secret-scan.mjs --archive app.asar`.
- Sign and notarise builds; sign updates and check the signature before install; serve updates over HTTPS from a host you control.
- Stay at or above the must-patch floor; Electron inherits browser-engine bugs, so update often.
- Custom protocol handlers and `shell.openExternal` only with allow-listed URLs.

## Tauri v2
- Capabilities are per window and least-privilege: grant specific commands with explicit scopes. `config-audit.mjs` flags broad ones (`shell:allow-execute`, wide `fs` scopes, remote access).
- Remote web content must not reach native commands. If it must, one exact HTTPS origin and the smallest command set.
- Set `app.security.csp`. Consider the isolation pattern for extra separation.
- Updater: public key set in config, private key kept offline, never in CI logs.
- Rust commands validate all input; treat the webview as untrusted.
- Stay at or above the must-patch floor for both the npm packages and the Rust crates.

## Browser extensions (Manifest V3)
- Smallest `permissions` and `host_permissions`; prefer `activeTab`. Avoid `<all_urls>`.
- No remote code. Extension CSP `script-src 'self'`.
- Content scripts treat page data as hostile. Background/service worker validates the sender and shape of every message. `externally_connectable` lists exact origins.
- No secrets in `chrome.storage`; it is readable by anyone with the profile. Scan the store upload: `secret-scan.mjs --archive extension.zip` (also `.crx`, `.xpi`).
- Wallet extensions: show decoded transactions, isolate key handling in the service worker or an offscreen document, never expose keys to content scripts, protect against page-injected provider spoofing.
- Publisher account: hardware-key 2FA and a separate email. Extension takeovers usually start by phishing the publisher.

## Reverse-engineering and cloning
If a dedicated anti-reverse-engineering or anti-cloning skill is installed, hand that part to it. Shield & Hack's position stays the same: obfuscation buys time; server-side authority is the control.
