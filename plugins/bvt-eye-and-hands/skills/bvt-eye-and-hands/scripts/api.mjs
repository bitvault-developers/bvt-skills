#!/usr/bin/env node
// API check from an OpenAPI 3 file: call each endpoint, check status and response shape. Read-only (GET) by default.
//   node api.mjs check openapi.json --base http://localhost:4000 [--bearer TOKEN_ENV] [--state login.json] [--anon-check]
//   node api.mjs codify openapi.json tests/api.spec.ts
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { parseArgs, loadPlaywright, assertAllowed, outDir, writeReport, writeStatus, redact, registerSecret, slug, logRun, resolvePkg } from '../lib/core.mjs';
import { q } from '../lib/flow.mjs';

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];

function help() {
  console.log(`API check from an OpenAPI 3 JSON file

  node api.mjs check <openapi.json|.yaml | url> [--base <url>]   call the endpoints and check them
  node api.mjs codify <openapi.json> <out.spec.ts>          write a @playwright/test API spec
  node api.mjs learn <recording.har> [--out openapi.json]   draft an OpenAPI file from recorded traffic (hands.mjs --har)

Flags for check:
  --base <url>         API base URL (default: first "servers" entry in the file)
  --bearer <ENV_NAME>  send "Authorization: Bearer <value of that env var>" (test account token)
  --state <file>       send the cookies of a saved login
  --param id=1,slug=a  values for {path} and required query parameters that have no example in the file
  --anon-check         call every protected endpoint again WITHOUT login; it must answer 401 or 403
  --write              also call POST/PUT/PATCH/DELETE. Only for a local or staging API with test data
  --only /orders       only paths that contain this text        --slow 2000   warn above this many ms
Exit code: 0 = pass, 1 = problems found, 2 = could not run.`);
}

