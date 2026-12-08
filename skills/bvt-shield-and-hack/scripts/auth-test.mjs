#!/usr/bin/env node
// BVT SHIELD & HACK - three login-flow checks for YOUR app, with a TEST account, on staging/local.
//   logout   does the old session really stop working after logout?
//   enum     does the login / forgot-password form reveal which emails have accounts?
//   csrf     does the server accept a state-changing request that claims to come from another website?
// Usage:
//   node auth-test.mjs logout --protected http://localhost:3000/api/me --logout http://localhost:3000/api/logout --header "Cookie: $COOKIE_A"
//   node auth-test.mjs enum   --url http://localhost:3000/api/forgot --known '{"email":"test-a@example.com"}' --unknown '{"email":"nobody-zz@example.com"}'
//   node auth-test.mjs csrf   --url http://localhost:3000/api/profile --method POST --body '{"name":"T"}' --header "Cookie: $COOKIE_A"
// Ownership proof required unless local. "$NAME" in --header is read from the environment.
import { parseArgs, fetchT, finding, saveFindings, printFindings } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const a = parseArgs(); const mode = a._[0]; const UA = 'bvt-shield-and-hack-auth-test/1.0 (owner self-test)';
const hdr = () => { const h = { 'user-agent': UA }; if (a.header && a.header !== true) { const raw = String(a.header).replace(/\$\{?([A-Z0-9_]+)\}?/g, (_, k) => process.env[k] ?? ''); const i = raw.indexOf(':'); if (i > 0) h[raw.slice(0, i).trim().toLowerCase()] = raw.slice(i + 1).trim(); } return h; };
const call = async (url, { method = 'GET', headers = {}, body } = {}) => { const t0 = Date.now(); const r = await fetchT(String(url), { method, headers: { ...headers, ...(body ? { 'content-type': 'application/json' } : {}) }, body, redirect: 'manual' }, 20000); const t = await r.text(); return { status: r.status, len: t.length, ms: Date.now() - t0, text: t }; };
const ok2 = s => s >= 200 && s < 300; const out = []; let verdict = ''; let tool = 'auth-test:' + mode; let tested = [];
const F = o => out.push(finding({ area: 'Auth', tool, ...o }));

