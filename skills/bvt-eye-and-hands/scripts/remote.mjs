#!/usr/bin/env node
// Cloudflare Browser Run helper: check your keys, list running remote browsers, get a Live View link,
// download a session recording. Runs use it through --remote cloudflare (any eye/hands command).
//   node remote.mjs check
//   node remote.mjs sessions
//   node remote.mjs live <sessionId>
//   node remote.mjs recording <sessionId> [--out rec.json]
// Env: CF_ACCOUNT_ID + CF_API_TOKEN (token with "Browser Rendering - Edit"). The user sets them; never invent them.
import fs from 'node:fs'; import path from 'node:path';
import { parseArgs, registerSecret, redact } from '../lib/core.mjs';

const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];
const USAGE = 'Usage: node remote.mjs check | sessions | live <sessionId> | recording <sessionId> [--out rec.json]\nEnv: CF_ACCOUNT_ID and CF_API_TOKEN (API token with "Browser Rendering - Edit").';
if (!cmd || flags.help) { console.log(USAGE); process.exit(cmd ? 0 : 2); }

const acct = process.env.CF_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID; const token = process.env.CF_API_TOKEN || process.env.CLOUDFLARE_API_TOKEN;
const fail = (msg, code = 1) => { console.error(redact(msg)); process.exit(code); };
if (!acct || !token) fail('Cloudflare Browser Run needs CF_ACCOUNT_ID and CF_API_TOKEN (a token with "Browser Rendering - Edit" permission). The user sets them; never invent them.', 2);
registerSecret(token);
const api = `${(process.env.BVT_CF_API || 'https://api.cloudflare.com/client/v4').replace(/\/$/, '')}/accounts/${encodeURIComponent(acct)}/browser-run`;
async function call(p) {
  let r; try { r = await fetch(api + p, { headers: { Authorization: `Bearer ${token}` } }); } catch (e) { fail(`Could not reach Cloudflare: ${e.cause?.code || e.message}. This machine's network may block it: try from your own PC.`); }
  const text = await r.text(); let body; try { body = JSON.parse(text); } catch { body = { raw: text.slice(0, 160) }; }
  return { status: r.status, body };
}
const why = (res) => { const e = res.body?.errors?.[0]; return `${e ? `${e.message}${e.code ? ` (code ${e.code})` : ''}` : res.body?.raw || 'no details'} [HTTP ${res.status}]`; };
const refused = (res) => fail(res.status === 401 || res.status === 403
  ? `Cloudflare refused the credentials: ${why(res)}. Check CF_API_TOKEN has "Browser Rendering - Edit" and CF_ACCOUNT_ID is the account it belongs to.`
  : `Cloudflare answered with an error: ${why(res)}.`);
const list = (b) => (Array.isArray(b) ? b : b?.result || b?.sessions || []);
const when = (t) => (t ? new Date(t).toISOString().replace('T', ' ').slice(0, 19) + ' UTC' : '?');

if (cmd === 'check' || cmd === 'sessions') {
  const res = await call('/devtools/session'); if (res.status !== 200) refused(res); const s = list(res.body);
  if (cmd === 'check') { console.log(`Cloudflare Browser Run keys work. ${s.length} remote browser(s) running now.\nUse them: node eye.mjs look https://your-site --remote cloudflare  (add --live-view to watch, --recording to replay later)`); process.exit(0); }
  if (!s.length) { console.log('No remote browsers are running.'); process.exit(0); }
  console.log(`${s.length} remote browser(s) running:`); for (const x of s) console.log(`  ${x.sessionId || x.id}  started ${when(x.startTime)}${x.connectionId ? '  (a client is connected)' : ''}`);
  console.log('Watch one: node remote.mjs live <sessionId>'); process.exit(0);
}

if (cmd === 'live') {
  const sid = rest[1]; if (!sid) fail('Usage: node remote.mjs live <sessionId>   (find it with: node remote.mjs sessions)', 2);
  const res = await call(`/devtools/browser/${encodeURIComponent(sid)}/json/list`); if (res.status !== 200) refused(res);
  const pages = list(res.body).filter((t) => t.type === 'page'); if (!pages.length) { console.log('That session has no open tab right now.'); process.exit(1); }
  console.log('Open a link in Chrome to watch (and click) that tab live. Anyone with the link can see the tab until it expires, so keep it private:');
  for (const t of pages) console.log(`  ${t.title || '(no title)'}  ${t.url}\n    ${t.devtoolsFrontendUrl}`);
  process.exit(0);
}

if (cmd === 'recording') {
  const sid = rest[1]; if (!sid) fail('Usage: node remote.mjs recording <sessionId> [--out rec.json]   (the run needs --recording, and the browser must be closed)', 2);
  let res; const until = Date.now() + Number(flags.wait || 30000);
  for (;;) { res = await call(`/recording/${encodeURIComponent(sid)}`); if (res.status !== 404 || Date.now() > until) break; await new Promise((r) => setTimeout(r, 2000)); } // 404 while it is still finalizing
  if (res.status === 404) fail(`No recording for ${sid} yet. It appears only after the browser closes, and only if the run used --recording. Try again in a minute.`);
  if (res.status !== 200) refused(res);
  const r = res.body.result || res.body; const out = path.resolve(String(flags.out || `recording-${sid}.json`)); fs.writeFileSync(out, JSON.stringify(r, null, 2));
  const tabs = Object.entries(r.events || {}); console.log(`Recording saved: ${out}\n${(Number(r.duration || 0) / 1000).toFixed(1)} s, ${tabs.length} tab(s): ${tabs.map(([k, v]) => `${k} (${v.length} events)`).join(', ') || 'none'}.\nReplay it in the Cloudflare dashboard: Browser Run > Runs > the recording icon next to this session.`);
  process.exit(0);
}
fail(`Unknown command "${cmd}".\n${USAGE}`, 2);
