// verifyRequest.js — Express middleware that runs on every protected request.
// It rejects anything that isn't your genuine, enrolled, non-replayed app.
//
// Checks, in order:
//   1. timestamp is inside a tight window      (blocks old captured requests)
//   2. nonce is one-time                       (blocks replay inside the window)
//   3. signature is valid for the sent pubkey  (clone can't sign — key is in secure hw)
//   4. that pubkey is an enrolled install      (clone's self-made key was never stored)
//   5. install is not on the kill-list         (remote kill-switch)
// Attestation is enforced at enrolment (registerDevice); re-attest here too for
// high-value actions (see note at the bottom).

const crypto = require('crypto');
const { getInstall, isBlocked, consumeNonce } = require('./store');

const WINDOW_MS = 5 * 60 * 1000; // accept requests at most 5 minutes old

function canonical(method, path, bodyBuf, ts, nonce) {
  const bodyHash = crypto.createHash('sha256').update(bodyBuf || Buffer.alloc(0)).digest('base64');
  return [method.toUpperCase(), path, bodyHash, ts, nonce].join('\n');
}

// Reject quietly. Do NOT tell the attacker exactly which check failed in prod —
// log the detail, return a flat 401. (Stealthy response: see skill.)
function deny(res, detail) {
  if (process.env.NODE_ENV !== 'production') console.warn('[clone-guard] deny:', detail);
  return res.status(401).json({ error: 'unauthorized' });
}

async function verifyRequest(req, res, next) {
  try {
    const sig    = req.get('x-bvt-sig');
    const pubB64  = req.get('x-bvt-pubkey');
    const ts      = req.get('x-bvt-ts');
    const nonce   = req.get('x-bvt-nonce');

    if (!sig || !pubB64 || !ts || !nonce) return deny(res, 'missing headers');

    // 1. time window
    const skew = Math.abs(Date.now() - Number(ts));
    if (!Number.isFinite(skew) || skew > WINDOW_MS) return deny(res, 'stale timestamp');

    // 2. one-time nonce
    if (!(await consumeNonce(nonce, WINDOW_MS))) return deny(res, 'replayed nonce');

    // 3. signature over the canonical request, using the raw body captured by
    //    express.json({ verify }). dsaEncoding 'ieee-p1363' matches WebCrypto's
    //    raw (r||s) signature output.
    let pubKey;
    try {
      pubKey = crypto.createPublicKey({
        key: Buffer.from(pubB64, 'base64'), format: 'der', type: 'spki',
      });
    } catch { return deny(res, 'bad pubkey'); }

    const data = Buffer.from(canonical(req.method, req.originalUrl.split('?')[0], req.rawBody, ts, nonce));
    const ok = crypto.verify(
      'sha256', data,
      { key: pubKey, dsaEncoding: 'ieee-p1363' },
      Buffer.from(sig, 'base64'),
    );
    if (!ok) return deny(res, 'bad signature');

    // 4. is this key an enrolled install? (a clone's self-generated key is not)
    const install = await getInstall(pubB64);
    if (!install) return deny(res, 'unknown install');

    // 5. remote kill-switch
    if (await isBlocked(pubB64)) return deny(res, 'blocked install');

    req.bvtInstall = install; // hand account/platform to downstream handlers
    return next();
  } catch (e) {
    return deny(res, 'verify error: ' + e.message);
  }
}

module.exports = { verifyRequest, canonical };

// NOTE — high-value actions (withdrawals, key export, settings changes):
// don't rely on enrolment-time attestation alone. Require a FRESH attestation
// token bound to the specific action, and verify it here before allowing:
//
//   const att = await verifyAttestation({ platform: install.platform,
//     token: req.get('x-bvt-attestation'), nonce, pubkeyB64: pubB64 });
//   if (!att.ok) return deny(res, 'reattest failed');
//
// For a wallet: fail closed. Never sign/withdraw on a request that can't re-attest.
