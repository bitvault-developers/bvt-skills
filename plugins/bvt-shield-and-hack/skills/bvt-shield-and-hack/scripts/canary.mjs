#!/usr/bin/env node
// BVT SHIELD & HACK - decoy alarms ("canaries"). A decoy is something no honest visitor ever touches,
// so any touch means someone is poking around. This tool keeps your list of decoys and prints the small
// piece of code to add. log-scan.mjs reads the same list automatically.
//   node canary.mjs add-path /admin-old            a decoy web address
//   node canary.mjs add-token                      a decoy "key" to plant in a file nobody should read
//   node canary.mjs list
//   node canary.mjs snippet [next|express]         code for the decoy address
// Never place a decoy where a real customer or a search engine would land: do not link to it, and do not
// list it in robots.txt (that would advertise it).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { stateDir, STATE_DIR, parseArgs } from './lib/common.mjs';

const args = parseArgs(); const [cmd, val] = args._; const file = path.join(stateDir(process.cwd()), 'canaries.json');
let db = { paths: [], tokens: [] }; try { db = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* new */ }
const save = () => fs.writeFileSync(file, JSON.stringify(db, null, 2));
const NEXT = p => `// app${p}/route.ts  -  decoy address. Nothing links here. Any request is suspicious.
export async function GET(req: Request) { return hit(req); }
export async function POST(req: Request) { return hit(req); }
function hit(req: Request) {
  // One structured log line your alerting can match on. Do not log request bodies.
  console.warn(JSON.stringify({ alert: 'CANARY_HIT', path: '${p}', ip: req.headers.get('x-forwarded-for') ?? 'unknown', ua: req.headers.get('user-agent') ?? '', at: new Date().toISOString() }));
  // Optional: also notify yourself, e.g. await fetch(process.env.ALERT_WEBHOOK_URL!, { method: 'POST', body: '...' })
  return new Response('Not found', { status: 404 });   // look like nothing is here
}`;
const EXPRESS = p => `// decoy address. Nothing links here. Any request is suspicious.
app.all('${p}', (req, res) => {
  console.warn(JSON.stringify({ alert: 'CANARY_HIT', path: '${p}', ip: req.ip, ua: req.get('user-agent') || '', at: new Date().toISOString() }));
  res.status(404).send('Not found');
});`;

if (cmd === 'add-path' && val) { const p = val.startsWith('/') ? val : '/' + val; if (!db.paths.includes(p)) db.paths.push(p); save();
  console.log(`Decoy address saved: ${p}\n\nAdd this to your app (Next.js shown; "canary.mjs snippet express" for Express):\n\n${NEXT(p)}\n\nThen: 1) deploy  2) open ${p} once yourself  3) confirm the alert reaches you  4) run log-scan.mjs on your logs; it now watches this path.`); }
else if (cmd === 'add-token') { const tok = 'canary_' + crypto.randomBytes(18).toString('hex'); db.tokens.push({ token: tok, added: new Date().toISOString(), note: args.note && args.note !== true ? String(args.note) : '' }); save();
  console.log(`Decoy value created:\n\n  ${tok}\n\nPlant it where only an intruder would look, for example as  OLD_ADMIN_API_KEY=${tok}  in a decoy config file that no code reads,\nor as the API key of a fake "admin" row in the database. Then make your API reject it AND raise an alert whenever it is presented.\nlog-scan.mjs flags any log line that contains it. It is not a real key for any provider.`); }
else if (cmd === 'list') { console.log(`Decoy addresses: ${db.paths.join(', ') || 'none'}\nDecoy values: ${db.tokens.length}${db.tokens.map(t => `\n  ${t.token.slice(0, 14)}... added ${t.added.slice(0, 10)} ${t.note}`).join('')}\nStored in ${STATE_DIR}/canaries.json (keep this file private).`); }
else if (cmd === 'snippet') { const p = db.paths[0] || '/admin-old'; console.log(val === 'express' ? EXPRESS(p) : NEXT(p)); }
else { console.log('usage: canary.mjs add-path </decoy> | add-token [--note text] | list | snippet [next|express]'); process.exit(64); }
