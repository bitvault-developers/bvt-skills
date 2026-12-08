// EYE audits, part G: leaks (seed phrases, private keys, API secrets), dpdp (India DPDP-style consent), zap (OWASP ZAP baseline, passive).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { gotoSettled, clickCookieBanner, SKILL_DIR } from './core.mjs';
import { openPage } from './audits-a.mjs';
import { consent } from './audits-b.mjs';

// ---------- leak patterns ----------
const WORDS = new Set(fs.readFileSync(path.join(SKILL_DIR, 'assets', 'bip39-english.txt'), 'utf8').split('\n').filter((w) => w && !w.startsWith('#')));
const PATTERNS = [
  ['HIGH', 'private key (PEM)', /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/g],
  ['HIGH', 'AWS access key', /\bAKIA[0-9A-Z]{16}\b/g],
  ['HIGH', 'Stripe live secret key', /\b(?:sk|rk)_live_[0-9a-zA-Z]{20,}\b/g],
  ['MEDIUM', 'Stripe test secret key', /\bsk_test_[0-9a-zA-Z]{20,}\b/g],
  ['HIGH', 'GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/g],
  ['HIGH', 'Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g],
  ['HIGH', 'Telegram bot token', /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/g],
  ['HIGH', 'Anthropic API key', /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g],
  ['HIGH', 'OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/g],
  ['HIGH', 'SendGrid API key', /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\b/g],
  ['HIGH', 'Razorpay or payment secret in code', /\b(?:razorpay|rzp)[_-]?(?:key[_-]?)?secret["']?\s*[:=]\s*["'][A-Za-z0-9]{16,}["']/gi],
  ['NOTE', 'Google / Firebase web API key (public by design: check its API and referrer limits)', /\bAIza[0-9A-Za-z_-]{35}\b/g],
];
const KEYWORD = /(priv(ate)?[_-]?key|secret|mnemonic|seed|wallet[_-]?key|signer|pk)\W{0,12}$/i;
const mask = (v) => { const s = String(v); return s.length <= 10 ? `${s.slice(0, 2)}...` : `${s.slice(0, 4)}...${s.slice(-2)} (${s.length} chars)`; };

export function scanText(text, where, out, { storageKey = '' } = {}) {
  const t = String(text || ''); if (!t) return;
  // seed phrases: 12-24 words in a row from the BIP-39 list, separated only by spaces, commas or quotes
  const re = /[a-z]{3,8}/g; let run = []; let lastEnd = -1; let m;
  const flush = () => { if (run.length >= 12) out.push({ level: 'HIGH', what: `seed phrase (${run.length} BIP-39 words in a row)`, where, sample: `${run[0].w} ${run[1].w} ... ${run[run.length - 1].w}` }); run = []; };
  while ((m = re.exec(t))) {
    const w = m[0]; const sep = lastEnd < 0 ? '' : t.slice(lastEnd, m.index); const wordStart = m.index === 0 || !/[a-z]/i.test(t[m.index - 1]); const wordEnd = !/[a-z]/i.test(t[m.index + w.length] || '');
    if (WORDS.has(w) && wordStart && wordEnd && (run.length === 0 || /^[\s,"'\\[\]]{1,6}$/.test(sep))) run.push({ w }); else { flush(); if (WORDS.has(w) && wordStart && wordEnd) run.push({ w }); }
    lastEnd = m.index + w.length; if (run.length > 30) flush();
  }
  flush();
  for (const [level, what, rx] of PATTERNS) for (const x of t.matchAll(rx)) out.push({ level, what, where, sample: mask(x[0]) });
  // 64-hex values only where they look like keys (a tx hash is also 64 hex): a key-like name right before it, or a key-like storage name
  for (const x of t.matchAll(/\b(?:0x)?[0-9a-fA-F]{64}\b/g)) {
    const before = t.slice(Math.max(0, x.index - 40), x.index);
    if (KEYWORD.test(before) || /(priv|secret|mnemonic|seed|wallet|signer)/i.test(storageKey)) out.push({ level: 'HIGH', what: 'private key (64 hex) next to a key-like name', where, sample: mask(x[0]) });
  }
  if (storageKey && /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./.test(t)) out.push({ level: 'NOTE', what: 'login token (JWT) in browser storage: any script on the page can read it (XSS risk); an HttpOnly cookie is safer', where, sample: mask(t.match(/eyJ[A-Za-z0-9_.-]+/)[0]) });
}

export function scanHar(file) {
  const har = JSON.parse(fs.readFileSync(file, 'utf8')); const out = []; let n = 0;
  for (const e of (har.log && har.log.entries) || []) {
    n++; const u = e.request && e.request.url; scanText(u, `request URL ${String(u).slice(0, 100)}`, out);
    if (e.request && e.request.postData && e.request.postData.text) scanText(e.request.postData.text, `request body to ${String(u).slice(0, 80)}`, out);
    const c = e.response && e.response.content; if (c && c.text) { const body = c.encoding === 'base64' ? Buffer.from(c.text, 'base64').toString('utf8') : c.text; if (body.length < 8e6) scanText(body, `response from ${String(u).slice(0, 80)}`, out); }
  }
  return { out, entries: n };
}

function report(title, found, scanned, extra = []) {
  const uniq = []; const seen = new Set(); for (const f of found) { const k = `${f.level}|${f.what}|${f.where}|${f.sample}`; if (!seen.has(k)) { seen.add(k); uniq.push(f); } }
  const high = uniq.filter((f) => f.level === 'HIGH'); const med = uniq.filter((f) => f.level === 'MEDIUM'); const note = uniq.filter((f) => f.level === 'NOTE');
  const md = [`# Leak check: ${title}`, '', `Looked in: ${scanned.join(', ')}.`, '', `${high.length} high, ${med.length} medium, ${note.length} note.`, '',
    ...uniq.slice(0, 60).map((f) => `- [${f.level}] ${f.what} in ${f.where}: ${f.sample}`), ...extra, '',
    high.length ? 'A seed phrase or private key in a page, script, storage or log is a total loss for whoever owns it: move it to the server or the wallet\'s secure storage, rotate the key, and never ship it to the browser.' : 'No high-risk secret found.',
    'Values are shown masked. Nothing was copied anywhere else.'];
  return { pass: high.length === 0, md, data: { findings: uniq.map(({ level, what, where }) => ({ level, what, where })), counts: { high: high.length, medium: med.length, note: note.length } } };
}

export async function leaks(ctx) {
  const url = ctx.urls[0]; const found = []; const { context, page, collected } = await openPage(ctx); const bodies = []; const consoleLines = [];
  page.on('console', (m) => consoleLines.push(m.text()));
  page.on('response', async (r) => { try { const ct = r.headers()['content-type'] || ''; if (!/javascript|json|text\/plain|text\/html/.test(ct)) return; const b = await r.body(); if (b.length < 6e6 && bodies.reduce((a, x) => a + x.len, 0) < 6e7) bodies.push({ url: r.url(), text: b.toString('utf8'), len: b.length }); } catch { /* gone */ } });
  try {
    await gotoSettled(page, url); await page.waitForTimeout(Number(ctx.flags.wait || 2000));
    const store = await page.evaluate(async () => {
      const kv = (s) => { const o = []; for (let i = 0; i < s.length; i++) { const k = s.key(i); o.push([k, s.getItem(k)]); } return o; };
      const idb = []; try { for (const d of (await indexedDB.databases()) || []) { if (!d.name) continue; await new Promise((res) => { const rq = indexedDB.open(d.name); rq.onerror = () => res(); rq.onsuccess = () => { const db = rq.result; const names = [...db.objectStoreNames]; if (!names.length) { db.close(); return res(); } const tx = db.transaction(names, 'readonly'); let left = names.length;
        for (const n of names) { const g = tx.objectStore(n).getAll(null, 200); g.onsuccess = () => { idb.push([`${d.name}/${n}`, JSON.stringify(g.result).slice(0, 2e6)]); if (!--left) { db.close(); res(); } }; g.onerror = () => { if (!--left) { db.close(); res(); } }; } }; }); } } catch { /* no IndexedDB */ }
      return { local: kv(localStorage), session: kv(sessionStorage), cookie: document.cookie, idb, href: location.href, globals: Object.keys(window).filter((k) => /mnemonic|seed|priv|secret/i.test(k)) };
    });
    for (const [k, v] of store.local) { scanText(v, `localStorage "${k}"`, found, { storageKey: k }); if (/^(mnemonic|seed|seedphrase|privatekey|private_key|privkey)$/i.test(k)) found.push({ level: 'HIGH', what: 'a seed or private key is stored in the browser', where: `localStorage "${k}"`, sample: mask(v) }); }
    for (const [k, v] of store.session) scanText(v, `sessionStorage "${k}"`, found, { storageKey: k });
    for (const [k, v] of store.idb) scanText(v, `IndexedDB ${k}`, found, { storageKey: k });
    scanText(store.cookie, 'cookies readable by scripts', found, { storageKey: 'cookie' }); scanText(store.href, 'page URL', found);
    for (const g of store.globals) found.push({ level: 'MEDIUM', what: `a global variable named "${g}"`, where: 'window', sample: g });
    for (const b of bodies) scanText(b.text, `${/\.js(\?|$)/.test(b.url) ? 'script' : 'response'} ${b.url.slice(0, 100)}`, found);
    for (const l of consoleLines) scanText(l, 'browser console', found);
    for (const r of collected.requests) scanText(r.url, `request URL ${r.url.slice(0, 80)}`, found);
    return report(url, found, ['localStorage', 'sessionStorage', 'IndexedDB', 'cookies', 'page URL', `${bodies.length} script/JSON response(s)`, `${consoleLines.length} console line(s)`, `${collected.requests.length} request URL(s)`]);
  } finally { await context.close(); }
}
export function leaksFromHar(file) { const { out, entries } = scanHar(file); return report(file, out, [`${entries} recorded request(s) and response(s) in the HAR file`]); }

// ---------- DPDP (India) consent check ----------
// Built on the consent audit, made stricter: no tracker before a choice, a privacy notice reachable from the first screen,
// refusing as easy as accepting, nothing tracks after refusing, a way to change the choice later. Evidence, not legal advice.
export async function dpdp(ctx) {
  const base = await consent(ctx); const url = ctx.urls[0]; const P = base.data.passes; const issues = [...base.data.issues]; const notes = [];
  const { context, page } = await openPage(ctx);
  let info;
  try {
    await gotoSettled(page, url); const shot = path.join(ctx.dir, 'dpdp-first-screen.png'); await page.screenshot({ path: shot });
    info = await page.evaluate(() => {
      const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const txt = (el) => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      const links = [...document.querySelectorAll('a,button,[role=button],[role=link]')].filter(vis).map(txt);
      return { notice: links.find((t) => /privacy (policy|notice|statement)|data protection|cookie (policy|notice)|personal data|गोपनीयता/i.test(t)) || '',
        manage: links.find((t) => /(cookie|privacy|consent) (settings|preferences|choices)|manage (cookies|consent|preferences)|withdraw/i.test(t)) || '',
        lang: document.documentElement.lang || '', langSwitch: links.some((t) => /^(english|हिन्दी|hindi|தமிழ்|తెలుగు|বাংলা|मराठी|ગુજરાતી|ಕನ್ನಡ|മലയാളം|ਪੰਜਾਬੀ|ଓଡ଼ିଆ|اردو|অসমীয়া|language|भाषा)$/i.test(t)) };
    });
    await clickCookieBanner(page, 'accept'); await page.waitForTimeout(1200);
    const after = await page.evaluate(() => [...document.querySelectorAll('a,button,[role=button]')].map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim()).find((t) => /(cookie|privacy|consent) (settings|preferences|choices)|manage (cookies|consent|preferences)|withdraw/i.test(t)) || '');
    info.manageAfter = after; info.shot = shot;
  } finally { await context.close(); }
  if (!info.notice) issues.push('No link to a privacy notice was found on the first screen (look for "Privacy notice" / "Privacy policy"). People should see what data is collected and why before they agree.');
  if (P.accept.clicked && !info.manage && !info.manageAfter) notes.push('No "cookie settings" or "withdraw consent" control was found after accepting. Withdrawing should be as easy as giving consent.');
  if (P.reject.clicked && P.reject.cookies.some((c) => c.thirdParty)) issues.push(`Third-party cookies are still set after refusing: ${[...new Set(P.reject.cookies.filter((c) => c.thirdParty).map((c) => c.domain))].slice(0, 5).join(', ')}`);
  notes.push(`Page language: ${info.lang || 'not set'}${info.langSwitch ? '; a language switch was found' : ''}. A notice in English or one of India\'s 22 scheduled languages is expected; set <html lang>.`);
  notes.push('If children can sign up, verifiable parental consent is needed; this check cannot see that.');
  const md = [`# DPDP consent check (India): ${url}`, '', ...issues.map((i) => `- [FAIL] ${i}`), ...notes.map((n) => `- [NOTE] ${n}`), '', `Privacy notice link: ${info.notice || 'not found'}. Change-your-choice control: ${info.manage || info.manageAfter || 'not found'}.`,
    `First screen: ${info.shot}`, '', '## From the consent check', ...base.md.slice(2).filter((l) => l && !/legal advice/.test(l)), '',
    'Timeline (per India\'s PIB, 17 Nov 2025, and law-firm summaries of the Gazette): the DPDP Rules were notified in November 2025 with an 18-month phase-in; notice and consent duties apply from about May 2027. This is evidence for you, not legal advice: confirm with a lawyer.'];
  return { pass: issues.length === 0, md, data: { url, issues, notes, info, consent: base.data } };
}

// ---------- OWASP ZAP baseline (passive): own sites only ----------
export async function zap(ctx) {
  const url = ctx.urls[0]; const docker = spawnSync('docker', ['info'], { stdio: 'ignore', timeout: 20000 });
  const tpl = path.join(SKILL_DIR, 'templates', 'zap-baseline.yml');
  if (docker.status !== 0) throw new Error(`ZAP baseline needs Docker running on this machine (none here). Two ways:\n  1. Your PC with Docker Desktop: docker run --rm -t zaproxy/zap-stable zap-baseline.py -t ${url} -I\n  2. GitHub Actions on every push: copy ${tpl} to .github/workflows/ (it runs zaproxy/action-baseline, passive only).`);
  const target = process.platform === 'linux' ? url : url.replace(/\/\/(localhost|127\.0\.0\.1)/, '//host.docker.internal');
  const args = ['run', '--rm', ...(process.platform === 'linux' ? ['--network', 'host'] : []), '-v', `${ctx.dir}:/zap/wrk:rw`, '-t', 'zaproxy/zap-stable', 'zap-baseline.py', '-t', target, '-J', 'zap.json', '-r', 'zap.html', '-I'];
  try { execFileSync('docker', args, { stdio: 'ignore', timeout: Number(ctx.flags.minutes || 10) * 60000 }); } catch { /* -I: warnings do not fail; a real error leaves no zap.json */ }
  const jf = path.join(ctx.dir, 'zap.json'); if (!fs.existsSync(jf)) throw new Error(`ZAP did not write a report. Try by hand: docker ${args.join(' ')}`);
  const j = JSON.parse(fs.readFileSync(jf, 'utf8')); const alerts = (j.site || []).flatMap((s) => s.alerts || []);
  const by = (r) => alerts.filter((a) => String(a.riskdesc || '').startsWith(r));
  const md = [`# ZAP baseline (passive) for ${url}`, '', `${by('High').length} high, ${by('Medium').length} medium, ${by('Low').length} low, ${by('Informational').length} info.`, '', ...alerts.slice(0, 40).map((a) => `- [${String(a.riskdesc).split(' ')[0]}] ${a.alert} (${a.count || (a.instances || []).length} place(s))`), '', `Full report: ${path.join(ctx.dir, 'zap.html')}`, 'Passive scan only: it read what the site sends; it did not attack anything.'];
  return { pass: by('High').length === 0, md, data: { url, alerts: alerts.map((a) => ({ risk: a.riskdesc, alert: a.alert, count: a.count })) } };
}
