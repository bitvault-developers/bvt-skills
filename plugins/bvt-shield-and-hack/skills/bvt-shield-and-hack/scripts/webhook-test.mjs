#!/usr/bin/env node
// BVT SHIELD & HACK - payment-webhook check for YOUR webhook endpoint on staging/local.
// A webhook is the message your payment provider sends to say "this order was paid". If your server
// believes that message without checking the provider's signature, anyone can send a fake one and get
// goods for free. This sends a made-up event (a) with no signature and (b) with a wrong signature.
// A careful server refuses both (HTTP 400/401/403). It never touches your payment provider.
// Usage: node webhook-test.mjs --url http://localhost:3000/api/webhooks/payment [--body '{"type":"payment.succeeded",...}']
// Use a made-up order ID. If the server accepts the event, undo whatever it marked as paid.
import crypto from 'node:crypto';
import { parseArgs, fetchT, finding, saveFindings, printFindings } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const a = parseArgs(); if (!a.url) { console.log('usage: webhook-test.mjs --url <webhook-endpoint> [--body json]'); process.exit(64); }
const scope = requireScope(String(a.url), { active: true }); const id = 'evt_shieldhack_' + crypto.randomBytes(6).toString('hex');
const body = a.body && a.body !== true ? String(a.body) : JSON.stringify({ id, type: 'payment.succeeded', event: 'payment.captured', created: Math.floor(Date.now() / 1000), data: { object: { id: 'pay_shieldhack_test', amount: 100, currency: 'inr', metadata: { orderId: 'shield-hack-test-order' } } } });
const base = { 'content-type': 'application/json', 'user-agent': 'bvt-shield-and-hack-webhook-test/1.0 (owner self-test)' };
const send = async extra => { try { const r = await fetchT(String(a.url), { method: 'POST', headers: { ...base, ...extra }, body, redirect: 'manual' }, 20000); await r.arrayBuffer(); return r.status; } catch (e) { return e.name; } };
const wrong = 'deadbeef'.repeat(8);
const none = await send({});
const bad = await send({ 'stripe-signature': `t=${Math.floor(Date.now() / 1000)},v1=${wrong}`, 'x-razorpay-signature': wrong, 'x-signature': wrong, 'x-hub-signature-256': 'sha256=' + wrong, 'svix-signature': 'v1,' + wrong, 'svix-id': id, 'svix-timestamp': String(Math.floor(Date.now() / 1000)) });
const acc = s => typeof s === 'number' && s >= 200 && s < 300; const out = [];
if (acc(none) || acc(bad)) out.push(finding({ rule: 'pay/webhook-accepts-unsigned', area: 'Payments', tool: 'webhook-test', severity: 'critical', status: 'confirmed', title: 'The payment webhook accepts fake events: anyone could mark orders as paid', url: String(a.url), key: String(a.url),
  evidence: `no signature -> HTTP ${none}; wrong signature -> HTTP ${bad}`, fix: 'Verify the provider\'s signature on the RAW request body with the webhook secret before doing anything, reject old timestamps, and store event IDs so repeats are ignored (see fix-recipes.md #8). Then undo anything this test marked as paid.', refs: ['control 14', 'step 19', 'CWE-345'] }));
if (!a['no-save']) saveFindings('webhook-test:' + a.url, out.map(f => ({ ...f, tool: 'webhook-test:' + a.url })), process.cwd(), { tested: ['Payments:webhook-signature'] });
console.log(`${acc(none) ? 'FAIL ' : 'PASS '} event with no signature -> ${none}`); console.log(`${acc(bad) ? 'FAIL ' : 'PASS '} event with a wrong signature -> ${bad}`);
if (none === 404 || none === 405) console.log('note: 404/405 may mean the URL or method is wrong, not that the check works. Confirm the path.');
console.log(`target: ${scope.host} (${scope.env})`); if (out.length) printFindings(out);
process.exit(out.length ? 1 : 0);
