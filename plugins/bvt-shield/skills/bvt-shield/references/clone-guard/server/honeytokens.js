// honeytokens.js — bait. Embed these fake keys / endpoints in your client build.
// They have NO legitimate use, so if the server ever sees one used, it means
// someone extracted or cloned your build. Near-zero false positives: the alert
// IS the breach.
//
// Tip: make the fake values LOOK real (right length/prefix) so secret-scanners
// don't flag them as obvious bait. Optionally salt one per user build so a hit
// also tells you WHICH build/account leaked (ties into watermarking).

// Fake credentials/paths to scatter in the client. None of these are real.
const HONEYTOKENS = {
  apiKeys: [
    'bvt_live_sk_7Kd92... (fake — looks like a real secret key)',
  ],
  // decoy endpoints: no real feature lives here; touching them = probing.
  endpoints: ['/api/admin/sql', '/api/internal/keys', '/api/v1/debug/dump'],
};

// Fires your alert. Wire to Slack/Telegram/email/PagerDuty + log the identity.
async function alertHoneytokenHit(info) {
  console.error('[HONEYTOKEN HIT] extracted/cloned build in use:', info);
  // TODO: send to your real alert channel, and (optional) auto-block the install:
  //   const { blockInstall } = require('./store'); await blockInstall(info.pubkey);
}

// Express middleware: catch any request to a decoy endpoint or using a fake key.
function honeytokenTrap(req, res, next) {
  const path = req.originalUrl.split('?')[0];
  if (HONEYTOKENS.endpoints.includes(path)) {
    alertHoneytokenHit({ type: 'decoy-endpoint', path, ip: req.ip,
      ua: req.get('user-agent'), pubkey: req.get('x-bvt-pubkey') });
    // respond like a normal-but-empty endpoint — don't reveal it's a trap
    return res.status(404).json({ error: 'not found' });
  }
  const auth = req.get('authorization') || '';
  if (HONEYTOKENS.apiKeys.some(k => auth.includes(k.split(' ')[0]))) {
    alertHoneytokenHit({ type: 'fake-key', ip: req.ip, ua: req.get('user-agent') });
    return res.status(403).json({ error: 'forbidden' });
  }
  next();
}

module.exports = { HONEYTOKENS, honeytokenTrap, alertHoneytokenHit };
