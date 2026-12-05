#!/usr/bin/env node
// BVT SHIELD & HACK - find every door into the app (routes, API handlers, Server Actions, cloud functions, tables),
// note which ones show no login/permission check in their file, and write starting files for the
// threat model and the two-user access test.
// Usage: node routes.mjs [dir]            print the inventory
//        node routes.mjs [dir] --write    also write .shieldhack/routes.json, threatmodel.md and access.config.json (never overwrites)
// The "check seen?" column is a hint from reading one file. A shared wrapper elsewhere may protect a route:
// the two-user test is the proof, not this table.
import fs from 'node:fs';
import path from 'node:path';
import { walk, readSmall, parseArgs, stateDir, STATE_DIR } from './lib/common.mjs';

const args = parseArgs(); const root = path.resolve(args._[0] || '.'); const rel = f => path.relative(root, f).split(path.sep).join('/');
const AUTH = /auth\(|getUser|getSession|currentUser|verifySession|requireUser|requireAuth|requireRole|getServerSession|supabase\.auth|verifyIdToken|clerk|withAuth|isAuthenticated|passport\.authenticate|Depends\(\s*get_current|login_required|permission_required|@jwt_required|authorize\(|ensureLoggedIn|protect\b|authMiddleware|x-api-key|authorization/i;
const SIG = /constructEvent|verifySignature|validateWebhookSignature|createHmac|timingSafeEqual|svix/i;
const routes = []; const add = r => routes.push(r);
const nextPath = p => '/' + p.split('/').filter(s => s && !/^\(.*\)$/.test(s) && !s.startsWith('@')).map(s => s.replace(/^\[\[?\.\.\.(.+?)\]?\]$/, ':$1*').replace(/^\[(.+)\]$/, ':$1')).join('/');

for (const f of walk(root)) {
  const r = rel(f); if (!/\.(m?[jt]sx?|cjs|py)$/.test(r) || /(^|\/)(tests?|__tests__|e2e|fixtures)\//.test(r) || /\.(test|spec)\./.test(r)) continue;
  const t = readSmall(f, 1_500_000); if (!t) continue; const authSeen = AUTH.test(t); const sig = SIG.test(t); let m;
  // Next.js app router
  if ((m = r.match(/^(?:src\/)?app\/(.*?)\/?route\.[jt]sx?$/))) { const methods = [...t.matchAll(/export\s+(?:async\s+)?(?:function|const)\s+(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/g)].map(x => x[1]);
    for (const meth of methods.length ? methods : ['ANY']) add({ kind: 'route', method: meth, path: nextPath(m[1]), file: r, authSeen, sig }); continue; }
  // Next.js pages API
  if ((m = r.match(/^(?:src\/)?pages\/(api\/.*?)\.[jt]sx?$/))) { add({ kind: 'route', method: 'ANY', path: nextPath(m[1].replace(/\/index$/, '')), file: r, authSeen, sig }); continue; }
  // Server Actions
  if (/^\s*['"]use server['"]/m.test(t)) for (const x of t.matchAll(/export\s+(?:async\s+)?function\s+(\w+)|export\s+const\s+(\w+)\s*=\s*async/g)) add({ kind: 'server-action', method: 'POST', path: `action:${x[1] || x[2]}`, file: r, authSeen, sig });
  // Express / Fastify / Hono / Koa style
  // (a check counts only if it is on the route's own line, or applied to everything with .use(...))
  const globalUse = /\.use\(\s*(?:['"`][^'"`]*['"`]\s*,\s*)?[^)]*(?:auth|protect|session|jwt|passport|requireUser|verify)/i.test(t);
  for (const x of t.matchAll(/\b(?:app|router|server|api|routes?|r|v\d+)\.(get|post|put|patch|delete|all)\(\s*['"`]([^'"`]+)['"`]([^\n]*)/g)) if (x[2].startsWith('/')) add({ kind: 'route', method: x[1].toUpperCase().replace('ALL', 'ANY'), path: x[2], file: r, authSeen: globalUse || AUTH.test(x[3]), sig });
  // FastAPI / Flask
  for (const x of t.matchAll(/@(?:app|router|bp|api|blueprint)\.(get|post|put|patch|delete|route)\(\s*['"]([^'"]+)['"]/g)) add({ kind: 'route', method: x[1] === 'route' ? 'ANY' : x[1].toUpperCase(), path: x[2].replace(/<(?:\w+:)?(\w+)>/g, ':$1').replace(/\{(\w+)\}/g, ':$1'), file: r, authSeen: AUTH.test(t.slice(Math.max(0, x.index - 200), x.index + 700)), sig });
  // Firebase / cloud functions
  for (const x of t.matchAll(/export\s+const\s+(\w+)\s*=\s*(?:functions\.https\.)?(onRequest|onCall)\b/g)) add({ kind: 'cloud-function', method: x[2] === 'onCall' ? 'CALL' : 'ANY', path: `function:${x[1]}`, file: r, authSeen: authSeen || /request\.auth|context\.auth/.test(t), sig });
  // Supabase edge functions
  if ((m = r.match(/^supabase\/functions\/([^/_][^/]*)\/index\.[jt]s$/))) add({ kind: 'edge-function', method: 'ANY', path: `/functions/v1/${m[1]}`, file: r, authSeen, sig });
}
// tables (object types that need per-user rules)
const tables = new Set(); for (const d of ['supabase/migrations', 'migrations', 'prisma', 'db', 'sql']) { const dd = path.join(root, d); if (!fs.existsSync(dd)) continue;
  for (const f of walk(dd)) { const t = readSmall(f) || ''; for (const x of t.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:"?public"?\.)?"?([a-z0-9_]+)"?/gi)) tables.add(x[1].toLowerCase()); for (const x of t.matchAll(/^model\s+(\w+)\s*\{/gm)) tables.add(x[1]); } }
let deps = {}; try { const j = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')); deps = { ...j.dependencies, ...j.devDependencies }; } catch { /* */ }
const stores = [['@supabase/supabase-js', 'Supabase'], ['firebase', 'Firebase'], ['firebase-admin', 'Firebase (admin)'], ['prisma', 'SQL database (Prisma)'], ['@prisma/client', 'SQL database (Prisma)'], ['pg', 'Postgres'], ['mongoose', 'MongoDB'], ['redis', 'Redis'], ['ioredis', 'Redis'], ['stripe', 'Stripe (payments)'], ['razorpay', 'Razorpay (payments)'], ['openai', 'AI model provider'], ['@anthropic-ai/sdk', 'AI model provider'], ['ethers', 'Blockchain RPC'], ['viem', 'Blockchain RPC'], ['nodemailer', 'Email'], ['twilio', 'SMS']].filter(([d]) => deps[d]).map(([, n]) => n);
const uniqStores = [...new Set(stores)];

const isAdmin = r => /admin|internal|staff|manage|backoffice/i.test(r.path); const isHook = r => /webhook|callback|ipn/i.test(r.path + r.file);
const write = r => ['POST', 'PUT', 'PATCH', 'DELETE', 'ANY', 'CALL'].includes(r.method);
const risk = r => isHook(r) ? (r.sig ? 'webhook (signature seen)' : 'WEBHOOK: no signature check seen') : !r.authSeen ? (write(r) || isAdmin(r) ? 'NO CHECK SEEN (changes data or admin)' : 'no check seen (may be public on purpose)') : 'check seen';
routes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
console.log(`${routes.length} entry point(s), ${tables.size} table/model(s), outside services: ${uniqStores.join(', ') || 'none detected'}\n`);
for (const r of routes) console.log(`${r.method.padEnd(6)} ${r.path.padEnd(42)} ${risk(r).padEnd(40)} ${r.file}`);
const open = routes.filter(r => risk(r).startsWith('NO CHECK') || risk(r).startsWith('WEBHOOK'));
console.log(`\n${open.length} need a close look first. The two-user test is the proof.`);

if (args.write) {
  const d = stateDir(root); fs.writeFileSync(path.join(d, 'routes.json'), JSON.stringify({ at: new Date().toISOString(), routes, tables: [...tables], stores: uniqStores }, null, 2));
  const tm = path.join(d, 'threatmodel.md');
  if (!fs.existsSync(tm)) { const groups = { 'Public pages / APIs': routes.filter(r => !isAdmin(r) && !isHook(r)).length, 'Admin routes': routes.filter(isAdmin).length, 'Webhooks': routes.filter(isHook).length };
    const L = ['# Threat model', '', `Drafted ${new Date().toISOString().slice(0, 10)} from the code. Fill the blanks with the owner.`, '', '## 1. What the app does, who uses it, what it holds', '', '- Purpose: ____', '- Users and roles: ____', '- Money handled: ____', '- Personal data held: ____', '- Countries of users: ____', '', '## 2. Data flow', '', '```mermaid', 'flowchart LR', '  U[Visitor / user browser or app] -->|internet: untrusted| E[Edge / host]', '  E --> A[App server code]'];
    Object.entries(groups).forEach(([g, n], i) => { if (n) L.push(`  A --- G${i}["${g}: ${n}"]`); });
    uniqStores.forEach((s, i) => L.push(`  A -->|server-side keys| S${i}[("${s}")]`)); if (tables.size) L.push(`  A --> T[("Tables: ${[...tables].slice(0, 8).join(', ')}${tables.size > 8 ? ', ...' : ''}")]`);
    L.push('```', '', 'Trust boundaries: (1) internet → app: everything from the browser is untrusted; (2) app → database: the database must also enforce per-user rules; (3) app → outside services: keys stay server-side; (4) outside services → app: webhooks must be signature-checked.', '',
      '## 3. Entry points', '', '| Method | Path | Check seen in file? | File |', '|---|---|---|---|', ...routes.map(r => `| ${r.method} | \`${r.path}\` | ${risk(r)} | ${r.file} |`), '',
      '## 4. The five worst things that could happen', '', '| # | Bad outcome | How it could happen | Control that stops it | Test that proves it |', '|---|---|---|---|---|', '| 1 | One user reads or changes another user\'s data | missing ownership check / open database rule | per-object ownership check + RLS/rules | access-test.mjs |', '| 2 | Secret keys leak | key in bundle, repo or logs | server-only secrets, scans | secret-scan.mjs --build --history |', '| 3 | Money created or spent twice | price from browser, unsigned webhook, race | server price, signed webhook, atomic update | race-test.mjs + tamper test |', '| 4 | ____ | ____ | ____ | ____ |', '| 5 | ____ | ____ | ____ | ____ |', '',
      '## 5. Tier', '', '- [ ] Essential  - [ ] Strong (users + money)  - [ ] Maximum (fintech / crypto / exchange)', '');
    fs.writeFileSync(tm, L.join('\n')); console.log(`wrote ${STATE_DIR}/threatmodel.md`); } else console.log(`${STATE_DIR}/threatmodel.md exists, left as is`);
  const ac = path.join(d, 'access.config.json');
  if (!fs.existsSync(ac)) { const checks = [];
    for (const r of routes.filter(r => r.kind === 'route' && /:\w+/.test(r.path) && (r.method === 'GET' || r.method === 'ANY')).slice(0, 40)) checks.push({ name: `read ${r.path}`, owner: 'A', method: 'GET', path: r.path.replace(/:(\w+)\*?/g, 'REPLACE_WITH_$1_OF_USER_A') });
    for (const r of routes.filter(r => r.kind === 'route' && isAdmin(r) && (r.method === 'GET' || r.method === 'ANY')).slice(0, 20)) checks.push({ name: `admin only: ${r.path}`, owner: 'none', method: 'GET', path: r.path.replace(/:(\w+)\*?/g, '1') });
    fs.writeFileSync(ac, JSON.stringify({ baseUrl: 'http://localhost:3000', users: { A: { headers: { Authorization: 'Bearer $TOKEN_A' } }, B: { headers: { Authorization: 'Bearer $TOKEN_B' } } }, checks, deny: [401, 403, 404], allowWrites: false }, null, 2));
    console.log(`wrote ${STATE_DIR}/access.config.json with ${checks.length} check(s): replace the REPLACE_... parts with real IDs owned by test user A`); } else console.log(`${STATE_DIR}/access.config.json exists, left as is`);
}
