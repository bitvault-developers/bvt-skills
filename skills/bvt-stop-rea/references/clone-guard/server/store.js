// store.js — where Clone Guard keeps state.
//
// This demo keeps everything in memory, so it resets on restart and does NOT
// work across multiple server instances. For production, replace the body of
// each function with Redis / Postgres. The function shapes stay the same.

const installs = new Map();   // pubkeyB64 -> { accountId, platform, enrolledAt, blocked }
const usedNonces = new Map(); // nonce -> expiresAt (ms)

// ---- installs (device binding) ----------------------------------------------

async function saveInstall({ pubkeyB64, accountId, platform }) {
  installs.set(pubkeyB64, {
    accountId, platform, enrolledAt: Date.now(), blocked: false,
  });
}

async function getInstall(pubkeyB64) {
  return installs.get(pubkeyB64) || null;
}

async function isBlocked(pubkeyB64) {
  const i = installs.get(pubkeyB64);
  return !i || i.blocked === true;
}

// Remote kill-switch: call this to disable a detected clone/compromised install.
async function blockInstall(pubkeyB64) {
  const i = installs.get(pubkeyB64);
  if (i) i.blocked = true;
}

// ---- nonce replay cache -----------------------------------------------------

// Returns true if the nonce is fresh (and records it). False if already seen.
async function consumeNonce(nonce, ttlMs) {
  const now = Date.now();
  // cheap sweep of expired nonces
  if (usedNonces.size > 10000) {
    for (const [n, exp] of usedNonces) if (exp < now) usedNonces.delete(n);
  }
  if (usedNonces.has(nonce)) return false;
  usedNonces.set(nonce, now + ttlMs);
  return true;
}

module.exports = {
  saveInstall, getInstall, isBlocked, blockInstall, consumeNonce,
};
