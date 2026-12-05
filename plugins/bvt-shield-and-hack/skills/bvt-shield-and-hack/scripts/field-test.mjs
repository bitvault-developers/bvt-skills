#!/usr/bin/env node
// BVT SHIELD & HACK - "extra field" test for YOUR endpoints. A common AI-written mistake: the server saves
// whatever fields the browser sends, so a user can add  role: "admin"  or  price: 0  to a normal request.
// This sends your normal request plus a few fields a user should never control, as a TEST user, and checks
// whether the server rejected them, ignored them, or accepted them.
// It changes data for that test user, so: staging/local only, ownership proof required.
// Usage: node field-test.mjs --url http://localhost:3000/api/profile --method PATCH --body '{"name":"Test"}' --header "Authorization: Bearer $TOKEN_A"
//        [--fields '{"role":"admin","credits":999999}']   your own list of forbidden fields
import { parseArgs, fetchT, finding, saveFindings, printFindings } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const a = parseArgs(); if (!a.url) { console.log('usage: field-test.mjs --url <endpoint> [--method POST] --body json [--header "Name: value"] [--fields json]'); process.exit(64); }
const scope = requireScope(String(a.url), { active: true }); const method = String(a.method || 'POST').toUpperCase();
let base; try { base = JSON.parse(a.body && a.body !== true ? String(a.body) : '{}'); } catch { console.error('--body must be JSON'); process.exit(2); }
const mark = 'hs' + Math.random().toString(36).slice(2, 8);
const extra = a.fields && a.fields !== true ? JSON.parse(String(a.fields)) : { role: 'admin', isAdmin: true, is_admin: true, admin: true, verified: true, emailVerified: true, price: 0, amount: 0, balance: 987654321, credits: 987654321, plan: 'enterprise', userId: mark, user_id: mark, ownerId: mark, tenantId: mark, permissions: ['*'] };
const headers = { 'content-type': 'application/json', 'user-agent': 'bvt-shield-and-hack-field-test/1.0 (owner self-test)' };
if (a.header && a.header !== true) { const raw = String(a.header).replace(/\$\{?([A-Z0-9_]+)\}?/g, (_, k) => process.env[k] ?? ''); const i = raw.indexOf(':'); if (i > 0) headers[raw.slice(0, i).trim().toLowerCase()] = raw.slice(i + 1).trim(); }
const send = async body => { const r = await fetchT(String(a.url), { method, headers, body: JSON.stringify(body), redirect: 'manual' }, 15000); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* not json */ } return { status: r.status, j, t }; };
const flat = (o, out = {}) => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, out); else out[k] = v; } return out; };

const normal = await send(base);
if (normal.status < 200 || normal.status >= 300) { console.error(`The normal request failed (HTTP ${normal.status}). Fix the URL, body or token first so the test means something.`); process.exit(2); }
const before = flat(normal.j || {}); const probe = await send({ ...base, ...extra }); const after = flat(probe.j || {});
const out = []; let verdict;
if (probe.status === 400 || probe.status === 422) verdict = `PASS  the server rejected the request with unknown fields (HTTP ${probe.status}). This is the strongest behaviour.`;
else if (probe.status >= 200 && probe.status < 300) {
  const took = Object.entries(extra).filter(([k, v]) => k in after && JSON.stringify(after[k]) === JSON.stringify(v) && JSON.stringify(before[k]) !== JSON.stringify(v)).map(([k]) => k);
  if (took.length) { verdict = `FAIL  the server accepted field(s) a user should not control: ${took.join(', ')}`;
    out.push(finding({ rule: 'input/mass-assignment', area: 'Inputs', tool: 'field-test', severity: 'high', status: 'confirmed', title: `Users can set protected fields by adding them to a request: ${took.join(', ')}`, url: String(a.url), key: String(a.url),
      evidence: `${method} with extra fields -> HTTP ${probe.status}; the reply showed ${took.map(k => `${k}=${JSON.stringify(extra[k])}`).join(', ')}`, fix: 'Validate with a schema that lists the allowed fields and rejects everything else (see fix-recipes.md #4). Set role, price, owner and balance only in server code. Then reset this test user.', refs: ['control 6', 'control 26', 'control 59', 'API3', 'CWE-915'] })); }
  else verdict = `OK?   the server answered ${probe.status} and the reply does not show the extra fields. They were probably ignored. Check the test user's record in the database to be sure, and prefer rejecting unknown fields.`;
} else verdict = `?     unexpected HTTP ${probe.status} for the request with extra fields; look at the server log.`;
if (!a['no-save']) saveFindings('field-test:' + a.url, out.map(f => ({ ...f, tool: 'field-test:' + a.url })), process.cwd(), { tested: ['Inputs:extra-fields'] });
console.log(verdict); console.log(`target: ${scope.host} (${scope.env}); fields tried: ${Object.keys(extra).join(', ')}`);
if (out.length) printFindings(out);
process.exit(out.length ? 1 : 0);
