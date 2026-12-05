#!/usr/bin/env node
// Test data for Firebase apps, on the LOCAL Firebase Emulator Suite only. It refuses any host that is not local.
//   node data.mjs status --project demo-app
//   node data.mjs clear  --project demo-app                 wipe emulator Firestore + Auth
//   node data.mjs seed seed.json --project demo-app         create test users and documents (see templates/seed-firebase.json)
import fs from 'node:fs';
import { parseArgs, redact, registerSecret } from '../lib/core.mjs';
import { value } from '../lib/flow.mjs';

const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];
const project = String(flags.project || process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT || '');
const fsHost = String(flags.firestore || process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080'); const authHost = String(flags.auth || process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099');
const OWNER = { Authorization: 'Bearer owner' }; // emulator-only admin token: skips security rules. It does nothing on real Firebase.

function localOnly(h) { const host = h.replace(/^https?:\/\//, '').split(':')[0]; if (!['127.0.0.1', 'localhost', '[::1]', '0.0.0.0'].includes(host)) throw new Error(`"${h}" is not a local emulator. This tool only talks to the Firebase Emulator Suite on this machine, never to a real project.`); return `http://${h.replace(/^https?:\/\//, '')}`; }
const call = async (url, init = {}) => { const r = await fetch(url, { ...init, headers: { 'content-type': 'application/json', ...(init.headers || {}) } }); const text = await r.text(); if (!r.ok) throw new Error(`${init.method || 'GET'} ${url} -> ${r.status} ${text.slice(0, 200)}`); return text ? JSON.parse(text) : {}; };
const up = async (h) => { try { await fetch(localOnly(h), { signal: AbortSignal.timeout(1500) }); return true; } catch { return false; } };

// plain JSON -> Firestore REST value
function enc(v) {
  if (v === null) return { nullValue: null }; if (typeof v === 'boolean') return { booleanValue: v }; if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (v && typeof v === 'object' && typeof v.$timestamp === 'string') return { timestampValue: v.$timestamp === 'now' ? new Date().toISOString() : v.$timestamp };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
}

try {
  if (!cmd || cmd === 'help' || flags.help) {
    console.log('Firebase Emulator test data (local only)\n\n  status --project <id>\n  clear  --project <id>            wipe Firestore and Auth in the emulator\n  seed <seed.json> --project <id>  create users and documents\n\nFlags: --firestore 127.0.0.1:8080  --auth 127.0.0.1:9099  (or FIRESTORE_EMULATOR_HOST / FIREBASE_AUTH_EMULATOR_HOST)\nStart the emulators in the app project first: firebase emulators:start');
    process.exit(0);
  }
  if (!project) throw new Error('Give the emulator project id with --project <id> (a "demo-..." id is safest: it can never touch a real project).');
  const F = localOnly(fsHost); const A = localOnly(authHost); const fsUp = await up(fsHost); const authUp = await up(authHost);
  if (cmd === 'status') { console.log(`Firestore emulator ${fsHost}: ${fsUp ? 'up' : 'not running'}\nAuth emulator ${authHost}: ${authUp ? 'up' : 'not running'}\nProject: ${project}`); process.exit(fsUp || authUp ? 0 : 1); }
  if (!fsUp && !authUp) throw new Error('No emulator is running. In the app project run: firebase emulators:start');

  if (cmd === 'clear' || (cmd === 'seed' && flags.clear)) {
    if (fsUp) await call(`${F}/emulator/v1/projects/${project}/databases/(default)/documents`, { method: 'DELETE' });
    if (authUp) await call(`${A}/emulator/v1/projects/${project}/accounts`, { method: 'DELETE' });
    console.log(`Cleared: ${[fsUp && 'Firestore', authUp && 'Auth'].filter(Boolean).join(' + ')} (project ${project}, emulator only).`);
    if (cmd === 'clear') process.exit(0);
  }

  if (cmd === 'seed') {
    if (!rest[1]) throw new Error('Usage: data.mjs seed <seed.json> --project <id> [--clear]');
    const seed = JSON.parse(fs.readFileSync(rest[1], 'utf8')); let users = 0; let docs = 0;
    for (const u of seed.users || []) {
      if (!authUp) throw new Error('The seed has users but the Auth emulator is not running.');
      const password = await value(u.password); registerSecret(password); const body = { email: u.email, password, emailVerified: u.emailVerified !== false }; if (u.uid) body.localId = u.uid; if (u.displayName) body.displayName = u.displayName;
      await call(`${A}/identitytoolkit.googleapis.com/v1/projects/${project}/accounts`, { method: 'POST', headers: OWNER, body: JSON.stringify(body) }); users++;
    }
    for (const [docPath, fields] of Object.entries(seed.firestore || {})) {
      if (!fsUp) throw new Error('The seed has documents but the Firestore emulator is not running.');
      if (docPath.split('/').length % 2) throw new Error(`"${docPath}" is not a document path (needs collection/doc pairs).`);
      await call(`${F}/v1/projects/${project}/databases/(default)/documents/${docPath}`, { method: 'PATCH', headers: OWNER, body: JSON.stringify({ fields: enc(fields).mapValue.fields }) }); docs++;
    }
    console.log(`Seeded ${users} user(s) and ${docs} document(s) into the emulator (project ${project}).`); process.exit(0);
  }
  throw new Error(`Unknown command "${cmd}". Run: node data.mjs help`);
} catch (e) { console.error(`[data] ${redact(e.message)}`); process.exit(2); }
