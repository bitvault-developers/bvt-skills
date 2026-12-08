// Flow engine: plain JSON steps -> Playwright actions, and -> @playwright/test code.
import fs from 'node:fs';
import path from 'node:path';
import { assertAllowed, clickCookieBanner, gotoSettled, redact, registerSecret, slug, totp } from './core.mjs';
import { fromMailbox } from './mail.mjs';
import { doIntent, solvedCode } from './intent.mjs';
import { exchangeStep } from './exchange.mjs';
import { wsChaos, passkey } from './chaos.mjs';

// ---------- locators from plain JSON ----------
export function loc(root, t) {
  if (typeof t === 'string') return root.getByText(t).first();
  let base = root;
  if (t.frame) base = root.frameLocator(t.frame);
  if (t.within) base = loc(base, t.within);
  let l;
  if (t.role) l = base.getByRole(t.role, t.name !== undefined ? { name: t.name, exact: Boolean(t.exact) } : {});
  else if (t.label) l = base.getByLabel(t.label, { exact: Boolean(t.exact) });
  else if (t.placeholder) l = base.getByPlaceholder(t.placeholder);
  else if (t.testId) l = base.getByTestId(t.testId);
  else if (t.text) l = base.getByText(t.text, { exact: Boolean(t.exact) });
  else if (t.title) l = base.getByTitle(t.title);
  else if (t.alt) l = base.getByAltText(t.alt);
  else if (t.css) l = base.locator(t.css);
  else throw new Error(`Step target needs one of: role, label, placeholder, testId, text, title, alt, css. Got ${JSON.stringify(t)}`);
  return t.nth !== undefined ? l.nth(t.nth) : l;
}
export const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
export function locCode(t, root = 'page') {
  if (typeof t === 'string') return `${root}.getByText(${q(t)}).first()`;
  let base = root;
  if (t.frame) base = `${base}.frameLocator(${q(t.frame)})`;
  if (t.within) base = locCode(t.within, base);
  let c;
  if (t.role) c = `${base}.getByRole(${q(t.role)}${t.name !== undefined ? `, { name: ${q(t.name)}${t.exact ? ', exact: true' : ''} }` : ''})`;
  else if (t.label) c = `${base}.getByLabel(${q(t.label)}${t.exact ? ', { exact: true }' : ''})`;
  else if (t.placeholder) c = `${base}.getByPlaceholder(${q(t.placeholder)})`;
  else if (t.testId) c = `${base}.getByTestId(${q(t.testId)})`;
  else if (t.text) c = `${base}.getByText(${q(t.text)}${t.exact ? ', { exact: true }' : ''})`;
  else if (t.title) c = `${base}.getByTitle(${q(t.title)})`;
  else if (t.alt) c = `${base}.getByAltText(${q(t.alt)})`;
  else c = `${base}.locator(${q(t.css)})`;
  return t.nth !== undefined ? `${c}.nth(${t.nth})` : c;
}

