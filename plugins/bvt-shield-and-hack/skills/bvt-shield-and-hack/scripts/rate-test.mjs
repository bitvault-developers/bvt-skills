#!/usr/bin/env node
// BVT SHIELD & HACK - rate-limit check for YOUR sensitive endpoints (login, OTP, password reset, AI routes).
// Sends a small burst (default 30, hard cap 60) and expects the server to answer 429 or lock out.
// This is a functional check, not a load test. Staging/local only, ownership proof required.
// Usage: node rate-test.mjs --url http://localhost:3000/api/login --method POST --body '{"email":"test@example.com","password":"wrong"}' [--n 30]
import { parseArgs, fetchT, finding, saveFindings, printFindings } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const a = parseArgs(); if (!a.url) { console.log('usage: rate-test.mjs --url <endpoint> [--method POST] [--body json] [--n 30]'); process.exit(64); }
const scope = requireScope(String(a.url), { active: true });
const n = Math.min(60, Math.max(5, parseInt(a.n || '30', 10))); const method = String(a.method || 'POST').toUpperCase();
const headers = { 'user-agent': 'bvt-shield-and-hack-rate-test/1.0 (owner self-test)' }; if (a.body) headers['content-type'] = 'application/json';
const codes = {}; let limitedAt = 0;
for (let i = 1; i <= n; i++) {
  try { const r = await fetchT(String(a.url), { method, headers, body: a.body ? String(a.body) : undefined, redirect: 'manual' }, 10000); await r.arrayBuffer();
    codes[r.status] = (codes[r.status] || 0) + 1; if ((r.status === 429 || r.status === 423 || r.headers.get('retry-after')) && !limitedAt) { limitedAt = i; break; } }
  catch (e) { codes[e.name] = (codes[e.name] || 0) + 1; }
}
const out = [];
if (!limitedAt) out.push(finding({ rule: 'rate/no-limit', area: 'Network', tool: 'rate-test', severity: 'high', status: 'confirmed', title: `No rate limit seen after ${n} rapid requests`, url: String(a.url), key: String(a.url),
  evidence: `status codes: ${JSON.stringify(codes)}`, fix: 'Add per-IP and per-account limits (for example 5 tries per minute on login/OTP/reset, stricter on AI routes) at the edge and in the app.', refs: ['step 12', 'control 11', 'API4', 'CWE-307'] }));
if (!a['no-save']) saveFindings('rate-test:' + a.url, out.map(f => ({ ...f, tool: 'rate-test:' + a.url })), process.cwd(), { tested: ['Network:rate-limit'] });
console.log(limitedAt ? `PASS  limited at request ${limitedAt} (${scope.host})` : `FAIL  no limit in ${n} requests (${scope.host})`); console.log('codes:', JSON.stringify(codes));
if (out.length) printFindings(out);
process.exit(out.length ? 1 : 0);
