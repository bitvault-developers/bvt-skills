// cloneGuard.rn.js — client half for React Native / Expo (iOS + Android).
// Same public API as the web file: ensureEnrolled() + guardedFetch().
//
// The difference that matters: on a phone the signing key lives in REAL secure
// hardware (Secure Enclave / StrongBox), and you attach a REAL attestation token
// (Apple App Attest / Google Play Integrity). That's what makes mobile clones
// fail hard — the key is non-extractable at the silicon level and the build is
// proven genuine.
//
// Libraries to install (pick per your setup):
//   - Secure-hardware keys + signing:
//       react-native-keychain  (accessControl: BIOMETRY/DEVICE_PASSCODE, Secure Enclave)
//       or a small native module using SecKeyCreateRandomKey (iOS) /
//       KeyStore "StrongBox" (Android) to generate an EC P-256 key and sign.
//   - Attestation:
//       iOS  -> expo-app-integrity / DeviceCheck App Attest
//       Android -> react-native-play-integrity / Google Play Integrity
//
// Below is the shape to implement against those modules. The server side is
// identical to the web flow (register pubkey, then sign every request).

import { Platform } from 'react-native';
// import * as SecureKey from './native/secureKey';   // your native keygen+sign
// import * as Integrity from './native/integrity';    // your attestation module

const b64 = (bytes) => global.btoa
  ? btoa(String.fromCharCode(...bytes))
  : Buffer.from(bytes).toString('base64');

// --- implement these three against your native modules -----------------------

async function getPublicKeyB64() {
  // Create the key once in Secure Enclave / StrongBox if missing, return SPKI b64.
  // return SecureKey.getOrCreatePublicKeySpkiB64({ requireBiometry: false });
  throw new Error('wire SecureKey.getOrCreatePublicKeySpkiB64');
}

async function signB64(canonicalString) {
  // Sign with the hardware key. Return raw r||s (P-1363) base64 to match the server.
  // return SecureKey.signP1363B64(canonicalString);
  throw new Error('wire SecureKey.signP1363B64');
}

async function getAttestationToken(nonce) {
  // iOS: App Attest assertion/attestation bound to `nonce`.
  // Android: Play Integrity token with `nonce` as the requestHash.
  // return Platform.OS === 'ios'
  //   ? Integrity.appAttest(nonce)
  //   : Integrity.playIntegrity(nonce);
  throw new Error('wire Integrity attestation');
}

// --- same flow as web --------------------------------------------------------

async function ensureEnrolled({ baseUrl = '', accountId } = {}) {
  const pubkey = await getPublicKeyB64();
  const { nonce } = await (await fetch(baseUrl + '/device/nonce')).json();
  const attestation = await getAttestationToken(nonce);

  const r = await fetch(baseUrl + '/device/register', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      pubkey, platform: Platform.OS === 'ios' ? 'ios' : 'android',
      attestation, nonce, accountId,
    }),
  });
  if (!r.ok) throw new Error('enrol failed: ' + (await r.text()));
}

async function sha256B64(str) {
  // use expo-crypto or a RN sha256; placeholder:
  // return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, str, { encoding: 'base64' });
  throw new Error('wire a sha256 (expo-crypto)');
}

async function guardedFetch(path, opts = {}, { baseUrl = '', highValue = false } = {}) {
  const pubkey = await getPublicKeyB64();
  const method = (opts.method || 'GET').toUpperCase();
  const bodyStr = opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : '';
  const ts = String(Date.now());
  const nonce = b64(globalThis.crypto?.getRandomValues?.(new Uint8Array(18)) || randomBytes(18));

  const bodyHash = await sha256B64(bodyStr);
  const canonical = [method, path.split('?')[0], bodyHash, ts, nonce].join('\n');
  const sig = await signB64(canonical);

  const headers = {
    ...(opts.headers || {}),
    'x-bvt-pubkey': pubkey, 'x-bvt-sig': sig, 'x-bvt-ts': ts, 'x-bvt-nonce': nonce,
  };
  // high-value actions (withdrawals): attach a fresh attestation bound to this call
  if (highValue) headers['x-bvt-attestation'] = await getAttestationToken(nonce);
  if (bodyStr && !headers['content-type']) headers['content-type'] = 'application/json';

  return fetch(baseUrl + path, { ...opts, method, body: bodyStr || undefined, headers });
}

function randomBytes(n) { const a = new Uint8Array(n); for (let i=0;i<n;i++) a[i]=Math.floor(Math.random()*256); return a; }

export { ensureEnrolled, guardedFetch };