if (mode === 'logout') {
  if (!a.protected || !a.logout) { console.log('usage: auth-test.mjs logout --protected <url> --logout <url> [--logout-method POST] --header "Cookie: $COOKIE_A"'); process.exit(64); }
  const scope = requireScope(String(a.protected), { active: true }); requireScope(String(a.logout), { active: true }); tool += ':' + scope.host; tested = ['Auth:logout'];
  const before = await call(a.protected, { headers: hdr() }); if (!ok2(before.status)) { console.error(`The protected page did not open with this session (HTTP ${before.status}). Use a fresh test session.`); process.exit(2); }
  const lo = await call(a.logout, { method: String(a['logout-method'] || 'POST').toUpperCase(), headers: hdr() });
  const after = await call(a.protected, { headers: hdr() });
  if (ok2(after.status)) { verdict = `FAIL  the old session still works after logout (logout answered ${lo.status}, protected page ${after.status})`;
    F({ rule: 'auth/logout-not-enforced', severity: 'high', status: 'confirmed', title: 'A session keeps working after logout', url: String(a.protected), key: String(a.protected), evidence: `protected ${before.status} -> logout ${lo.status} -> protected again ${after.status} with the same session`, fix: 'Delete or revoke the session on the server at logout (do not just clear the cookie in the browser). For tokens, keep them short-lived and keep a revocation list.', refs: ['control 22', 'step 1', 'CWE-613'] }); }
  else verdict = `PASS  after logout the old session is refused (HTTP ${after.status})`;
} else if (mode === 'enum') {
  if (!a.url || !a.known || !a.unknown) { console.log('usage: auth-test.mjs enum --url <login-or-forgot-url> --known \'{"email":"real-test@..."}\' --unknown \'{"email":"nobody@..."}\''); process.exit(64); }
  const scope = requireScope(String(a.url), { active: true }); tool += ':' + scope.host; tested = ['Auth:account-enumeration'];
  const K = [], U = []; for (let i = 0; i < 3; i++) { K.push(await call(a.url, { method: 'POST', headers: hdr(), body: String(a.known) })); U.push(await call(a.url, { method: 'POST', headers: hdr(), body: String(a.unknown) })); }
  const med = l => l.map(x => x.ms).sort((x, y) => x - y)[1]; const sDiff = K[0].status !== U[0].status; const bDiff = Math.abs(K[0].len - U[0].len) > 2 && K[0].text.replace(/[\w.+-]+@[\w.-]+/g, '') !== U[0].text.replace(/[\w.+-]+@[\w.-]+/g, ''); const tDiff = Math.abs(med(K) - med(U));
  if (sDiff || bDiff) { verdict = `FAIL  the reply is different for a registered and an unregistered email (${sDiff ? `status ${K[0].status} vs ${U[0].status}` : `reply length ${K[0].len} vs ${U[0].len}`})`;
    F({ rule: 'auth/account-enumeration', severity: 'medium', status: 'confirmed', title: 'The form reveals which emails have accounts', url: String(a.url), key: String(a.url), evidence: sDiff ? `HTTP ${K[0].status} for a known email, ${U[0].status} for an unknown one` : `different reply text (${K[0].len} vs ${U[0].len} characters)`, fix: 'Always answer the same way ("If that email exists, we sent a link") with the same status, and do the slow work in the background.', refs: ['control 12', 'step 17', 'CWE-204'] }); }
  else if (tDiff > 300) { verdict = `LOOK  same reply, but timing differs by about ${tDiff} ms between known and unknown emails`;
    F({ rule: 'auth/enumeration-timing', severity: 'low', status: 'suspected', title: 'Reply time may reveal which emails have accounts', url: String(a.url), key: String(a.url), evidence: `median ${med(K)} ms vs ${med(U)} ms`, fix: 'Do the same amount of work for both cases, or move the work to a background job.', refs: ['control 12'] }); }
  else verdict = `PASS  known and unknown emails get the same reply (HTTP ${K[0].status}, ${K[0].len} characters, timing within ${tDiff} ms)`;
} else if (mode === 'csrf') {
  if (!a.url) { console.log('usage: auth-test.mjs csrf --url <state-changing-url> [--method POST] [--body json] --header "Cookie: $COOKIE_A"'); process.exit(64); }
  const scope = requireScope(String(a.url), { active: true }); tool += ':' + scope.host; tested = ['Auth:cross-site-request']; const h = hdr();
  if (!h.cookie) { console.log('SKIP  this check only applies to cookie-based sessions. Pass the test user\'s session cookie with --header "Cookie: $COOKIE_A". (Apps that send a bearer token in a header are not exposed to this attack.)'); process.exit(0); }
  const method = String(a.method || 'POST').toUpperCase(); const body = a.body && a.body !== true ? String(a.body) : undefined;
  const r = await call(a.url, { method, body, headers: { ...h, origin: 'https://shield-hack-cross-site.example', referer: 'https://shield-hack-cross-site.example/page', 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'cors' } });
  if (ok2(r.status)) { verdict = `LOOK  the server accepted a ${method} that says it came from another website (HTTP ${r.status})`;
    F({ rule: 'auth/cross-site-accepted', severity: 'medium', status: 'suspected', title: 'The server accepts state-changing requests marked as coming from another website', url: String(a.url), key: String(a.url), evidence: `${method} with Origin of another site and the test session -> HTTP ${r.status}`, fix: 'On every state-changing request check the Origin (or Sec-Fetch-Site) header against your own site, or require a CSRF token. SameSite cookies help in browsers but are not a full defence; confirm the session cookie is SameSite=Lax or Strict (web-check.mjs shows it).', refs: ['control 10', 'step 16', 'CWE-352'] }); }
  else verdict = `PASS  the cross-site request was refused (HTTP ${r.status})`;
} else { console.log('usage: auth-test.mjs logout|enum|csrf ...   (see the top of this file)'); process.exit(64); }

if (!a['no-save']) saveFindings(tool, out, process.cwd(), { tested });
console.log(verdict); if (out.length) printFindings(out);
process.exit(out.some(f => f.status === 'confirmed') ? 1 : 0);