const deref = (spec, s, depth = 0) => { while (s && s.$ref && depth++ < 20) { s = String(s.$ref).replace(/^#\//, '').split('/').reduce((o, k) => (o ? o[k.replace(/~1/g, '/').replace(/~0/g, '~')] : undefined), spec); } return s; };
const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);

function validate(spec, schema, v, at, errs, depth = 0) {
  schema = deref(spec, schema); if (!schema || depth > 14 || errs.length >= 15) return;
  const types = Array.isArray(schema.type) ? schema.type : schema.type ? [schema.type] : [];
  if (v === null) { if (!schema.nullable && types.length && !types.includes('null')) errs.push(`${at}: is null`); return; }
  for (const sub of schema.allOf || []) validate(spec, sub, v, at, errs, depth + 1);
  const alts = schema.oneOf || schema.anyOf; if (alts && !alts.some((sub) => { const e = []; validate(spec, sub, v, at, e, depth + 1); return e.length === 0; })) errs.push(`${at}: matches none of the allowed shapes`);
  if (schema.enum && !schema.enum.includes(v)) errs.push(`${at}: "${String(v).slice(0, 30)}" is not one of ${JSON.stringify(schema.enum).slice(0, 80)}`);
  const k = kind(v); if (types.length && !types.some((t) => t === k || (t === 'number' && k === 'integer'))) { errs.push(`${at}: expected ${types.join('|')}, got ${k}`); return; }
  if (k === 'object') { for (const r of schema.required || []) if (!(r in v)) errs.push(`${at}.${r}: missing`); for (const [p, sub] of Object.entries(schema.properties || {})) if (p in v) validate(spec, sub, v[p], `${at}.${p}`, errs, depth + 1); }
  if (k === 'array' && schema.items) v.slice(0, 20).forEach((x, i) => validate(spec, schema.items, x, `${at}[${i}]`, errs, depth + 1));
}

function sample(spec, schema, depth = 0) {
  schema = deref(spec, schema); if (!schema || depth > 6) return null;
  if (schema.example !== undefined) return schema.example; if (schema.default !== undefined) return schema.default; if (schema.enum) return schema.enum[0];
  const t = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  if (t === 'object' || schema.properties) return Object.fromEntries(Object.entries(schema.properties || {}).filter(([k]) => (schema.required || []).includes(k)).map(([k, s]) => [k, sample(spec, s, depth + 1)]));
  if (t === 'array') return []; if (t === 'integer' || t === 'number') return 1; if (t === 'boolean') return true; return 'test';
}

function operations(spec, params) {
  const ops = [];
  for (const [p, item] of Object.entries(spec.paths || {})) for (const m of METHODS) {
    const op = item[m]; if (!op) continue; const all = [...(item.parameters || []), ...(op.parameters || [])].map((x) => deref(spec, x)); let url = p; const query = {}; let skip = null;
    const pick = (x) => params[x.name] ?? x.example ?? deref(spec, x.schema)?.example ?? deref(spec, x.schema)?.default ?? deref(spec, x.schema)?.enum?.[0] ?? (x.examples ? Object.values(x.examples)[0]?.value : undefined);
    for (const x of all) {
      const v = pick(x);
      if (x.in === 'path') { if (v === undefined) skip = `no value for {${x.name}} (add --param ${x.name}=...)`; else url = url.replace(`{${x.name}}`, encodeURIComponent(v)); }
      else if (x.in === 'query' && v !== undefined && (x.required || params[x.name] !== undefined)) query[x.name] = String(v);
      else if (x.in === 'query' && x.required) skip = `no value for required query "${x.name}" (add --param ${x.name}=...)`;
    }
    const success = Object.keys(op.responses || {}).filter((c) => /^2/.test(c));
    ops.push({ method: m.toUpperCase(), path: p, url, query, skip, op, success, secured: (op.security ?? spec.security ?? []).length > 0, id: op.operationId || `${m.toUpperCase()} ${p}` });
  }
  return ops;
}

// ---------- learn: recorded traffic -> draft OpenAPI ----------
function infer(v) {
  if (v === null) return { nullable: true }; if (Array.isArray(v)) return { type: 'array', items: v.slice(0, 20).map(infer).reduce((a, b) => merge(a, b), undefined) || {} };
  if (typeof v === 'object') return { type: 'object', required: Object.keys(v), properties: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, infer(x)])) };
  if (typeof v === 'number') return { type: Number.isInteger(v) ? 'integer' : 'number' }; return { type: typeof v === 'boolean' ? 'boolean' : 'string' };
}
function merge(a, b) {
  if (!a) return b; if (!b) return a; const nullable = a.nullable || b.nullable ? { nullable: true } : {};
  if (!a.type) return { ...b, ...nullable }; if (!b.type) return { ...a, ...nullable };
  if (a.type !== b.type) return ['integer', 'number'].includes(a.type) && ['integer', 'number'].includes(b.type) ? { type: 'number', ...nullable } : { ...nullable };
  if (a.type === 'object') { const props = { ...a.properties }; for (const [k, x] of Object.entries(b.properties || {})) props[k] = merge(props[k], x); return { type: 'object', required: (a.required || []).filter((k) => (b.required || []).includes(k)), properties: props, ...nullable }; }
  if (a.type === 'array') return { type: 'array', items: merge(a.items, b.items) || {}, ...nullable };
  return { ...a, ...nullable };
}
function learn(harFile, baseArg) {
  const entries = JSON.parse(fs.readFileSync(harFile, 'utf8')).log?.entries || []; let origin = baseArg ? new URL(baseArg).origin : null; const paths = {}; let used = 0;
  for (const e of entries) {
    const c = e.response?.content || {}; if (!/json/i.test(c.mimeType || '') || c.text === undefined) continue; let u; try { u = new URL(e.request.url); } catch { continue; }
    if (!origin) origin = u.origin; if (u.origin !== origin) continue; let body; try { body = JSON.parse(c.encoding === 'base64' ? Buffer.from(c.text, 'base64').toString() : c.text); } catch { continue; }
    const ids = []; const tpl = u.pathname.split('/').map((seg) => (/^\d+$/.test(seg) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22,}$/i.test(seg) || /^0x[0-9a-fA-F]{16,}$/.test(seg) ? (ids.push(seg), `{id${ids.length > 1 ? ids.length : ''}}`) : seg)).join('/');
    const op = ((paths[tpl] ||= {})[e.request.method.toLowerCase()] ||= { summary: 'seen in the recording', responses: {}, ...(ids.length ? { parameters: ids.map((x, i) => ({ name: `id${i ? i + 1 : ''}`, in: 'path', required: true, schema: { type: /^\d+$/.test(x) ? 'integer' : 'string', example: /^\d+$/.test(x) ? Number(x) : x } })) } : {}) });
    const st = String(e.response.status); const old = op.responses[st]?.content?.['application/json']?.schema; op.responses[st] = { description: 'seen in the recording', content: { 'application/json': { schema: merge(old, infer(body)) } } }; used++;
  }
  if (!used) throw new Error('No JSON API calls found in this recording. Record with: hands.mjs flow <steps.json> --har recording.har');
  return { spec: { openapi: '3.0.3', info: { title: `Learned from ${path.basename(harFile)}`, version: 'draft' }, servers: [{ url: origin }], paths }, used };
}

