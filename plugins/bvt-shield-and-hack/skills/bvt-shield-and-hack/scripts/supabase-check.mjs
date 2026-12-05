#!/usr/bin/env node
// BVT SHIELD & HACK - "what can anyone read with my PUBLIC key?" for YOUR Supabase project.
// The public (anon / publishable) key ships inside every web and mobile app, so attackers always have it.
// Row Level Security is what stops them. This asks your project, as a stranger holding only that key:
//   - which tables return rows                      (the leak behind many AI-built app breaches)
//   - which storage buckets can be listed or are public
//   - which database functions can be called        (listed, never called)
//   - whether sign-ups confirm email addresses
// Read-only. It counts rows and lists column NAMES; it never stores or prints row contents.
//
// Ownership: local projects (supabase start -> http://127.0.0.1:54321) need no proof. For a hosted project,
// set SUPABASE_ACCESS_TOKEN (a personal access token from your Supabase account settings) and the tool
// confirms the project is in YOUR account. The token is used for that one lookup and never printed.
//
// Usage: node supabase-check.mjs --url https://<ref>.supabase.co [--key <public key>] [--tables a,b] [--json]
//   The key may also come from SUPABASE_ANON_KEY, SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_SUPABASE_ANON_KEY,
//   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, VITE_SUPABASE_ANON_KEY or EXPO_PUBLIC_SUPABASE_ANON_KEY.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, fetchT, finding, saveFindings, printFindings, walk, readSmall, isLocalHost } from './lib/common.mjs';
import { allowed, markVerified, hostOf } from './lib/scope.mjs';

