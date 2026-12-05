#!/usr/bin/env node
// BVT SHIELD & HACK - prove you control a site before any test touches it.
// Usage:
//   node own.mjs init <host> [--env staging|production]   create a token and show where to publish it
//   node own.mjs verify <host>                             check the token (DNS TXT or well-known file)
//   node own.mjs check <url-or-host>                       exit 0 if testing is allowed
//   node own.mjs list
import { parseArgs } from './lib/common.mjs';
import { initHost, verifyHost, allowed, loadScope, hostOf, TXT_PREFIX, WELL_KNOWN } from './lib/scope.mjs';

const a = parseArgs(); const [cmd, target] = a._;
if (cmd === 'init' && target) {
  const h = initHost(target, { env: a.env === 'production' ? 'production' : 'staging' }); const host = hostOf(target);
  console.log(`Scope entry created for ${host} (${h.env}).\nPublish this token in ONE of these places, then run: node own.mjs verify ${host}\n`);
  console.log(`  A) DNS TXT record\n     name : _bvt-shield-and-hack.${host}\n     value: ${TXT_PREFIX}${h.token}\n`);
  console.log(`  B) A file on the site\n     URL  : https://${host}${WELL_KNOWN}\n     body : ${h.token}\n`);
  console.log('Only the real owner can do either, which is the point. Local addresses (localhost, 127.x, 192.168.x) need no proof.');
} else if (cmd === 'verify' && target) {
  const r = await verifyHost(target);
  if (r.ok) console.log(`VERIFIED ${hostOf(target)} by ${r.method}. Good for 30 days.`); else { console.error(`NOT VERIFIED: ${r.why}`); process.exit(2); }
} else if (cmd === 'check' && target) {
  const r = allowed(target); if (r.ok) console.log(`OK ${r.host} (${r.env})`); else { console.error(`NO: ${r.why}`); process.exit(2); }
} else if (cmd === 'list') {
  const s = loadScope(); for (const [h, v] of Object.entries(s.hosts)) console.log(`${h.padEnd(40)} ${v.env.padEnd(11)} ${v.verifiedAt ? 'verified ' + v.verifiedAt.slice(0, 10) + ' (' + v.method + ')' : 'NOT verified'}`);
  if (!Object.keys(s.hosts).length) console.log('No hosts in scope yet.');
} else { console.log('usage: own.mjs init|verify|check|list <host>'); process.exit(64); }