async function loadSpec(src, pw) {
  let text;
  if (/^https?:\/\//.test(src)) { assertAllowed(src, flags); const c = await pw.request.newContext(); text = await (await c.get(src)).text(); await c.dispose(); } else text = fs.readFileSync(src, 'utf8');
  let spec;
  if (text.trim().startsWith('{')) spec = JSON.parse(text);
  else { // YAML: use the YAML reader that ships inside Playwright, or the yaml / js-yaml package if present
    const ub = resolvePkg('playwright-core/lib/utilsBundle'); const y1 = resolvePkg('yaml'); const y2 = resolvePkg('js-yaml'); const req = createRequire(import.meta.url);
    if (ub && req(ub).yaml) spec = req(ub).yaml.parse(text); else if (y1) spec = req(y1).parse(text); else if (y2) spec = req(y2).load(text); else throw new Error('This OpenAPI file is YAML and no YAML reader was found. Convert it to JSON first.');
  } if (!spec.paths) throw new Error('No "paths" in this file. Is it an OpenAPI 3 document?'); return spec;
}

try {
  if (!cmd || cmd === 'help' || flags.help) { help(); process.exit(0); }
  if (!rest[1]) throw new Error('Give the OpenAPI JSON file (or a .har file for learn). Run: node api.mjs help');
  if (cmd === 'learn') {
    const { spec, used } = learn(rest[1], flags.base); const out = path.resolve(String(flags.out || 'openapi.learned.json')); fs.writeFileSync(out, JSON.stringify(spec, null, 2));
    const ops = Object.entries(spec.paths).flatMap(([p, o]) => Object.keys(o).map((m) => `${m.toUpperCase()} ${p}`));
    console.log(`Draft API file written: ${out}\n${used} recorded call(s) -> ${ops.length} endpoint(s):\n${ops.map((o) => '- ' + o).join('\n')}\n\nIt holds shapes only, no recorded values. It describes what the API did during the recording, not what it should do: read it once, then use it with: node api.mjs check ${path.basename(out)}`);
    process.exit(0);
  }
  const pw = loadPlaywright(); const spec = await loadSpec(rest[1], pw);
  const params = Object.fromEntries(String(flags.param || '').split(',').filter(Boolean).map((p) => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }));
  let ops = operations(spec, params); if (flags.only) ops = ops.filter((o) => o.path.includes(String(flags.only)));

  if (cmd === 'codify') {
    if (!rest[2]) throw new Error('Usage: api.mjs codify <openapi.json> <out.spec.ts>');
    const L = ["import { test, expect } from '@playwright/test';", '', '// Made by BVT EYE & HANDS from the OpenAPI file. Read-only calls. baseURL comes from playwright.config (API base).', ''];
    for (const o of ops.filter((x) => x.method === 'GET' && !x.skip)) {
      const qs = Object.keys(o.query).length ? `, { params: ${JSON.stringify(o.query)} }` : ''; const ok = o.success.length ? o.success.map(Number).filter((n) => !Number.isNaN(n)) : [200];
      L.push(`test(${q(`${o.method} ${o.path}`)}, async ({ request }) => {`, `  const res = await request.get(${q(o.url)}${qs});`, `  expect(${JSON.stringify(ok.length ? ok : [200])}, \`status \${res.status()}\`).toContain(res.status());`,
        "  if ((res.headers()['content-type'] || '').includes('json')) expect(await res.json()).toBeDefined();", '});', '');
    }
    const skipped = ops.filter((x) => x.method === 'GET' && x.skip); if (skipped.length) L.push(...skipped.map((o) => `// skipped ${o.method} ${o.path}: ${o.skip}`), '');
    fs.mkdirSync(path.dirname(path.resolve(rest[2])), { recursive: true }); fs.writeFileSync(rest[2], L.join('\n')); console.log(`API spec written: ${path.resolve(rest[2])}`); process.exit(0);
  }

  if (cmd !== 'check') throw new Error(`Unknown command "${cmd}". Run: node api.mjs help`);
  const base = String(flags.base || spec.servers?.[0]?.url || ''); if (!/^https?:\/\//.test(base)) throw new Error('Give the API base URL with --base http://...');
  const host = assertAllowed(base, flags); const local = ['localhost', '127.0.0.1', '::1'].includes(host);
  if (flags.write && !local && !flags['allow-host']) throw new Error('--write on a non-local API needs --allow-host <host> as well. Use it only on staging with test data, never on production.');
  const headers = { ...(process.env.BVT_EXTRA_HEADERS ? JSON.parse(process.env.BVT_EXTRA_HEADERS) : {}) };
  if (flags.bearer) { const t = process.env[String(flags.bearer)]; if (!t) throw new Error(`Environment variable ${flags.bearer} is not set. Ask the user; never invent a token.`); registerSecret(t); headers.Authorization = `Bearer ${t}`; }
  const baseURL = base.endsWith('/') ? base : base + '/'; const rel = (u) => u.replace(/^\//, '');
  const authed = await pw.request.newContext({ baseURL, extraHTTPHeaders: headers, ...(flags.state ? { storageState: String(flags.state) } : {}) }); const anon = await pw.request.newContext({ baseURL });
  const slow = Number(flags.slow || 2000); const rows = []; const md = [`# API check: ${base}`, ''];
  for (const o of ops) {
    const row = { id: o.id, method: o.method, path: o.path, problems: [], warnings: [] }; rows.push(row);
    if (o.skip) { row.skipped = o.skip; continue; }
    if (o.method !== 'GET' && !flags.write) { row.skipped = 'write call (add --write to include it, test data only)'; continue; }
    try {
      const body = o.method === 'GET' || o.method === 'DELETE' ? undefined : (() => { const c = deref(spec, o.op.requestBody)?.content?.['application/json']; return c ? c.example ?? sample(spec, c.schema) : undefined; })();
      const t = Date.now(); const res = await authed.fetch(rel(o.url), { method: o.method, params: o.query, data: body, timeout: 20000, failOnStatusCode: false }); row.ms = Date.now() - t; row.status = res.status();
      const documented = Object.keys(o.op.responses || {}); const known = documented.includes(String(row.status)) || documented.includes('default') || documented.includes(`${String(row.status)[0]}XX`);
      if (row.status >= 500) row.problems.push(`server error ${row.status}`);
      else if (row.status === 401 || row.status === 403) row.problems.push(`${row.status}: needs login (use --bearer or --state)`);
      else if (!known) row.problems.push(`status ${row.status} is not in the API file (documented: ${documented.join(', ') || 'none'})`);
      else if (row.status >= 400 && o.method === 'GET') row.problems.push(`GET answered ${row.status}`);
      if (row.ms > slow) row.warnings.push(`slow: ${row.ms} ms`);
      const want = deref(spec, (o.op.responses || {})[String(row.status)] || (o.op.responses || {}).default)?.content?.['application/json']?.schema;
      if (want && row.status < 400) { let json; try { json = await res.json(); } catch { row.problems.push('answer is not valid JSON'); } if (json !== undefined) { const errs = []; validate(spec, want, json, 'body', errs); if (errs.length) row.problems.push(...errs.slice(0, 5).map((e) => `shape: ${e}`)); } }
      if (flags['anon-check'] && o.secured && o.method === 'GET') { const a = await anon.get(rel(o.url), { params: o.query, timeout: 20000, failOnStatusCode: false }); row.anonStatus = a.status(); if (a.status() < 400) row.problems.push(`[HIGH] protected endpoint answers ${a.status()} WITHOUT login`); }
    } catch (e) { row.problems.push(`no answer: ${String(e.message).split('\n')[0]}`); }
  }
  await authed.dispose(); await anon.dispose();
  const called = rows.filter((r) => !r.skipped); const bad = called.filter((r) => r.problems.length);
  md.push(`${called.length} endpoint(s) called, ${bad.length} with problems, ${rows.length - called.length} skipped.`, '');
  for (const r of called) { md.push(`- ${r.problems.length ? 'FAIL' : 'ok'} ${r.method} ${r.path} -> ${r.status ?? 'no answer'}${r.ms !== undefined ? ` in ${r.ms} ms` : ''}${r.anonStatus !== undefined ? ` (without login: ${r.anonStatus})` : ''}`); for (const p of r.problems) md.push(`  - ${redact(p)}`); for (const w of r.warnings) md.push(`  - [warn] ${w}`); }
  if (rows.some((r) => r.skipped)) md.push('', 'Skipped:', ...rows.filter((r) => r.skipped).map((r) => `- ${r.method} ${r.path}: ${r.skipped}`));
  const dir = outDir(flags, `api-${slug(host)}`); writeReport(dir, 'api', { base, rows }, md); writeStatus(dir, 'api', bad.length === 0, { url: base }); console.log(md.join('\n') + `\n\nReports: ${dir}`);
  logRun({ tool: 'api', command: 'check', url: base, result: bad.length ? 'fail' : 'pass' }); process.exit(bad.length ? 1 : 0);
} catch (e) { console.error(`[api] ${redact(e.message)}`); process.exit(2); }
