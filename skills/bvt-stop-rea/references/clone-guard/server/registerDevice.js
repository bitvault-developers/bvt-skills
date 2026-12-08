// registerDevice.js — first-run enrolment. The app proves it's genuine
// (attestation) and hands over its PUBLIC key. We store the public key only if
// attestation passes. After this, the matching private key (locked in the
// device's secure hardware) is what signs every request.
//
// A clone can reach this endpoint, but it cannot pass attestation, so its key is
// never stored — and an unstored key is rejected by verifyRequest.

const { verifyAttestation } = require('./attestation');
const { saveInstall, getInstall } = require('./store');

// Issue a one-time nonce for the app to bind its attestation to.
// GET /device/nonce  ->  { nonce }
const pendingNonces = new Map(); // nonce -> expiresAt
function issueNonce(_req, res) {
  const nonce = require('crypto').randomBytes(24).toString('base64url');
  pendingNonces.set(nonce, Date.now() + 5 * 60 * 1000);
  res.json({ nonce });
}

// POST /device/register
// body: { pubkey (base64 SPKI), platform, attestation (token), nonce, accountId }
async function registerDevice(req, res) {
  try {
    const { pubkey, platform, attestation, nonce, accountId } = req.body || {};
    if (!pubkey || !platform || !nonce) {
      return res.status(400).json({ error: 'missing fields' });
    }

    // nonce must be one we issued and still valid
    const exp = pendingNonces.get(nonce);
    if (!exp || exp < Date.now()) {
      return res.status(400).json({ error: 'bad or expired nonce' });
    }
    pendingNonces.delete(nonce);

    // the heart of it: is this a genuine, unmodified build of our app?
    const att = await verifyAttestation({ platform, token: attestation, nonce, pubkeyB64: pubkey });
    if (!att.ok) {
      // Likely a clone, a repackage, or a tampered build. Store nothing.
      return res.status(403).json({ error: 'attestation failed', reason: att.reason });
    }

    // one account should not quietly register unlimited devices — cap / review here
    if (await getInstall(pubkey)) {
      return res.json({ ok: true, note: 'already enrolled' });
    }

    await saveInstall({ pubkeyB64: pubkey, accountId: accountId || null, platform });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: 'register failed' });
  }
}

module.exports = { registerDevice, issueNonce };