// ---------- values: ${ENV:NAME}, ${TOTP:NAME}, ${VAR:name}, ${MAILCODE:NAME}, ${MAILLINK:NAME} ----------
const SECRET_RX = /\$\{(ENV|TOTP|MAILCODE|MAILLINK):/;
export const isSecret = (v) => SECRET_RX.test(String(v ?? ''));
export async function value(v, vars = {}, st = null) {
  let s = String(v ?? '');
  for (const m of [...s.matchAll(/\$\{(ENV|TOTP|VAR|MAILCODE|MAILLINK):([A-Za-z0-9_]+)\}/g)]) {
    let r;
    if (m[1] === 'VAR') { r = vars[m[2]]; if (r === undefined) throw new Error(`Flow needs --var ${m[2]}=...`); }
    else if (m[1] === 'MAILCODE' || m[1] === 'MAILLINK') {
      const to = process.env[m[2]]; if (!to) throw new Error(`Environment variable ${m[2]} (the test inbox address) is not set.`); if (!st) throw new Error('Email values work only inside a flow.');
      st.mailSince ||= {}; const got = await fromMailbox(m[1], to, { since: st.mailSince[m[1]] || st.startedAt || 0, timeout: Math.max(st.timeout, 30000), flags: st.flags }); st.mailSince[m[1]] = got.created + 1; r = got.value; // a code and a link may come from the same mail
    }
    else { const e = process.env[m[2]]; if (!e) throw new Error(`Environment variable ${m[2]} is not set. Ask the user to set it; never invent a credential.`); r = m[1] === 'TOTP' ? await totp(e) : e; registerSecret(e); registerSecret(r); }
    s = s.replace(m[0], r);
  }
  return s;
}
let VAR_PREFIX = 'process.env.'; // codify with data rows uses row.<name>
function valueCode(v) {
  const s = String(v ?? ''); const only = s.match(/^\$\{(ENV|TOTP|VAR|MAILCODE|MAILLINK):([A-Za-z0-9_]+)\}$/);
  const part = (kind, name) => (kind === 'TOTP' ? `await totp(process.env.${name}!)` : kind === 'MAILCODE' ? `await mailCode(process.env.${name}!)` : kind === 'MAILLINK' ? `await mailLink(process.env.${name}!)` : kind === 'VAR' ? `String(${VAR_PREFIX}${name}${VAR_PREFIX === 'process.env.' ? '!' : ''})` : `process.env.${name}!`);
  if (only) return part(only[1], only[2]);
  if (!/\$\{(ENV|TOTP|VAR|MAILCODE|MAILLINK):/.test(s)) return q(s);
  return '`' + s.replace(/`/g, '\\`').replace(/\$\{(ENV|TOTP|VAR|MAILCODE|MAILLINK):([A-Za-z0-9_]+)\}/g, (_, k, n) => '${' + part(k, n) + '}') + '`';
}

export async function poll(fn, timeout, what) {
  const end = Date.now() + timeout; let last;
  while (Date.now() < end) { try { last = await fn(); if (last === true) return; } catch (e) { last = e.message; } await new Promise((r) => setTimeout(r, 150)); }
  throw new Error(`${what} (waited ${timeout} ms${typeof last === 'string' ? '; last seen: ' + last.slice(0, 120) : ''})`);
}

export function readFlow(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const flow = Array.isArray(raw) ? { steps: raw } : raw;
  if (!Array.isArray(flow.steps)) throw new Error('Flow file needs a "steps" list.');
  flow.name = flow.name || path.basename(file).replace(/\.json$/, '');
  return flow;
}
export const flowHasSecret = (flow) => SECRET_RX.test(JSON.stringify(flow.steps));
export const abs = (base, u) => (/^https?:\/\//.test(u) ? u : new URL(u, base || 'http://localhost').toString());

// s = { base, vars, flags, dir, artifacts, timeout }
export async function doStep(page, step, s) {
  const T = { timeout: s.timeout };
  if (Object.keys(step).every((k) => k === 'note' || k === 'as')) return; // a reminder only
  // v1.9 steps first: their options (delay, freeze, ...) must not be read as other step types
  if (step.wsChaos) return wsChaos(page, step, s);
  if (step.passkey !== undefined || step.expectPasskeys !== undefined) return passkey(page, step, s);
  if (step.exchangeSnapshot !== undefined || step.exchangeCheck !== undefined) return exchangeStep(page, step, s);
  if (step.do) return doIntent(page, step, s, (v) => value(v, s.vars, s));
  const wallet = () => { const w = s.wallets && s.wallets[step.as || s.defaultActor]; if (!w) throw new Error('This step needs a "wallet" block in the flow file (see references/packs-crypto.md).'); return w; };
  if (step.walletReject) { wallet().rejectNext(step.walletReject); return; }
  if (step.expectWalletCall) { const w = wallet(); const want = step.count || 1; return poll(async () => { const n = w.calls.filter((c) => c.method === step.expectWalletCall).length; return n >= want || `seen ${n} call(s)`; }, s.timeout, `Expected the page to call ${step.expectWalletCall}`); }
  // network and time control (set these BEFORE the goto they should affect)
  if (step.mock) { const status = Number(step.status || 200); const body = step.json !== undefined ? { json: step.json } : { body: String(step.body ?? ''), contentType: step.contentType || 'text/plain' }; await page.route(step.mock, (r) => r.fulfill({ status, ...body })); return; }
  if (step.block) { await page.route(step.block, (r) => r.abort()); return; }
  if (step.delay) { const ms = Number(step.ms || 2000); await page.route(step.delay, async (r) => { await new Promise((x) => setTimeout(x, ms)); await r.continue().catch(() => {}); }); return; }
  if (step.unmock) { await page.unroute(step.unmock); return; }
  if (step.clock) { await page.clock.install({ time: new Date(step.clock) }); return; }
  if (step.tick) { await page.clock.runFor(Number(step.tick)); return; }
  if (step.offline !== undefined) { await page.context().setOffline(Boolean(step.offline)); return; }
  if (step.goto !== undefined) { const u = abs(s.base, await value(step.goto, s.vars, s)); assertAllowed(u, s.flags); await gotoSettled(page, u); return; }
  if (step.click) return loc(page, step.click).click(T);
  if (step.dblclick) return loc(page, step.dblclick).dblclick(T);
  if (step.hover) return loc(page, step.hover).hover(T);
  if (step.fill) return loc(page, step.fill).fill(await value(step.value, s.vars, s), T);
  if (step.type) return loc(page, step.type).pressSequentially(await value(step.value, s.vars, s), { ...T, delay: 30 });
  if (step.press) return step.on ? loc(page, step.on).press(step.press, T) : page.keyboard.press(step.press);
  if (step.select) return loc(page, step.select).selectOption(await value(step.value, s.vars), T);
  if (step.check) return loc(page, step.check).check(T);
  if (step.uncheck) return loc(page, step.uncheck).uncheck(T);
  if (step.upload) return loc(page, step.upload).setInputFiles(step.files, T);
  if (step.expectVisible) return loc(page, step.expectVisible).first().waitFor({ state: 'visible', ...T });
  if (step.expectHidden) return loc(page, step.expectHidden).first().waitFor({ state: 'hidden', ...T });
  if (step.expectText) { const want = await value(step.text, s.vars); return poll(async () => { const t = await loc(page, step.expectText).first().innerText({ timeout: 1000 }); return t.includes(want) || t; }, s.timeout, `Expected text "${redact(want)}"`); }
  if (step.expectValue) { const want = await value(step.value, s.vars); return poll(async () => (await loc(page, step.expectValue).first().inputValue({ timeout: 1000 })) === want, s.timeout, 'Expected field value'); }
  if (step.expectCount) return poll(async () => { const n = await loc(page, step.expectCount).count(); return n === step.count || `count is ${n}`; }, s.timeout, `Expected ${step.count} match(es)`);
  if (step.expectUrl) return page.waitForURL(step.expectUrl, T);
  if (step.expectTitle) return poll(async () => { const t = await page.title(); return t.includes(step.expectTitle) || t; }, s.timeout, `Expected title "${step.expectTitle}"`);
  if (step.waitFor) return loc(page, step.waitFor).first().waitFor({ state: 'visible', ...T });
  if (step.wait) return page.waitForTimeout(Number(step.wait));
  if (step.reload) return page.reload({ waitUntil: 'load' });
  if (step.back) return page.goBack({ waitUntil: 'load' });
  if (step.acceptCookies) return clickCookieBanner(page, 'accept');
  if (step.screenshot) { const f = path.join(s.dir, `${slug(step.screenshot)}.png`); await page.screenshot({ path: f, fullPage: true, animations: 'disabled' }); s.artifacts.push(f); return; }
  if (step.snapshot) { const f = path.join(s.dir, `${slug(step.snapshot)}-aria.yml`); fs.writeFileSync(f, await page.locator('body').ariaSnapshot()); s.artifacts.push(f); return; }
  throw new Error(`Unknown step: ${JSON.stringify(step)}`);
}

export function stepCode(step, pg = 'page') {
  if (Object.keys(step).every((k) => k === 'note' || k === 'as')) return '// TODO: see the note above';
  if (step.walletReject) return `wallet.rejectNext(${q(step.walletReject)}); // the next ${step.walletReject} is refused, like a user pressing Reject`;
  if (step.expectWalletCall) return `await expect.poll(() => wallet.calls.filter((c) => c.method === ${q(step.expectWalletCall)}).length).toBeGreaterThanOrEqual(${step.count || 1});`;
  if (step.mock) return `await ${pg}.route(${q(step.mock)}, (r) => r.fulfill({ status: ${Number(step.status || 200)}, ${step.json !== undefined ? `json: ${JSON.stringify(step.json)}` : `body: ${q(step.body ?? '')}, contentType: ${q(step.contentType || 'text/plain')}`} }));`;
  if (step.block) return `await ${pg}.route(${q(step.block)}, (r) => r.abort());`;
  if (step.delay) return `await ${pg}.route(${q(step.delay)}, async (r) => { await new Promise((x) => setTimeout(x, ${Number(step.ms || 2000)})); await r.continue(); });`;
  if (step.unmock) return `await ${pg}.unroute(${q(step.unmock)});`;
  if (step.clock) return `await ${pg}.clock.install({ time: new Date(${q(step.clock)}) });`;
  if (step.tick) return `await ${pg}.clock.runFor(${Number(step.tick)});`;
  if (step.offline !== undefined) return `await ${pg}.context().setOffline(${Boolean(step.offline)});`;
  if (step.do) { const call = { click: 'click()', hover: 'hover()', check: 'check()', uncheck: 'uncheck()', fill: `fill(${valueCode(step.value)})`, select: `selectOption(${valueCode(step.value)})`, expectVisible: null, expectText: null }[step._action];
    if (!step._code) return `// TODO plain-English step not solved yet: "${String(step.do).replace(/\n/g, ' ')}" (run the flow once; the answer is saved, then codify again)`;
    if (step._action === 'expectVisible') return `await expect(${pg}.${step._code}.first()).toBeVisible(); // ${step.do}`;
    if (step._action === 'expectText') return `await expect(${pg}.${step._code}.first()).toContainText(${valueCode(step.text)}); // ${step.do}`;
    return `await ${pg}.${step._code}.${call}; // ${step.do}`; }
  if (step.wsChaos) return `// wsChaos on ${q(step.wsChaos)}: live-feed chaos runs in hands.mjs flow (not codified)`;
  if (step.passkey !== undefined) return step.passkey === 'on' ? `const passkeyCdp = await ${pg}.context().newCDPSession(${pg}); await passkeyCdp.send('WebAuthn.enable'); await passkeyCdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });` : `// passkey ${q(step.passkey)}: see hands.mjs flow`;
  if (step.expectPasskeys !== undefined) return `// expectPasskeys ${step.expectPasskeys}: checked in hands.mjs flow`;
  if (step.exchangeSnapshot !== undefined || step.exchangeCheck !== undefined) return `// exchange money-maths check: run it with hands.mjs flow (lib/exchange.mjs)`;
  if (step.goto !== undefined) return `await ${pg}.goto(${valueCode(step.goto)});`;
  for (const a of ['click', 'dblclick', 'hover', 'check', 'uncheck']) if (step[a]) return `await ${locCode(step[a], pg)}.${a}();`;
  if (step.fill) return `await ${locCode(step.fill, pg)}.fill(${valueCode(step.value)});`;
  if (step.type) return `await ${locCode(step.type, pg)}.pressSequentially(${valueCode(step.value)});`;
  if (step.press) return step.on ? `await ${locCode(step.on, pg)}.press(${q(step.press)});` : `await ${pg}.keyboard.press(${q(step.press)});`;
  if (step.select) return `await ${locCode(step.select, pg)}.selectOption(${valueCode(step.value)});`;
  if (step.upload) return `await ${locCode(step.upload, pg)}.setInputFiles(${JSON.stringify(step.files)});`;
  if (step.expectVisible) return `await expect(${locCode(step.expectVisible, pg)}.first()).toBeVisible();`;
  if (step.expectHidden) return `await expect(${locCode(step.expectHidden, pg)}.first()).toBeHidden();`;
  if (step.expectText) return `await expect(${locCode(step.expectText, pg)}.first()).toContainText(${valueCode(step.text)});`;
  if (step.expectValue) return `await expect(${locCode(step.expectValue, pg)}.first()).toHaveValue(${valueCode(step.value)});`;
  if (step.expectCount) return `await expect(${locCode(step.expectCount, pg)}).toHaveCount(${step.count});`;
  if (step.expectUrl) return `await expect(${pg}).toHaveURL(${step.expectUrl.includes('*') ? `/${step.expectUrl.replace(/[.+?^${}()|[\]\\/]/g, '\\$&').replace(/\*+/g, '.*')}/` : q(step.expectUrl)});`;
  if (step.expectTitle) return `await expect(${pg}).toHaveTitle(new RegExp(${q(step.expectTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))}));`;
  if (step.waitFor) return `await ${locCode(step.waitFor, pg)}.first().waitFor();`;
  if (step.wait) return `await ${pg}.waitForTimeout(${Number(step.wait)}); // TODO: replace this sleep with a real check`;
  if (step.reload) return `await ${pg}.reload();`;
  if (step.back) return `await ${pg}.goBack();`;
  if (step.acceptCookies) return `await ${pg}.getByRole('button', { name: /^(accept|allow all|i agree|got it)/i }).first().click().catch(() => {});`;
  if (step.screenshot) return `await ${pg}.screenshot({ path: test.info().outputPath(${q(slug(step.screenshot) + '.png')}), fullPage: true });`;
  if (step.snapshot) return `await expect(${pg}.locator('body')).toMatchAriaSnapshot({ name: ${q(slug(step.snapshot) + '.aria.yml')} });`;
  return `// unknown step: ${JSON.stringify(step)}`;
}

const ident = (s) => String(s).replace(/[^A-Za-z0-9_]/g, '_').replace(/^(\d)/, '_$1');

export function withSolved(flow, cache) { // plain-English steps get the locator saved in the intent cache
  const fix = (st) => { if (!st || !st.do) return st; const c = solvedCode(cache, st); return { ...st, _code: c ? c.code : null, _action: c ? c.action : null }; };
  return { ...flow, steps: flow.steps.map((st) => (st.together ? { ...st, together: st.together.map(fix) } : fix(st))) };
}
export function codify(flow, rows = null) {
  if (rows) return codifyRows(flow, rows);
  const usesTotp = /\$\{TOTP:/.test(JSON.stringify(flow.steps)); const usesMail = /\$\{MAIL(CODE|LINK):/.test(JSON.stringify(flow.steps));
  const w = Boolean(flow.wallet) && !flow.actors; // the wallet fixture comes from templates/wallet-mock.fixture.ts, saved as tests/support/wallet.ts
  const L = [w ? "import { test, expect } from './support/wallet';" : "import { test, expect } from '@playwright/test';"]; if (usesTotp) L.push("import { totp } from './support/totp';"); if (usesMail) L.push("import { mailCode, mailLink } from './support/mail';");
  L.push('', '// Made by BVT EYE & HANDS from a flow that passed. Keep every expect: they are the test.');
  const actors = flow.actors ? Object.keys(flow.actors) : null;
  if (!actors) {
    L.push(`test(${q(flow.name)}, async ({ page${w ? ', wallet' : ''} }) => {`);
    for (const st of flow.steps) { if (st.note) L.push(`  // ${st.note}`); L.push('  ' + stepCode(st)); }
    L.push('});', '');
    return L.join('\n');
  }
  // several users: one browser context each
  L.push(`test(${q(flow.name)}, async ({ browser }) => {`);
  for (const a of actors) {
    const o = flow.actors[a] || {}; const opts = [];
    if (o.state) opts.push(`storageState: ${q(o.state)}`); if (o.locale) opts.push(`locale: ${q(o.locale)}`);
    L.push(`  const ${ident(a)}Context = await browser.newContext(${opts.length ? `{ ${opts.join(', ')} }` : ''});`, `  const ${ident(a)} = await ${ident(a)}Context.newPage();`);
  }
  L.push('');
  const who = (st) => ident(st.as || actors[0]);
  for (const st of flow.steps) {
    if (st.note) L.push(`  // ${st.note}`);
    if (st.together) { L.push('  // at the same moment (race check)', '  await Promise.all([', ...st.together.map((x) => '    ' + stepCode(x, who(x)).replace(/^await /, '').replace(/;$/, ',')), '  ]);'); continue; }
    L.push('  ' + stepCode(st, who(st)));
  }
  L.push('', ...actors.map((a) => `  await ${ident(a)}Context.close();`), '});', '');
  return L.join('\n');
}

// one test per data row: ${VAR:name} becomes row.name
function codifyRows(flow, rows) {
  VAR_PREFIX = 'row.';
  try {
    const one = codify({ ...flow, name: '__NAME__' }); const head = one.slice(0, one.indexOf('test(')); const body = one.slice(one.indexOf('test(')).trimEnd();
    return `${head}const rows = ${JSON.stringify(rows, null, 2)};\n\nfor (const [i, row] of rows.entries()) {\n${body.replace(`test('__NAME__'`, `test(\`${flow.name.replace(/`/g, '')} \${i + 1}: \${String(row.label ?? row.name ?? row.id ?? i + 1)}\``).replace(/^/gm, '  ')}\n}\n`;
  } finally { VAR_PREFIX = 'process.env.'; }
}

// rows for data-driven runs: a JSON array of objects, or a CSV file with a header line
export function readRows(file) {
  const text = fs.readFileSync(file, 'utf8');
  if (/\.json$/i.test(file) || text.trim().startsWith('[')) { const rows = JSON.parse(text); if (!Array.isArray(rows)) throw new Error('The data file must be a JSON array of objects.'); return rows; }
  const lines = []; let cur = []; let field = ''; let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) { if (c === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (c === '"') inQ = false; else field += c; continue; }
    if (c === '"') inQ = true; else if (c === ',') { cur.push(field); field = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; cur.push(field); field = ''; if (cur.some((x) => x !== '')) lines.push(cur); cur = []; } else field += c;
  }
  cur.push(field); if (cur.some((x) => x !== '')) lines.push(cur);
  const [header, ...data] = lines; if (!header) throw new Error('The CSV file is empty.');
  return data.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}