const a = parseArgs(); const url = String(a.url || process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const key = String(a.key && a.key !== true ? a.key : (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''));
if (!url || !key) { console.log('usage: supabase-check.mjs --url https://<ref>.supabase.co --key <public anon/publishable key>   (or set the env vars listed at the top of this file)'); process.exit(64); }
const host = hostOf(url);

// ---- the key must be the PUBLIC one ----
const b64 = s => { try { return JSON.parse(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')); } catch { return null; } };
const isJwt = /^eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+$/.test(key); const role = isJwt ? b64(key.split('.')[1])?.role : null;
if (key.startsWith('sb_secret_') || role === 'service_role') { console.error('STOP: that is the SECRET (service_role) key. It skips every database rule, so the test would mean nothing, and it must never be in an app or a chat.\nUse the PUBLIC key (anon / publishable). If this secret key was ever shared or committed, rotate it now (rotate.mjs).'); process.exit(2); }

// ---- ownership ----
let proof = allowed(host);
if (!proof.ok && /\.supabase\.(co|in)$/.test(host) && process.env.SUPABASE_ACCESS_TOKEN) {
  const ref = host.split('.')[0];
  try { const r = await fetchT('https://api.supabase.com/v1/projects', { headers: { authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, accept: 'application/json' } }, 15000);
    if (r.ok) { const list = await r.json(); if (Array.isArray(list) && list.some(p => p.id === ref || p.ref === ref)) { markVerified(host, 'supabase-account', { env: a.env === 'staging' ? 'staging' : 'production' }); proof = allowed(host); console.error(`ownership: project ${ref} is in your Supabase account (proof saved for 30 days)`); }
      else console.error(`ownership: project ${ref} is NOT in the Supabase account that token belongs to.`); }
    else console.error(`ownership: the Supabase account check answered HTTP ${r.status} (is the access token valid?)`); }
  catch (e) { console.error(`ownership: could not reach api.supabase.com (${e.name})`); }
}
if (!proof.ok) { console.error(`BLOCKED: ${proof.why || host + ' is not proven to be yours'}.\nThis check only runs on projects you control:\n  - local:  supabase start, then --url http://127.0.0.1:54321\n  - hosted: set SUPABASE_ACCESS_TOKEN (Supabase dashboard -> Account -> Access Tokens) and run again\n  - custom domain: prove it with own.mjs init/verify`); process.exit(2); }

const H = { apikey: key, accept: 'application/json', 'user-agent': 'bvt-shield-and-hack-supabase-check/1.0 (owner self-test)', ...(isJwt ? { authorization: `Bearer ${key}` } : {}) };
const get = async (p, extra = {}, method = 'GET', body) => { try { const r = await fetchT(url + p, { method, headers: { ...H, ...extra, ...(body ? { 'content-type': 'application/json' } : {}) }, body, redirect: 'manual' }, 20000); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* not json */ } return { status: r.status, j, headers: r.headers }; } catch (e) { return { status: 0, err: e.name }; } };
const out = []; const F = o => out.push(finding({ tool: 'supabase-check:' + host, url, area: 'Data', ...o }));
const SENSITIVE = /user|profile|account|customer|member|contact|order|payment|invoice|transaction|wallet|balance|address|message|chat|note|private|kyc|document|passport|aadhaar|pan_|token|secret|key|session|subscription|card|bank|withdraw|deposit|ledger|email|phone|mobile|password|admin|audit|log|health|medical|salary|ip_?addr/i;

// ---- which tables exist? ----
const root = await get('/rest/v1/');
if (root.status === 0) { console.error(`cannot reach ${url} (${root.err})`); process.exit(2); }
let tables = [], rpcs = [], source = '';
if (root.status === 200 && root.j && (root.j.paths || root.j.definitions)) {
  tables = Object.keys(root.j.paths || {}).filter(p => p !== '/' && !p.startsWith('/rpc/')).map(p => p.slice(1));
  rpcs = Object.keys(root.j.paths || {}).filter(p => p.startsWith('/rpc/')).map(p => p.slice(5)); source = 'the project\'s public API description';
}
if (a.tables && a.tables !== true) { tables = [...new Set([...tables, ...String(a.tables).split(',').map(s => s.trim()).filter(Boolean)])]; source ||= '--tables'; }
if (!tables.length) {                                       // fall back to names found in the local code
  const found = new Set();
  for (const d of ['supabase/migrations', 'supabase', 'migrations', 'src', 'lib', 'types']) { const dd = path.join(process.cwd(), d); if (!fs.existsSync(dd)) continue;
    for (const f of walk(dd)) { const t = readSmall(f) || ''; if (f.endsWith('.sql')) for (const m of t.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:"?public"?\.)?"?([a-z0-9_]+)"?/gi)) found.add(m[1].toLowerCase());
      if (/database\.types\.ts$|supabase\.ts$/.test(f)) { const blk = t.split(/Tables:\s*\{/)[1]?.split(/Views:\s*\{/)[0] || ''; for (const m of blk.matchAll(/^\s{6}([a-z0-9_]+):\s*\{/gm)) found.add(m[1]); }
      if (/\.(m?[jt]sx?)$/.test(f)) for (const m of t.matchAll(/\.from\(\s*['"`]([a-z0-9_]+)['"`]\s*\)/g)) found.add(m[1]); } }
  tables = [...found]; source = tables.length ? 'names found in your code (the project hides its table list, which is good)' : '';
}
if (!tables.length) console.error('No table names found. Pass them with --tables orders,profiles,...');

// ---- read each table as a stranger ----
const rows = [];
for (const t of tables.slice(0, 200)) {
  const r = await get(`/rest/v1/${encodeURIComponent(t)}?select=*&limit=1`, { prefer: 'count=exact' });
  const cr = r.headers?.get('content-range') || ''; const total = /\/(\d+)$/.test(cr) ? +cr.split('/')[1] : (Array.isArray(r.j) ? r.j.length : null);
  const cols = Array.isArray(r.j) && r.j[0] && typeof r.j[0] === 'object' ? Object.keys(r.j[0]) : [];
  if (r.status === 200 && Array.isArray(r.j) && (r.j.length > 0 || total > 0)) {
    rows.push(`${SENSITIVE.test(t) || cols.some(c => SENSITIVE.test(c)) ? 'OPEN ' : 'open?'} ${t.padEnd(30)} ${total ?? '?'} row(s) readable by anyone${cols.length ? ' - columns: ' + cols.slice(0, 8).join(', ') + (cols.length > 8 ? ', ...' : '') : ''}`);
    // Tables or columns that look personal are a confirmed leak. Others (a product list) may be public on purpose: review them.
    const sens = SENSITIVE.test(t) || cols.some(c => SENSITIVE.test(c));
    F({ rule: 'supabase/public-read', severity: sens ? 'critical' : 'medium', status: sens ? 'confirmed' : 'suspected', title: sens ? `Anyone with your public key can read table "${t}" (${total ?? 'some'} row(s))` : `Table "${t}" is readable by anyone (${total ?? 'some'} row(s)): confirm it is meant to be public`, key: t,
      evidence: `GET /rest/v1/${t} with only the public key -> HTTP 200, ${total ?? '?'} row(s) visible${cols.length ? '; columns: ' + cols.slice(0, 12).join(', ') : ''}. Row contents were not stored.`,
      fix: `If this data is not meant to be public: alter table public.${t} enable row level security; then add per-user policies such as  using ((select auth.uid()) = user_id). If it IS public (a product catalogue), make sure no private column is in it. Re-run this check: it must show 0 rows.`, refs: ['control 3', 'control 64', 'OWASP A01:2025', 'API1', 'CWE-639'] });
  } else if (r.status === 200) rows.push(`ok    ${t.padEnd(30)} no rows visible to the public (or the table is empty)`);
  else rows.push(`ok    ${t.padEnd(30)} refused (HTTP ${r.status})`);
}
// ---- storage ----
const bk = await get('/storage/v1/bucket'); const bucketRows = [];
if (bk.status === 200 && Array.isArray(bk.j)) for (const b of bk.j.slice(0, 50)) {
  const name = b.name || b.id; const l = await get(`/storage/v1/object/list/${encodeURIComponent(name)}`, {}, 'POST', JSON.stringify({ prefix: '', limit: 1, offset: 0 }));
  const listable = l.status === 200 && Array.isArray(l.j) && l.j.length > 0;
  bucketRows.push(`${listable ? 'OPEN ' : b.public ? 'note ' : 'ok   '} bucket ${String(name).padEnd(23)} ${b.public ? 'public (anyone with a file link can download)' : 'private'}${listable ? ', and anyone can LIST its files' : ''}`);
  if (listable) F({ rule: 'supabase/bucket-list', area: 'Files', severity: 'high', status: 'confirmed', title: `Anyone can list the files in storage bucket "${name}"`, key: 'bucket:' + name, evidence: 'object list with only the public key returned file names (not stored)', fix: 'Remove the public "select" policy on storage.objects for this bucket; serve files through signed URLs.', refs: ['control 3', 'control 64'] });
  else if (b.public) F({ rule: 'supabase/bucket-public', area: 'Files', severity: 'low', status: 'suspected', title: `Storage bucket "${name}" is public`, key: 'bucketpub:' + name, fix: 'Fine for logos and product photos. For user uploads, IDs or documents, make the bucket private and use signed URLs.', refs: ['control 64'] });
}
// ---- functions exposed to the public key (listed, never called) ----
if (rpcs.length) F({ rule: 'supabase/rpc-exposed', area: 'Data', severity: 'medium', status: 'suspected', title: `${rpcs.length} database function(s) can be called with the public key`, key: 'rpc', evidence: rpcs.slice(0, 15).join(', ') + (rpcs.length > 15 ? ', ...' : ''),
  fix: 'Check each one: functions marked "security definer" run with full rights. Revoke execute from anon where login is needed (revoke execute on function ... from anon), and check the caller inside the function.', refs: ['control 64'] });
// ---- sign-up settings (public endpoint by design) ----
const st = await get('/auth/v1/settings');
if (st.status === 200 && st.j) {
  if (st.j.mailer_autoconfirm === true && st.j.disable_signup !== true) F({ rule: 'supabase/autoconfirm', area: 'Auth', severity: 'medium', status: 'confirmed', title: 'New accounts are not asked to confirm their email address', key: 'autoconfirm', evidence: 'auth settings: mailer_autoconfirm = true, sign-ups open', fix: 'Turn on "Confirm email" in Authentication settings, so nobody can sign up as someone else\'s address.', refs: ['control 1'] });
}
if (!a['no-save']) saveFindings('supabase-check:' + host, out, process.cwd(), { tested: ['Data:public-key-exposure'] });
if (a.json) { console.log(JSON.stringify({ tables: rows, buckets: bucketRows, rpcs, findings: out }, null, 2)); process.exit(out.some(f => f.status === 'confirmed') ? 1 : 0); }
console.log(`Supabase project ${host} (${proof.env}), reading as a stranger holding only the public key.${source ? '\nTable list from ' + source + '.' : ''}\n`);
rows.forEach(r => console.log(r)); if (bucketRows.length) { console.log(''); bucketRows.forEach(r => console.log(r)); }
if (rpcs.length) console.log(`\nfunctions callable with the public key (not called): ${rpcs.slice(0, 10).join(', ')}${rpcs.length > 10 ? ', ...' : ''}`);
console.log('\nNext: the two-user test (access-test.mjs) proves signed-in users cannot reach EACH OTHER\'s rows. This check covers strangers only.');
if (out.length) { console.log(''); printFindings(out); }
process.exit(out.some(f => f.status === 'confirmed') ? 1 : 0);
