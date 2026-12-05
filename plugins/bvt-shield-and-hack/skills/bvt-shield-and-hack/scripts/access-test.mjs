#!/usr/bin/env node
// BVT SHIELD & HACK - two-user access test. The #1 real failure in AI-built apps is "user B can read
// user A's data". A policy that EXISTS is not proof; this test is. It uses two test accounts YOU
// created, on your own staging/local app, and checks each private object from three seats:
// the owner (must work), the other user (must be refused), and a logged-out visitor (must be refused).
// Usage: node access-test.mjs access.config.json [--json]
// Config (see assets/access.config.example.json):
// { "baseUrl": "http://localhost:3000",
//   "users": { "A": { "headers": { "Authorization": "Bearer $TOKEN_A" } }, "B": { "headers": { "Cookie": "$COOKIE_B" } } },
//   "checks": [ { "name": "read an order", "owner": "A", "method": "GET", "path": "/api/orders/ORDER_ID_OF_A" },
//               { "name": "admin page", "owner": "none", "method": "GET", "path": "/api/admin/users" } ],
//   "deny": [401, 403, 404], "allowWrites": false }
// "$NAME" values are read from environment variables so tokens never sit in the file.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { parseArgs, fetchT, finding, saveFindings, printFindings } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const args = parseArgs(); const cfgPath = args._[0];
if (!cfgPath) { console.log('usage: access-test.mjs <config.json>'); process.exit(64); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const scope = requireScope(cfg.baseUrl, { active: true });
const deny = cfg.deny || [401, 403, 404];
const env = v => typeof v === 'string' ? v.replace(/\$\{?([A-Z0-9_]+)\}?/g, (_, n) => { if (process.env[n] == null) { console.error(`missing environment variable ${n}`); process.exit(2); } return process.env[n]; }) : v;
const hdrs = u => Object.fromEntries(Object.entries(cfg.users?.[u]?.headers || {}).map(([k, v]) => [k, env(v)]));
const sha = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);

async function call(check, as) {
  const headers = { 'user-agent': 'bvt-shield-and-hack-access-test/1.0 (owner self-test)', ...(as ? hdrs(as) : {}) };
  let body; if (check.body != null) { body = typeof check.body === 'string' ? check.body : JSON.stringify(check.body); headers['content-type'] = headers['content-type'] || 'application/json'; }
  const r = await fetchT(new URL(check.path, cfg.baseUrl).href, { method: check.method || 'GET', headers, body, redirect: 'manual' }, 15000);
  const t = await r.text(); return { status: r.status, len: t.length, hash: sha(t), login: r.status >= 300 && r.status < 400 };
}

const out = []; const rows = [];
for (const c of cfg.checks || []) {
  const method = (c.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && !cfg.allowWrites) { rows.push({ name: c.name, skip: 'write check skipped (set "allowWrites": true on a staging copy to include it)' }); continue; }
  const others = Object.keys(cfg.users || {}).filter(u => u !== c.owner);
  let own = null;
  try {
    if (c.owner && c.owner !== 'none') { own = await call(c, c.owner); if (own.status < 200 || own.status >= 300) { rows.push({ name: c.name, skip: `owner ${c.owner} got ${own.status}: fix the check (wrong ID or expired token) so the test means something` }); continue; } }
    const seats = [...others.map(u => [u, `user ${u}`]), [null, 'logged-out visitor']];
    for (const [u, label] of seats) {
      const r = await call(c, u); const refused = deny.includes(r.status) || r.login;
      const same = own && r.hash === own.hash && r.len > 0;
      rows.push({ name: c.name, seat: label, status: r.status, ok: refused });
      if (!refused && r.status >= 200 && r.status < 300) out.push(finding({
        rule: 'access/cross-user', area: 'Data', tool: 'access-test', severity: 'critical', status: 'confirmed',
        title: `${label} can ${method === 'GET' ? 'read' : 'change'} something that belongs to ${c.owner === 'none' ? 'admins only' : 'user ' + c.owner}: ${c.name}`,
        url: cfg.baseUrl, key: c.name + label, evidence: `${method} ${c.path} as ${label} -> HTTP ${r.status}${same ? ' with the SAME response the owner gets' : ` (${r.len} bytes)`}. Response bodies are not stored.`,
        fix: 'Check ownership on the server for every object (and enable/repair RLS or Security Rules). Then re-run this test: it must show 401/403/404 for everyone except the owner.', refs: ['control 3', 'control 57', 'control 58', 'OWASP A01:2025', 'API1', 'CWE-639'] }));
    }
  } catch (e) { rows.push({ name: c.name, skip: 'request failed: ' + e.message }); }
}
const toolId = 'access-test:' + scope.host;
if (!args['no-save']) saveFindings(toolId, out.map(f => ({ ...f, tool: toolId })), process.cwd(), { tested: ['Data:two-user-access'] });
for (const r of rows) console.log(r.skip ? `SKIP  ${r.name}: ${r.skip}` : `${r.ok ? 'PASS ' : 'FAIL '} ${r.name}  [${r.seat}] -> ${r.status}`);
console.log(`\n${rows.filter(r => r.ok === false).length} failed, ${rows.filter(r => r.ok).length} passed, ${rows.filter(r => r.skip).length} skipped (target: ${scope.host}, ${scope.env})`);
if (args.json) console.log(JSON.stringify(out, null, 2)); else if (out.length) printFindings(out);
process.exit(out.length ? 1 : 0);
