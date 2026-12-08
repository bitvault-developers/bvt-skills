// BVT SHIELD & HACK - scope and ownership proof. Active tests only run against hosts you have proven you control.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import { stateDir, loadConfig, isLocalHost, fetchT, STATE_DIR } from './common.mjs';

export const TXT_PREFIX = 'bvt-shield-and-hack-verify=';
export const WELL_KNOWN = '/.well-known/bvt-shield-and-hack.txt';
const file = cwd => path.join(cwd, STATE_DIR, 'scope.json');
export function loadScope(cwd = process.cwd()) { try { return JSON.parse(fs.readFileSync(file(cwd), 'utf8')); } catch { return { hosts: {} }; } }
function save(s, cwd) { stateDir(cwd); fs.writeFileSync(file(cwd), JSON.stringify(s, null, 2)); }
export const hostOf = u => { try { return new URL(/^[a-z]+:\/\//i.test(u) ? u : 'https://' + u).hostname.toLowerCase(); } catch { return String(u).toLowerCase(); } };

export function initHost(host, { env = 'staging' } = {}, cwd = process.cwd()) {
  const s = loadScope(cwd); host = hostOf(host);
  s.hosts[host] = s.hosts[host] || { token: crypto.randomBytes(18).toString('hex'), env, createdAt: new Date().toISOString() };
  s.hosts[host].env = env; save(s, cwd); return s.hosts[host];
}
export async function verifyHost(host, cwd = process.cwd()) {
  const s = loadScope(cwd); host = hostOf(host); const h = s.hosts[host];
  if (!h) return { ok: false, why: 'host not in scope yet: run  own.mjs init ' + host };
  let method = null; const tried = [];
  let recs = null;
  try { recs = (await dns.resolveTxt('_bvt-shield-and-hack.' + host)).map(r => r.join('')); }
  catch { // some networks block direct DNS: ask over HTTPS instead
    try { const r = await fetchT(`https://dns.google/resolve?name=${encodeURIComponent('_bvt-shield-and-hack.' + host)}&type=TXT`, { headers: { accept: 'application/dns-json' } }, 8000); if (r.ok) recs = ((await r.json()).Answer || []).map(a => String(a.data).replace(/^"|"$/g, '').replace(/" "/g, '')); } catch { /* */ } }
  if (recs && recs.includes(TXT_PREFIX + h.token)) method = 'dns'; else tried.push(recs && recs.length ? 'DNS TXT found but token did not match' : 'no DNS TXT record at _bvt-shield-and-hack.' + host);
  if (!method) for (const scheme of ['https', 'http']) {
    try { const r = await fetchT(`${scheme}://${host}${WELL_KNOWN}`, { redirect: 'manual' }, 8000); const t = r.ok ? (await r.text()).trim() : ''; if (t === h.token) { method = 'file'; break; } tried.push(`${scheme} file: HTTP ${r.status}${t ? ' (token mismatch)' : ''}`); }
    catch (e) { tried.push(`${scheme} file: ${e.name}`); }
  }
  if (!method) return { ok: false, why: tried.join('; ') };
  h.verifiedAt = new Date().toISOString(); h.method = method; save(s, cwd); return { ok: true, method };
}
// Is this host OK to test actively? local dev hosts are always fine.
export function allowed(urlOrHost, cwd = process.cwd()) {
  const host = hostOf(urlOrHost); if (isLocalHost(host)) return { ok: true, env: 'local', host };
  const cfg = loadConfig(cwd); const h = loadScope(cwd).hosts[host];
  if (!h) return { ok: false, host, why: `${host} is not in your scope file` };
  if (!h.verifiedAt) return { ok: false, host, why: `${host} is listed but ownership is not proven yet` };
  const age = (Date.now() - Date.parse(h.verifiedAt)) / 86400000;
  if (age > cfg.scopeMaxAgeDays) return { ok: false, host, why: `ownership proof for ${host} is ${Math.floor(age)} days old (max ${cfg.scopeMaxAgeDays}); verify again` };
  return { ok: true, env: h.env || 'staging', host };
}
export function requireScope(url, { active = false } = {}) {
  const a = allowed(url);
  if (!a.ok) { console.error(`BLOCKED: ${a.why}.\nShield & Hack only tests sites you have proven you control.\n  1) node own.mjs init ${a.host}\n  2) publish the token (DNS TXT or ${WELL_KNOWN})\n  3) node own.mjs verify ${a.host}`); process.exit(2); }
  if (active && a.env === 'production') { console.error(`BLOCKED: ${a.host} is marked production. Active tests run on staging or local copies only. Passive checks are still allowed.`); process.exit(2); }
  return a;
}
// Record a proof made by another method (for example: the project appears in the owner's own Supabase account).
export function markVerified(host, method, { env = 'staging' } = {}, cwd = process.cwd()) {
  const s = loadScope(cwd); host = hostOf(host);
  s.hosts[host] = { ...(s.hosts[host] || { token: crypto.randomBytes(18).toString('hex'), createdAt: new Date().toISOString() }), env: s.hosts[host]?.env || env, verifiedAt: new Date().toISOString(), method };
  save(s, cwd); return s.hosts[host];
}
