// cloneGuard.web.js — client half for WEB (React) and the MV3 EXTENSION.
//
// Uses the browser's WebCrypto to make a NON-EXTRACTABLE ECDSA P-256 private
// key. The key is stored in IndexedDB as a CryptoKey object — the raw bytes can
// never be read out, not even by this code. Only the public key is exported and
// registered with your server. Every request is then signed with the hidden key.
//
// NOTE: the open web has no hardware attestation, so web is lower-trust than
// mobile — pair this with the behavioral-detection + honeytoken layers. On a
// phone, use cloneGuard.rn.js instead (real secure-hardware key + attestation).

const DB = 'bvt_guard', STORE = 'keys', KEY_ID = 'signing';

function idb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function idbGet(k) {
  const db = await idb();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, 'readonly').objectStore(STORE).get(k);
    t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error);
  });
}
async function idbPut(k, v) {
  const db = await idb();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, 'readwrite').objectStore(STORE).put(v, k);
    t.onsuccess = () => res(); t.onerror = () => rej(t.error);
  });
}

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));

async function getOrCreateKey() {
  let kp = await idbGet(KEY_ID);
  if (!kp) {
    // extractable = false  ->  private key can never be exported. This is the point.
    kp = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify'],
    );
    await idbPut(KEY_ID, kp); // CryptoKeyPair stays non-extractable in IndexedDB
  }
  return kp;
}

async function publicKeyB64(kp) {
  const spki = await crypto.subtle.exportKey('spki', kp.publicKey);
  return b64(spki);
}

// First run: make key, (attest), register public key with the server.
async function ensureEnrolled({ accountId } = {}) {
  if (localStorage.getItem('bvt_enrolled') === '1') return;
  const kp = await getOrCreateKey();
  const pubkey = await publicKeyB64(kp);

  const { nonce } = await (await fetch('/device/nonce')).json();

  // Web has no App Attest / Play Integrity. Leave attestation null; the server
  // treats web as lower-trust. (On RN this is a real integrity token.)
  const attestation = null;

  const r = await fetch('/device/register', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pubkey, platform: 'web', attestation, nonce, accountId }),
  });
  if (!r.ok) throw new Error('enrol failed');
  localStorage.setItem('bvt_enrolled', '1');
}

// Drop-in replacement for fetch(): signs the request so the server accepts it.
async function guardedFetch(path, opts = {}) {
  const kp = await getOrCreateKey();
  const pubkey = await publicKeyB64(kp);
  const method = (opts.method || 'GET').toUpperCase();
  const bodyStr = opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : '';
  const ts = String(Date.now());
  const nonce = b64(crypto.getRandomValues(new Uint8Array(18)));

  const bodyHash = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bodyStr)));
  const canonical = [method, path.split('?')[0], bodyHash, ts, nonce].join('\n');
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, kp.privateKey, new TextEncoder().encode(canonical),
  );

  const headers = {
    ...(opts.headers || {}),
    'x-bvt-pubkey': pubkey,
    'x-bvt-sig': b64(sig),       // raw r||s — server uses dsaEncoding 'ieee-p1363'
    'x-bvt-ts': ts,
    'x-bvt-nonce': nonce,
  };
  if (bodyStr && !headers['content-type']) headers['content-type'] = 'application/json';
  return fetch(path, { ...opts, method, body: bodyStr || undefined, headers });
}

export { ensureEnrolled, guardedFetch };
