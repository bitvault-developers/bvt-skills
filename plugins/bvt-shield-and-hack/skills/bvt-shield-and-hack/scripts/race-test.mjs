#!/usr/bin/env node
// BVT SHIELD & HACK - race-condition check for YOUR money endpoints (withdraw, transfer, redeem coupon, place order).
// Sends the SAME request several times at the same instant with ONE test account and counts how many succeed.
// If a coupon can be redeemed once, exactly one request should succeed. More than that means the server
// checks and updates in two separate steps, and real users can double-spend.
// Staging/local only, test account only, ownership proof required. Hard cap: 30 requests.
// Usage: node race-test.mjs --url http://localhost:3000/api/redeem --body '{"code":"TEST10"}' --header "Authorization: Bearer $TOKEN_A" [--n 15] [--expect 1]
// After it runs, ALSO look at the ledger/balance in your database: that is the real proof.
import { parseArgs, fetchT, finding, saveFindings, printFindings } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const a = parseArgs(); if (!a.url) { console.log('usage: race-test.mjs --url <endpoint> [--method POST] [--body json] [--header "Name: value"] [--n 15] [--expect 1]'); process.exit(64); }
const scope = requireScope(String(a.url), { active: true });
const n = Math.min(30, Math.max(2, parseInt(a.n || '15', 10))); const expect = Math.max(0, parseInt(a.expect ?? '1', 10)); const method = String(a.method || 'POST').toUpperCase();
const headers = { 'user-agent': 'bvt-shield-and-hack-race-test/1.0 (owner self-test)' }; if (a.body) headers['content-type'] = 'application/json';
if (a.header && a.header !== true) { const raw = String(a.header).replace(/\$\{?([A-Z0-9_]+)\}?/g, (_, k) => process.env[k] ?? ''); const i = raw.indexOf(':'); if (i > 0) headers[raw.slice(0, i).trim().toLowerCase()] = raw.slice(i + 1).trim(); }
// Build every request first, then release them together.
const fire = () => fetchT(String(a.url), { method, headers, body: a.body ? String(a.body) : undefined, redirect: 'manual' }, 20000).then(async r => { await r.arrayBuffer(); return r.status; }).catch(e => e.name);
const results = await Promise.all(Array.from({ length: n }, fire));
const codes = {}; for (const c of results) codes[c] = (codes[c] || 0) + 1;
const ok = results.filter(c => typeof c === 'number' && c >= 200 && c < 300).length;
const out = [];
if (ok > expect) out.push(finding({ rule: 'race/multi-success', area: 'Payments', tool: 'race-test', severity: 'high', status: 'confirmed', title: `${ok} of ${n} identical simultaneous requests succeeded (expected at most ${expect})`, url: String(a.url), key: String(a.url),
  evidence: `status codes: ${JSON.stringify(codes)}. Check the balance/ledger: if the effect happened ${ok} times, this is a double-spend.`,
  fix: 'Make check-and-update one atomic step: a database transaction with a row lock or a conditional update (UPDATE ... WHERE balance >= amount / WHERE redeemed = false), plus an idempotency key per request.', refs: ['control 27', 'control 60', 'API6', 'CWE-362'] }));
if (!a['no-save']) saveFindings('race-test:' + a.url, out.map(f => ({ ...f, tool: 'race-test:' + a.url })), process.cwd(), { tested: ['Payments:race-condition'] });
console.log(`${ok > expect ? 'FAIL ' : 'PASS '} ${ok} succeeded of ${n} sent at once (expected <= ${expect}) on ${scope.host}`); console.log('codes:', JSON.stringify(codes));
console.log('Now check the database: the balance, stock or coupon must have changed exactly as many times as allowed.');
if (out.length) printFindings(out);
process.exit(out.length ? 1 : 0);
