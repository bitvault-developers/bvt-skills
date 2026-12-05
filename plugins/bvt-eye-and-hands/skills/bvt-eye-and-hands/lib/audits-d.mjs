// EYE audits, part D: app map, resilience (API down, slow, offline), PWA
import fs from 'node:fs';
import path from 'node:path';
import { gotoSettled, slug, MEMORY_DIR } from './core.mjs';
import { openPage, collectUrls } from './audits-a.mjs';

// ---------- map: what pages, forms and controls exist; draft flows per form ----------
function describePage() {
  const txt = (el) => (el.getAttribute('aria-label') || el.textContent || el.value || el.title || '').trim().replace(/\s+/g, ' ').slice(0, 50);
  const field = (el) => {
    const label = (el.labels && el.labels[0] ? el.labels[0].textContent : '').replace(/\s+/g, ' ').trim().slice(0, 50) || el.getAttribute('aria-label') || '';
    return { tag: el.tagName.toLowerCase(), type: el.type || '', label, placeholder: el.placeholder || '', name: el.name || '', id: el.id || '', required: Boolean(el.required) };
  };
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const fields = (root) => [...root.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')].filter(visible).map(field);
  const forms = [...document.forms].filter(visible).map((f) => ({ fields: fields(f), submit: txt(f.querySelector('button:not([type=button]),input[type=submit]') || { getAttribute: () => '', textContent: '' }) }));
  const loose = [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter((el) => visible(el) && !el.form);
  if (loose.length) forms.push({ fields: loose.map(field), submit: '', noFormTag: true });
  return { title: document.title, h1: (document.querySelector('h1')?.textContent || '').trim().slice(0, 80), forms, buttons: [...new Set([...document.querySelectorAll('button,[role=button]')].filter(visible).map(txt).filter(Boolean))].slice(0, 20),
    links: document.querySelectorAll('a[href]').length, canvases: document.querySelectorAll('canvas').length, tables: document.querySelectorAll('table').length, hasPassword: Boolean(document.querySelector('input[type=password]')) };
}
const fieldTarget = (f) => (f.label ? { label: f.label } : f.placeholder ? { placeholder: f.placeholder } : f.id ? { css: `#${f.id}` } : { css: `[name="${f.name}"]` });
const sampleValue = (f) => (f.type === 'password' ? '${ENV:TEST_PASSWORD}' : f.type === 'email' ? '${ENV:TEST_EMAIL}' : f.type === 'number' || f.type === 'range' ? '1' : f.type === 'tel' ? '5550100' : f.type === 'url' ? 'https://example.com' : f.type === 'date' ? '2026-01-15' : 'test');

export async function map(ctx) {
  const urls = await collectUrls({ ...ctx, flags: { ...ctx.flags, crawl: ctx.flags.crawl || 15 } }); const origin = new URL(ctx.urls[0]).origin; const pages = []; const { context, page } = await openPage(ctx);
  try {
    for (const url of urls) {
      try { const res = await gotoSettled(page, url, { settle: 2000 }); const final = page.url(); const d = await page.evaluate(describePage);
        pages.push({ path: url.replace(origin, '') || '/', status: res ? res.status() : null, redirectedTo: final !== url && final.replace(/\/$/, '') !== url.replace(/\/$/, '') ? final.replace(origin, '') : null, ...d }); }
      catch (e) { pages.push({ path: url.replace(origin, '') || '/', error: String(e.message).split('\n')[0] }); }
    }
  } finally { await context.close(); }
  const md = [`# App map: ${origin}`, '', `${pages.length} page(s) found by following same-site links.`, '', '| Page | Title | Forms | Buttons | Notes |', '|---|---|---|---|---|'];
  const drafts = []; const flowDir = ctx.flags.flows ? path.resolve(String(ctx.flags.flows)) : null; if (flowDir) fs.mkdirSync(flowDir, { recursive: true });
  for (const p of pages) {
    if (p.error) { md.push(`| ${p.path} | could not load | | | ${p.error} |`); continue; }
    const notes = [p.status >= 400 ? `status ${p.status}` : '', p.redirectedTo ? `goes to ${p.redirectedTo}` : '', p.hasPassword ? 'login or password form' : '', p.canvases ? `${p.canvases} canvas` : '', p.tables ? `${p.tables} table` : ''].filter(Boolean).join('; ');
    md.push(`| ${p.path} | ${p.title.slice(0, 40)} | ${p.forms.map((f) => `${f.fields.length} field(s)${f.submit ? ' -> ' + f.submit : ''}`).join('; ') || '-'} | ${p.buttons.slice(0, 6).join(', ') || '-'} | ${notes} |`);
    p.forms.forEach((f, i) => {
      if (!flowDir || !f.fields.length) return; const name = `form-${slug(p.path) || 'home'}${p.forms.length > 1 ? '-' + (i + 1) : ''}`;
      const steps = [{ goto: p.path }, ...f.fields.map((x) => (x.type === 'checkbox' || x.type === 'radio' ? { check: fieldTarget(x) } : x.tag === 'select' ? { note: `pick a value for ${x.label || x.name}`, click: fieldTarget(x) } : x.type === 'file' ? { note: `add an upload step for ${x.label || x.name}` } : { fill: fieldTarget(x), value: sampleValue(x) })),
        ...(f.submit ? [{ click: { role: 'button', name: f.submit } }] : []), { note: 'DRAFT: add an expect step here that proves the form worked (a message, a new page, a new row)' }];
      const file = path.join(flowDir, `${name}.json`); fs.writeFileSync(file, JSON.stringify({ name, draft: true, steps }, null, 2)); drafts.push(file);
    });
  }
  if (drafts.length) md.push('', '## Draft flows (one per form)', ...drafts.map((d) => `- ${d}`), 'Each draft needs test values and at least one expect step. Run them only against a local or staging app.');
  let remembered = 0; const memFile = path.join(process.cwd(), MEMORY_DIR, 'memory.json');
  if (ctx.flags.remember && fs.existsSync(memFile)) { const m = JSON.parse(fs.readFileSync(memFile, 'utf8')); const today = new Date().toISOString().slice(0, 10);
    for (const p of pages) if (!p.error && !m.routes.some((r) => r.path === p.path)) { m.routes.push({ path: p.path, what: (p.h1 || p.title || '').slice(0, 60) + (p.forms.length ? ` (${p.forms.length} form)` : ''), date: today }); remembered++; }
    fs.writeFileSync(memFile, JSON.stringify(m, null, 2)); md.push('', `${remembered} new route(s) saved to the app memory.`); }
  md.push('', 'Flags: --crawl 30 (how many pages)  --flows <dir> (write a draft flow per form)  --remember (save routes to the app memory)  --state login.json (map the logged-in area)');
  return { pass: !pages.some((p) => p.error || p.status >= 500), md, data: { origin, pages, drafts } };
}

// ---------- resilience: what happens when the API fails, is slow, or the network drops ----------
const isApi = (r) => ['xhr', 'fetch'].includes(r.resourceType());
const looksAlive = () => ({ text: (document.body.innerText || '').trim().length, busy: Boolean(document.querySelector('[role=progressbar],[role=status],[aria-busy=true],[class*=spinner i],[class*=loading i],[class*=skeleton i],progress')) || /loading|please wait/i.test(document.body.innerText || ''),
  errorShown: /error|failed|try again|something went wrong|unavailable|offline|could not|unable/i.test(document.body.innerText || '') });

export async function resilience(ctx) {
  const url = ctx.urls[0]; const md = [`# Resilience check: ${url}`, '', 'Three hard moments: the API fails, the API is slow, the network drops.', '']; const data = { url, trials: [] }; const issues = []; const warns = [];
  const trial = async (name, setup, after) => {
    const { context, page, collected } = await openPage(ctx); const t = { name, apiCalls: 0 };
    try { await setup(context, page, t); await gotoSettled(page, url, { settle: 3000 }).catch((e) => { t.loadError = String(e.message).split('\n')[0]; }); if (after) await after(context, page, t);
      const shot = path.join(ctx.dir, `resilience-${slug(name)}.png`); await page.screenshot({ path: shot, animations: 'disabled' }).catch(() => {}); Object.assign(t, await page.evaluate(looksAlive).catch(() => ({ text: 0 })), { screenshot: shot, pageErrors: collected.pageErrors.slice(0, 5), consoleErrors: collected.consoleErrors.length });
    } finally { await context.close(); }
    data.trials.push(t); return t;
  };
  const a = await trial('api-fails', async (context, page, t) => { await page.route('**/*', (route) => { if (isApi(route.request())) { t.apiCalls++; return route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"test: server error"}' }); } return route.continue(); }); }, async (c, page) => { await page.waitForTimeout(1200); });
  if (a.apiCalls === 0) md.push('- API fails: the page made no API calls on load, so nothing to break here.');
  else { if (a.pageErrors.length) issues.push(`When the API answers 500 the page throws: ${a.pageErrors[0].message}`); if (a.text < 20) issues.push('When the API answers 500 the page is blank.'); if (!a.errorShown && !a.pageErrors.length) warns.push('When the API answers 500 the page shows no error message to the user.');
    md.push(`- API fails (${a.apiCalls} call(s) answered 500): ${a.pageErrors.length ? 'CRASH' : a.text < 20 ? 'BLANK PAGE' : a.errorShown ? 'shows an error message' : 'no crash, but no message for the user'}. ${a.screenshot}`); }
  const b = a.apiCalls === 0 ? { apiCalls: 0, pageErrors: [] } : await trial('api-slow', async (context, page, t) => { await page.route('**/*', async (route) => { if (isApi(route.request())) { t.apiCalls++; await new Promise((r) => setTimeout(r, 2500)); } return route.continue().catch(() => {}); }); t.early = null;
    page.once('domcontentloaded', () => { page.waitForTimeout(600).then(() => page.evaluate(looksAlive)).then((v) => { t.early = v; }).catch(() => {}); }); });
  if (b.apiCalls) { if (b.early && !b.early.busy && b.early.text < 20) warns.push('While the API is slow the page is empty with no loading sign.'); else if (b.early && !b.early.busy) warns.push('While the API is slow there is no loading sign (spinner, skeleton or "Loading").'); if (b.pageErrors.length) issues.push(`With a slow API the page throws: ${b.pageErrors[0].message}`);
    md.push(`- API slow (2.5s delay): ${b.early && b.early.busy ? 'shows a loading sign' : 'no loading sign seen'}${b.pageErrors.length ? '; CRASH' : ''}. ${b.screenshot}`); }
  const c = await trial('offline', async () => {}, async (context, page, t) => { await context.setOffline(true); await page.waitForTimeout(2500); t.afterDrop = await page.evaluate(looksAlive).catch(() => null);
    t.reloadWorks = await page.reload({ timeout: 8000 }).then((r) => Boolean(r && r.ok())).catch(() => false); if (!t.reloadWorks) { await context.setOffline(false); await page.goto(url).catch(() => {}); } });
  if (c.pageErrors.length) issues.push(`When the network drops the page throws: ${c.pageErrors[0].message}`);
  md.push(`- Network drops: ${c.pageErrors.length ? 'CRASH' : 'no crash'}${c.afterDrop && c.afterDrop.errorShown ? ', tells the user' : ''}; reload while offline ${c.reloadWorks ? 'works (offline page or cache)' : 'shows the browser error page (no offline support)'}.`);
  md.push('', ...issues.map((i) => `- [FAIL] ${i}`), ...warns.map((w) => `- [warn] ${w}`), '', 'A crash here means real users see a frozen or broken screen when your server has a bad minute. Fix: check the answer before using it, show a message, offer a retry.',
    'Open the screenshots with the Read tool to see what the user would see.');
  return { pass: issues.length === 0, md, data: { ...data, issues, warns } };
}

// ---------- pwa: manifest, service worker, offline ----------
export async function pwa(ctx) {
  const url = ctx.urls[0]; const issues = []; const notes = []; const { context, page } = await openPage(ctx);
  try {
    await gotoSettled(page, url); const secure = url.startsWith('https://') || /^http:\/\/(localhost|127\.0\.0\.1)/.test(url); if (!secure) issues.push('Not https: installable apps and service workers need https.');
    const href = await page.evaluate(() => document.querySelector('link[rel=manifest]')?.href || null); let manifest = null;
    if (!href) issues.push('No web app manifest (<link rel="manifest">).'); else {
      try { manifest = await (await context.request.get(href, { timeout: 10000 })).json(); } catch { issues.push('The manifest could not be read as JSON.'); }
      if (manifest) {
        if (!manifest.name && !manifest.short_name) issues.push('Manifest has no name.'); if (!manifest.start_url) issues.push('Manifest has no start_url.');
        if (!['standalone', 'fullscreen', 'minimal-ui'].includes(manifest.display)) issues.push(`Manifest display is "${manifest.display || 'unset'}" (use standalone).`);
        const sizes = (manifest.icons || []).flatMap((i) => String(i.sizes || '').split(' ')); for (const need of ['192x192', '512x512']) if (!sizes.includes(need)) issues.push(`Manifest has no ${need} icon.`);
        for (const i of (manifest.icons || []).slice(0, 6)) { const r = await context.request.get(new URL(i.src, href).toString(), { failOnStatusCode: false, timeout: 10000 }).catch(() => null); if (!r || r.status() >= 400) issues.push(`Icon does not load: ${i.src}`); }
        if (!manifest.theme_color) notes.push('No theme_color in the manifest.'); if (!(manifest.icons || []).some((i) => /maskable/.test(i.purpose || ''))) notes.push('No maskable icon (Android may crop the icon badly).');
      }
    }
    const sw = await page.evaluate(async () => { if (!('serviceWorker' in navigator)) return null; const r = await Promise.race([navigator.serviceWorker.ready, new Promise((x) => setTimeout(() => x(null), 5000))]); return r ? { scope: r.scope, active: Boolean(r.active) } : null; });
    let offline = null;
    if (!sw) issues.push('No active service worker.'); else if (ctx.browserName === 'webkit') notes.push('Offline reload is not checked on WebKit: its test offline mode does not pass through the service worker. Run this check on Chromium.'); else { await page.waitForTimeout(500); await context.setOffline(true); offline = await page.reload({ timeout: 8000 }).then((r) => Boolean(r && r.status() < 400)).catch(() => false); await context.setOffline(false); if (!offline) issues.push('With the network off, a reload does not load the app (no offline page).'); }
    if (!(await page.evaluate(() => Boolean(document.querySelector('link[rel="apple-touch-icon"]'))).catch(() => false))) notes.push('No apple-touch-icon (iPhone home screen icon).');
    const md = [`# PWA check: ${url}`, '', `- Manifest: ${manifest ? `"${manifest.name || manifest.short_name || '?'}", display ${manifest.display || 'unset'}, ${(manifest.icons || []).length} icon(s)` : 'none'}`, `- Service worker: ${sw ? 'active, scope ' + sw.scope : 'none'}`, `- Offline reload: ${offline === null ? 'not tested' : offline ? 'works' : 'fails'}`, '', ...issues.map((i) => `- [FAIL] ${i}`), ...notes.map((n) => `- [note] ${n}`)];
    return { pass: issues.length === 0, md, data: { url, manifest, serviceWorker: sw, offline, issues, notes } };
  } finally { await context.close(); }
}
