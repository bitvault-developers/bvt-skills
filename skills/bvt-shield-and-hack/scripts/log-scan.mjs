#!/usr/bin/env node
// BVT SHIELD & HACK - read YOUR access logs and point out signs of attack in plain words:
// people hunting for secret files, attack-looking requests, password guessing, scanner tools, error spikes,
// and anything touching a decoy (canary) path. Works on common web-server log lines and on JSON-lines
// exports (Cloudflare, Vercel, nginx/Apache, most hosts). Nothing leaves your machine.
// Usage: node log-scan.mjs access.log [--canary /admin-old,/old-backup] [--top 10] [--json]
// Logs contain visitor IP addresses (personal data): keep the output private.
import fs from 'node:fs';
import readline from 'node:readline';
import { parseArgs, finding, saveFindings } from './lib/common.mjs';

const args = parseArgs(); const file = args._[0]; if (!file) { console.log('usage: log-scan.mjs <logfile> [--canary /path,/path] [--top 10]'); process.exit(64); }
const canaries = String(args.canary && args.canary !== true ? args.canary : '').split(',').map(s => s.trim()).filter(Boolean); const top = parseInt(args.top || '10', 10);
// decoys registered with canary.mjs are watched automatically
let tokens = []; try { const c = JSON.parse(fs.readFileSync('.shieldhack/canaries.json', 'utf8')); for (const p of c.paths || []) if (!canaries.includes(p)) canaries.push(p); tokens = (c.tokens || []).map(t => t.token); } catch { /* none registered */ }
const COMBINED = /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+)[^"]*" (\d{3}) \S+(?: "[^"]*" "([^"]*)")?/;
const pickKey = (o, keys) => { for (const k of keys) if (o[k] != null) return o[k]; return undefined; };
function parse(line) {
  if (line[0] === '{') { try { const o = JSON.parse(line); const req = o.request || o.httpRequest || {};
    return { ip: String(pickKey(o, ['ClientIP', 'ip', 'remote_addr', 'clientIp', 'client_ip', 'remoteAddr', 'x_forwarded_for']) ?? pickKey(req, ['remoteIp', 'ip']) ?? '?'), method: String(pickKey(o, ['ClientRequestMethod', 'method', 'request_method', 'requestMethod']) ?? pickKey(req, ['requestMethod', 'method']) ?? '?'),
      path: String(pickKey(o, ['ClientRequestURI', 'path', 'url', 'uri', 'request_uri', 'requestPath']) ?? pickKey(req, ['requestUrl', 'url', 'path']) ?? '?'), status: parseInt(pickKey(o, ['EdgeResponseStatus', 'status', 'statusCode', 'response_status', 'responseStatusCode']) ?? pickKey(req, ['status']) ?? 0, 10),
      ua: String(pickKey(o, ['ClientRequestUserAgent', 'user_agent', 'userAgent', 'ua', 'http_user_agent']) ?? pickKey(req, ['userAgent']) ?? '') }; } catch { return null; } }
  const m = line.match(COMBINED); return m ? { ip: m[1], method: m[3], path: m[4], status: +m[5], ua: m[6] || '' } : null;
}
const dec = s => { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch { return s; } };
const SECRET_PATH = /\/\.env|\/\.git\/|\/\.aws|\/\.ssh|id_rsa|wp-config|\/phpmyadmin|\/actuator|\.DS_Store|\/backup|dump\.sql|\.sql(\.gz)?$|\/etc\/passwd|\/config\.json|serviceAccount|\/server-status|\/\.npmrc|\/debug\b/i;
const CMS_PROBE = /\/wp-admin|\/wp-login|\/xmlrpc\.php|\/administrator\/|\/cgi-bin\/|\/vendor\/phpunit/i;
const ATTACK = [['database injection', /union[\s(]+select|\bor\s+1\s*=\s*1|sleep\s*\(|information_schema|benchmark\s*\(|;\s*drop\s+table/i], ['script injection', /<script|onerror\s*=|javascript:|<img[^>]+src/i], ['path traversal', /\.\.\/|\.\.\\|%2e%2e/i], ['command injection', /;\s*(cat|ls|id|wget|curl)\b|\|\s*(id|sh|bash)\b|\$\(|`[^`]+`/i], ['internal-address fetch', /169\.254\.169\.254|metadata\.google|localhost:\d+|127\.0\.0\.1/i], ['template / code injection', /\{\{.*\}\}|\$\{jndi:|<%=|__proto__|constructor\.prototype/i]];
const SCANNER_UA = /sqlmap|nikto|nuclei|nmap|masscan|zgrab|wpscan|dirbuster|gobuster|ffuf|feroxbuster|acunetix|nessus|openvas|burp|zap\b|hydra|httpx|whatweb/i;
const AUTH_PATH = /login|signin|sign-in|auth|token|otp|verify|reset|password|session/i;

const ips = new Map(); const g = ip => { if (!ips.has(ip)) ips.set(ip, { n: 0, secret: 0, cms: 0, attack: 0, kinds: new Set(), authFail: 0, scanner: false, canary: 0, s5: 0 }); return ips.get(ip); };
let total = 0, bad = 0, s5 = 0; const leak = []; const attack500 = new Map(); const s5paths = new Map(); const canaryHits = [];
const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
for await (const line of rl) { if (!line.trim()) continue; const e = parse(line); if (!e || !e.status) { bad++; continue; } total++;
  const s = g(e.ip); s.n++; const p = dec(e.path);
  if (tokens.length && tokens.some(t => line.includes(t))) { s.canary++; if (canaryHits.length < 20) canaryHits.push({ ip: e.ip, path: '(decoy value presented) ' + e.path.split('?')[0].slice(0, 60), status: e.status }); }
  if (SECRET_PATH.test(p)) { s.secret++; if (e.status === 200 && leak.length < 20) leak.push({ ip: e.ip, path: e.path.slice(0, 120) }); }
  if (CMS_PROBE.test(p)) s.cms++;
  for (const [kind, re] of ATTACK) if (re.test(p)) { s.attack++; s.kinds.add(kind); if (e.status >= 500) { const k = e.path.split('?')[0]; attack500.set(k, (attack500.get(k) || 0) + 1); } break; }
  if ((e.status === 401 || e.status === 403 || e.status === 429) && AUTH_PATH.test(p)) s.authFail++;
  if (SCANNER_UA.test(e.ua)) s.scanner = true;
  if (canaries.some(c => p.split('?')[0] === c || p.startsWith(c + '/'))) { s.canary++; if (canaryHits.length < 20) canaryHits.push({ ip: e.ip, path: e.path.slice(0, 80), status: e.status }); }
  if (e.status >= 500) { s5++; s.s5++; const k = e.path.split('?')[0]; s5paths.set(k, (s5paths.get(k) || 0) + 1); }
}
if (!total) { console.error(`No log lines understood (${bad} skipped). Supported: common/combined web-server format, or one JSON object per line.`); process.exit(2); }
const score = s => s.canary * 50 + s.secret * 5 + s.attack * 5 + (s.authFail >= 20 ? s.authFail : 0) + (s.scanner ? 20 : 0) + s.cms;
const ranked = [...ips.entries()].map(([ip, s]) => ({ ip, ...s, kinds: [...s.kinds], score: score(s) })).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
const sum = k => ranked.reduce((a, x) => a + x[k], 0); const guessers = ranked.filter(x => x.authFail >= 20);
const out = []; const F = o => out.push(finding({ tool: 'log-scan', area: 'Monitoring', file, ...o }));
if (leak.length) F({ rule: 'logs/secret-file-served', severity: 'critical', status: 'confirmed', title: `A request for a secret-looking file got a normal "200 OK" answer (${leak.length} time(s))`, evidence: leak.slice(0, 3).map(l => l.path).join(', '), fix: 'Open that URL yourself now. If it returns real content: remove the file, block the path, rotate everything inside it, and start incident mode.', refs: ['control 18', 'step 23'] });
if (canaryHits.length) F({ rule: 'logs/canary-hit', severity: 'high', status: 'confirmed', title: `Someone touched a decoy ${canaryHits.length} time(s)`, evidence: canaryHits.slice(0, 3).map(c => `${c.path} -> ${c.status}`).join(', '), fix: 'Nobody legitimate uses that path. Block the address and look at everything else it requested.', refs: ['control 44', 'control 78'] });
if (attack500.size) F({ rule: 'logs/attack-caused-error', severity: 'high', status: 'suspected', title: `Attack-looking requests made the server crash on ${attack500.size} path(s): a real weakness may be there`, evidence: [...attack500.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([p, n]) => `${p} (${n})`).join(', '), fix: 'Review input handling on those paths first (validation, parameterized queries), then re-run the scans.', refs: ['control 6', 'control 7'] });
if (guessers.length) F({ rule: 'logs/password-guessing', severity: guessers.some(x => x.authFail >= 200) ? 'high' : 'medium', status: 'suspected', title: `Possible password guessing: ${guessers.length} address(es) with 20+ refused login-type requests`, evidence: `largest: ${Math.max(...guessers.map(x => x.authFail))} refusals from one address`, fix: 'Confirm rate limits and lockout work (rate-test.mjs), add a bot check after failures, and warn affected users if any login succeeded afterwards.', refs: ['control 11', 'step 12'] });
if (sum('secret') + sum('attack') > 0) F({ rule: 'logs/probing', severity: 'low', status: 'suspected', title: `Probing seen: ${sum('secret')} request(s) for secret files, ${sum('attack')} attack-looking request(s) from ${ranked.filter(x => x.secret || x.attack).length} address(es)`, fix: 'Normal internet background noise if everything was refused. Make sure an edge firewall with managed rules is on, and block repeat offenders.', refs: ['control 34'] });
if (s5 > total * 0.05 && s5 > 20) F({ rule: 'logs/error-spike', severity: 'medium', status: 'suspected', title: `${s5} server errors (${(100 * s5 / total).toFixed(1)}% of requests)`, evidence: [...s5paths.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p, n]) => `${p} (${n})`).join(', '), fix: 'Find the cause: errors can be an attack in progress, or can leak details to attackers.', refs: ['control 15'] });
if (!args['no-save']) saveFindings('log-scan', out, process.cwd(), { tested: ['Monitoring:access-logs'] });
if (args.json) { console.log(JSON.stringify({ total, ranked: ranked.slice(0, top), findings: out }, null, 2)); process.exit(0); }
console.log(`Read ${total} requests from ${ips.size} address(es)${bad ? ` (${bad} lines not understood)` : ''}.\n`);
const say = (ok, t) => console.log(`${ok ? 'OK   ' : 'LOOK '} ${t}`);
say(!leak.length, leak.length ? `SECRET FILE SERVED: ${leak.length} request(s) for secret-looking files got 200 OK -> ${leak.slice(0, 3).map(l => l.path).join(', ')}` : 'No secret-looking file was served.');
say(!canaryHits.length, canaries.length || tokens.length ? (canaryHits.length ? `Decoy touched ${canaryHits.length} time(s).` : `No decoy was touched (${canaries.length} address(es), ${tokens.length} value(s) watched).`) : 'No decoys set up yet (canary.mjs add-path /admin-old).');
say(!attack500.size, attack500.size ? `Attack-looking requests caused server errors on: ${[...attack500.keys()].slice(0, 4).join(', ')}` : 'No attack-looking request crashed the server.');
say(!guessers.length, guessers.length ? `Possible password guessing from ${guessers.length} address(es).` : 'No sign of mass password guessing.');
say(true, `Background probing: ${sum('secret')} secret-file request(s), ${sum('attack')} attack-looking request(s), ${sum('cms')} CMS probe(s), ${ranked.filter(x => x.scanner).length} address(es) using scanner tools.`);
say(!(s5 > total * 0.05 && s5 > 20), `Server errors: ${s5} (${(100 * s5 / total).toFixed(1)}%).`);
if (ranked.length) { console.log(`\nTop ${Math.min(top, ranked.length)} addresses to consider blocking at your edge firewall:`);
  for (const x of ranked.slice(0, top)) console.log(`  ${x.ip.padEnd(40)} requests ${String(x.n).padEnd(6)} ${[x.canary && `decoy ${x.canary}`, x.secret && `secret-files ${x.secret}`, x.attack && `attacks ${x.attack} (${x.kinds.join('/')})`, x.authFail >= 20 && `login refusals ${x.authFail}`, x.scanner && 'scanner tool', x.cms && `CMS probes ${x.cms}`].filter(Boolean).join(', ')}`); }
console.log('\nCheck an address is not your own office, monitor or a search engine before blocking it.');
process.exit(out.some(f => f.status === 'confirmed') ? 1 : 0);
