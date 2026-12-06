# BVT Clone Guard — drop-in kit

This is the working core of **BVT STOP REA**: the part that makes a cloned app
useless. A copy of your app can show your screens, but it can't talk to your
server, because every request must be **signed by a key the clone can't copy**
and must come from a **genuine, unmodified build** (attestation). Your server
rejects everything else.

## How it works (simple words)

1. On first run, the real app makes a **keypair inside secure hardware**
   (phone Secure Enclave / StrongBox, or the browser's non-extractable key).
   The private key can never be read out — not even by the app itself.
2. The app proves it's genuine (attestation) and **registers its public key**
   with your server. The server stores the public key only if attestation passes.
3. From then on, **every request is signed** with that hidden key. The server
   checks the signature, the time window, a one-time nonce (anti-replay), that
   the key is a known install, that attestation still holds, and that the install
   isn't on the kill-list.
4. A clone has no valid key and can't pass attestation, so step 2 and step 3
   both fail. The clone is a dead shell.

```
first run:   app --(attestation + public key)--> POST /device/register  --> stored
every call:  app --(signed request + nonce)-----> your API (verifyRequest) --> allow/deny
clone:       no hidden key, no attestation -------> rejected at the server
```

## Files

- `server/verifyRequest.js` — Express middleware. Put it in front of every
  protected route.
- `server/registerDevice.js` — the first-run enrolment endpoint (attestation-gated).
- `server/attestation.js` — verify Play Integrity (Android) / App Attest (iOS).
  Interface + exactly which libraries to call. Fill with your keys.
- `server/store.js` — where installs, used nonces, and the kill-list live.
  In-memory demo; swap for Redis/Postgres in production (one function each).
- `server/honeytokens.js` — fake keys/endpoints that alert the instant a clone
  or extracted build uses them.
- `client/cloneGuard.web.js` — WebCrypto version. Works in **web React and the
  MV3 extension** as-is.
- `client/cloneGuard.rn.js` — React Native / Expo adapter (uses secure-hardware
  keys + native attestation). Same public API as the web file.
- `tauri/clone_guard.rs` — Rust-side signing for the Tauri desktop app.

## Wire it in (3 steps)

1. **Server:** mount the two endpoints + middleware.
   ```js
   const express = require('express');
   const { registerDevice } = require('./server/registerDevice');
   const { verifyRequest } = require('./server/verifyRequest');
   const { honeytokenTrap } = require('./server/honeytokens');

   const app = express();
   app.use(express.json({ verify: (req, _res, buf) => { req.rawBody = buf; } })); // raw body for signing
   app.use(honeytokenTrap);                 // catch clones using fake keys
   app.post('/device/register', registerDevice);
   app.use('/api', verifyRequest);          // everything under /api is now protected
   ```

2. **Client (web / extension):** call once on startup, then use `guardedFetch`.
   ```js
   import { ensureEnrolled, guardedFetch } from './client/cloneGuard.web.js';
   await ensureEnrolled();                        // first run: keygen + attest + register
   const r = await guardedFetch('/api/balance');  // every call is signed automatically
   ```

3. **Fill the real secrets:** set `ATTESTATION` config in `server/attestation.js`
   (Google Play Integrity + Apple App Attest), and move the stores in
   `server/store.js` to Redis/DB. Until you do, attestation runs in `allow-dev`
   mode so you can test signing first.

## Important

- This kit is the **Clone Guard** layer only. It assumes the big rule from the
  skill: real logic, prices, and secrets live on the **server** (or a TEE), and
  the app is a thin shell. Signing protects the door; keep the valuables behind it.
- Run `REA` / `Ghidra` / `mitmproxy` against your own build after wiring this in.
  You should be able to read the shell but never produce a request the server
  accepts.
- Never ship an app that signs with a key stored in plain JS, localStorage, or
  the bundle. The whole point is the key living in secure hardware.
