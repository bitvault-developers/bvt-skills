#!/usr/bin/env node
// BVT SHIELD & HACK - outside-in check of YOUR live site: HTTPS, security headers, cookies, CORS,
// files that must never be public, public source maps, secrets in served JavaScript.
// Plain GET requests only (the same a browser makes). Needs ownership proof (own.mjs) unless local.
// Usage: node web-check.mjs https://your-site.example [--json]
import path from 'node:path';
import { parseArgs, fetchT, finding, saveFindings, printFindings, scanText } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const args = parseArgs(); const target = args._[0];
if (!target) { console.log('usage: web-check.mjs <url>'); process.exit(64); }
const base = new URL(/^https?:\/\//.test(target) ? target : 'https://' + target);
requireScope(base.href);
const out = []; const F = o => out.push(finding({ tool: 'web-check', url: base.origin, ...o }));
const UA = { 'user-agent': 'bvt-shield-and-hack-web-check/1.0 (owner self-test)' };
const get = (u, h = {}, ms = 10000) => fetchT(u, { headers: { ...UA, ...h }, redirect: 'manual' }, ms);

let res, html = '';
try { res = await fetchT(base.href, { headers: UA, redirect: 'follow' }, 15000); html = await res.text(); }
catch (e) { console.error(`cannot reach ${base.href}: ${e.message}`); process.exit(2); }
const H = n => res.headers.get(n) || '';
const isHttps = new URL(res.url).protocol === 'https:';

// --- HTTPS ---
if (!isHttps && !/^(localhost|127\.)/.test(base.hostname)) F({ rule: 'net/no-https', area: 'Network', severity: 'high', title: 'Site is served without HTTPS', fix: 'Turn on HTTPS at your host/CDN and redirect all HTTP to HTTPS.', refs: ['step 4', 'CWE-319'] });
if (isHttps) {
  try { const r = await get('http://' + base.host + '/'); const loc = r.headers.get('location') || ''; if (!(r.status >= 300 && r.status < 400 && loc.startsWith('https://'))) F({ rule: 'net/no-https-redirect', area: 'Network', severity: 'medium', title: 'HTTP does not redirect to HTTPS', evidence: `http:// answered ${r.status}`, fix: 'Force HTTPS at the edge.', refs: ['step 4'] }); } catch { /* port 80 closed is fine */ }
  const hsts = H('strict-transport-security'); const age = +(hsts.match(/max-age=(\d+)/) || [])[1] || 0;
  if (!hsts) F({ rule: 'hdr/hsts-missing', area: 'Network', severity: 'medium', title: 'No HSTS header (browsers may still try plain HTTP)', fix: 'Strict-Transport-Security: max-age=63072000; includeSubDomains; preload', refs: ['step 14'] });
  else if (age < 15552000) F({ rule: 'hdr/hsts-short', area: 'Network', severity: 'low', title: `HSTS max-age is short (${age}s)`, fix: 'Use at least 6 months; 2 years for preload.', refs: ['step 14'] });
}
// --- headers ---
const csp = H('content-security-policy');
if (!csp) F({ rule: 'hdr/csp-missing', area: 'Network', severity: 'medium', title: 'No Content-Security-Policy (weakest protection against injected scripts)', fix: "Start with: default-src 'self'; script-src 'self' 'nonce-<random>' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'", refs: ['step 14', 'step 7'] });
else {
  const scriptSrc = (csp.match(/script-src[^;]*/) || csp.match(/default-src[^;]*/) || [''])[0];
  if (/'unsafe-inline'/.test(scriptSrc) && !/'nonce-|'sha(256|384|512)-|'strict-dynamic'/.test(scriptSrc)) F({ rule: 'hdr/csp-unsafe-inline', area: 'Network', severity: 'medium', title: "CSP allows inline scripts ('unsafe-inline'), which cancels most XSS protection", fix: "Use per-request nonces with 'strict-dynamic'.", refs: ['step 7'] });
  if (/'unsafe-eval'/.test(scriptSrc)) F({ rule: 'hdr/csp-unsafe-eval', area: 'Network', severity: 'low', title: "CSP allows eval ('unsafe-eval')", fix: 'Remove it in production builds.', refs: ['step 7'] });
  if (/script-src[^;]*\s\*(\s|;|$)|script-src[^;]*https:(\s|;|$)/.test(csp)) F({ rule: 'hdr/csp-wildcard', area: 'Network', severity: 'medium', title: 'CSP lets scripts load from any site', fix: 'List exact hosts or use nonces.', refs: ['step 7'] });
}
if (!/frame-ancestors/.test(csp) && !H('x-frame-options')) F({ rule: 'hdr/framing', area: 'Network', severity: 'medium', title: 'Site can be embedded in another site (clickjacking)', fix: "CSP frame-ancestors 'none' (or 'self').", refs: ['step 14', 'CWE-1021'] });
if (H('x-content-type-options').toLowerCase() !== 'nosniff') F({ rule: 'hdr/nosniff', area: 'Network', severity: 'low', title: 'X-Content-Type-Options: nosniff is missing', fix: 'Add the header.', refs: ['step 14'] });
if (!H('referrer-policy')) F({ rule: 'hdr/referrer', area: 'Network', severity: 'low', title: 'No Referrer-Policy', fix: 'Referrer-Policy: strict-origin-when-cross-origin', refs: ['step 14'] });
if (!H('permissions-policy')) F({ rule: 'hdr/permissions', area: 'Network', severity: 'info', title: 'No Permissions-Policy', fix: 'Permissions-Policy: camera=(), microphone=(), geolocation=()', refs: ['step 14'] });
for (const h of ['x-powered-by', 'server']) { const v = H(h); if (v && /\d/.test(v)) F({ rule: 'hdr/version-leak', area: 'Files', severity: 'info', title: `Response reveals software version (${h}: ${v})`, key: h, fix: 'Hide version banners.', refs: ['step 20'] }); }
// --- cookies ---
const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
for (const c of cookies) { const name = c.split('=')[0]; const low = c.toLowerCase(); const sess = /sess|auth|token|sid|jwt|login/i.test(name); const miss = [];
  if (isHttps && !/;\s*secure/.test(low)) miss.push('Secure'); if (sess && !/;\s*httponly/.test(low)) miss.push('HttpOnly'); if (!/;\s*samesite=/.test(low)) miss.push('SameSite');
  if (miss.length) F({ rule: 'cookie/flags', area: 'Auth', severity: sess ? 'medium' : 'low', title: `Cookie "${name}" is missing: ${miss.join(', ')}`, key: name, fix: 'Session cookies: __Host- prefix; Secure; HttpOnly; SameSite=Lax; Path=/', refs: ['step 15', 'CWE-614'] }); }
// --- CORS ---
try { const evil = 'https://shield-hack-cors-probe.example'; const r = await get(base.href, { origin: evil }); const acao = r.headers.get('access-control-allow-origin'), cred = r.headers.get('access-control-allow-credentials');
  if (acao === evil && cred === 'true') F({ rule: 'cors/reflect-credentials', area: 'Network', severity: 'high', title: 'CORS trusts ANY website with logged-in requests', evidence: 'Origin was echoed back with Allow-Credentials: true', fix: 'Allow only your exact origins.', refs: ['step 13', 'CWE-942'] });
  else if (acao === evil) F({ rule: 'cors/reflect', area: 'Network', severity: 'low', title: 'CORS echoes any Origin', fix: 'Allow only your exact origins.', refs: ['step 13'] }); } catch { /* */ }
// --- files that must not be public ---
// A "soft 404" page must not count: remember what a random missing path looks like.
let ghostLen = -1, ghostStatus = 404; try { const g = await get(new URL('/shield-hack-' + Date.now() + '-nope', base).href); ghostStatus = g.status; ghostLen = (await g.text()).length; } catch { /* */ }
const PROBES = [
  ['/.env', /^[A-Z0-9_]+\s*=/m, 'critical', 'Environment file with secrets is public'], ['/.env.local', /^[A-Z0-9_]+\s*=/m, 'critical', 'Environment file with secrets is public'],
  ['/.env.production', /^[A-Z0-9_]+\s*=/m, 'critical', 'Environment file with secrets is public'], ['/.env.backup', /^[A-Z0-9_]+\s*=/m, 'critical', 'Environment backup file is public'],
  ['/.git/config', /\[core\]/, 'critical', 'Git repository is downloadable (full source code and history)'], ['/.git/HEAD', /^ref: refs\//, 'critical', 'Git repository is downloadable'],
  ['/db-dump.sql', /(CREATE TABLE|INSERT INTO)/i, 'critical', 'Database dump is public'], ['/backup.sql', /(CREATE TABLE|INSERT INTO)/i, 'critical', 'Database dump is public'], ['/dump.sql', /(CREATE TABLE|INSERT INTO)/i, 'critical', 'Database dump is public'],
  ['/.DS_Store', /Bud1/, 'low', 'macOS folder index is public (lists file names)'], ['/phpinfo.php', /phpinfo\(\)|PHP Version/, 'medium', 'phpinfo page is public'],
  ['/server-status', /Apache Server Status/, 'medium', 'Server status page is public'], ['/config.json', /"(?:api_?key|secret|password|token)"/i, 'high', 'Config file with secrets is public'],
  ['/wp-config.php.bak', /DB_PASSWORD/, 'critical', 'WordPress config backup is public'], ['/.npmrc', /_authToken/, 'critical', 'npm token file is public'],
  ['/firebase-adminsdk.json', /private_key/, 'critical', 'Firebase admin key is public'], ['/serviceAccountKey.json', /private_key/, 'critical', 'Service-account key is public'],
  ['/actuator/env', /propertySources/, 'high', 'Spring actuator env is public'], ['/debug', /(Traceback|DEBUG = True|stack trace)/i, 'medium', 'Debug page is public'],
];
let probed = 0;
for (const [p, sig, sev, title] of PROBES) {
  try { const r = await get(new URL(p, base).href); probed++; if (r.status !== 200) continue; const t = (await r.text()).slice(0, 200000);
    if (t.length === ghostLen && ghostStatus === 200) continue; if (/<html|<!doctype/i.test(t.slice(0, 300)) && !/phpinfo|server-status|debug/.test(p)) continue;
    if (sig.test(t)) F({ rule: 'files/exposed' + p, area: 'Files', severity: sev, title: `${title}: ${p}`, key: p, evidence: `GET ${p} -> 200 with matching content (content not stored)`, fix: 'Remove the file from the web root / deploy output, block the path at the edge, and rotate anything it contained.', refs: ['step 23', 'control 18', 'CWE-538'] });
  } catch { /* */ }
}
try { const r = await get(new URL('/.well-known/security.txt', base).href); if (r.status !== 200) F({ rule: 'files/security-txt', area: 'Monitoring', severity: 'info', title: 'No security.txt (researchers have no safe way to report a bug to you)', fix: 'Publish /.well-known/security.txt with a Contact: line.', refs: ['control 36'] }); } catch { /* */ }
// --- served JavaScript: source maps and secrets ---
const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m => { try { return new URL(m[1], res.url); } catch { return null; } }).filter(u => u && u.host === new URL(res.url).host).slice(0, 12);
let mapHit = false;
for (const u of scripts) {
  try { const r = await get(u.href); if (r.status !== 200) continue; const js = await r.text();
    for (const h of scanText(js, { skipGeneric: true })) { if (h.id === 'google-api-key') h.sev = 'low';
      F({ rule: 'secret/served/' + h.id, area: 'Secrets', severity: h.sev, title: `${h.label} is inside JavaScript sent to every visitor`, key: h.match + u.pathname, evidence: `${u.pathname}: ${h.match}`, fix: 'Rotate it now, move the call to your server, and rebuild.', refs: ['control 66', 'CWE-798'] }); }
    if (!mapHit) { const m = await get(u.href + '.map'); if (m.status === 200 && /"sources"\s*:/.test((await m.text()).slice(0, 5000))) { mapHit = true; F({ rule: 'files/public-source-map', area: 'Files', severity: 'low', title: 'Source maps are public (anyone can read your original front-end code)', evidence: u.pathname + '.map', fix: 'Do not deploy .map files, or restrict them to your error tracker.', refs: ['control 67'] }); } }
  } catch { /* */ }
}
for (const h of scanText(html, { skipGeneric: true })) if (h.id !== 'google-api-key') F({ rule: 'secret/html/' + h.id, area: 'Secrets', severity: h.sev, title: `${h.label} is in the page HTML`, key: h.match, evidence: h.match, fix: 'Rotate it and keep it server-side.', refs: ['control 66'] });

if (!args['no-save']) saveFindings('web-check:' + base.host, out.map(f => ({ ...f, tool: 'web-check:' + base.host })), process.cwd(), { tested: ['Network:headers+TLS', 'Files:exposed-paths', 'Secrets:served-js'] });
console.error(`web-check ${base.origin}: status ${res.status}, ${probed} path probes, ${scripts.length} scripts read`);
if (args.json) console.log(JSON.stringify(out, null, 2)); else printFindings(out);
process.exit(out.some(f => ['critical', 'high'].includes(f.severity)) ? 1 : 0);
