// EYE audits, part B: security (passive, own sites only), i18n, perf, consent, visual
import fs from 'node:fs';
import path from 'node:path';
import { gotoSettled, clickCookieBanner, slug, list, MEMORY_DIR, conditionsLabel } from './core.mjs';
import { openPage, deviceOpts } from './audits-a.mjs';

// ---------- security self-check: passive only ----------
const SECRET_PATTERNS = [
  ['private key block', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Stripe live secret key', /\bsk_live_[0-9a-zA-Z]{20,}\b/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['Telegram bot token', /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/],
  ['hard-coded secret', /(?:secret|private[_-]?key|mnemonic|seed[_-]?phrase|api[_-]?secret)["']?\s*[:=]\s*["'][^"'\s]{16,}["']/i],
  ['raw 32-byte hex key', /["']0x[0-9a-fA-F]{64}["']\s*(?:[,;)}\]]|$)/m],
];
const mask = (s) => (s.length <= 10 ? '***' : s.slice(0, 6) + '...(' + s.length + ' chars)');

export async function security(ctx) {
  const url = ctx.urls[0]; const md = [`# Security self-check (passive): ${url}`, '', 'Scope: your own sites only. This reads what the site already sends to every visitor. It attacks nothing.', '']; const high = []; const warn = []; const info = [];
  const { context, page, collected } = await openPage(ctx); const scripts = []; const origin = new URL(url).origin; let scanned = 0;
  page.on('response', async (r) => {
    try {
      if (r.request().resourceType() !== 'script' || !r.url().startsWith(origin) || scanned > 15e6) return;
      const body = await r.text(); if (body.length > 4e6) return; scanned += body.length; scripts.push({ url: r.url(), body });
    } catch { /* body gone */ }
  });
  try {
    const res = await gotoSettled(page, url); const h = res ? await res.allHeaders() : {}; const https = page.url().startsWith('https://');
    const csp = h['content-security-policy'];
    if (!csp) warn.push('No Content-Security-Policy header.'); else {
      if (/'unsafe-inline'/.test(csp.split(';').find((d) => /script-src/.test(d)) || '')) warn.push("CSP allows 'unsafe-inline' scripts.");
      if (/'unsafe-eval'/.test(csp)) warn.push("CSP allows 'unsafe-eval'.");
    }
    if (https && !h['strict-transport-security']) warn.push('No Strict-Transport-Security (HSTS) header.');
    if ((h['x-content-type-options'] || '').toLowerCase() !== 'nosniff') warn.push('No X-Content-Type-Options: nosniff.');
    if (!h['x-frame-options'] && !/frame-ancestors/.test(csp || '')) warn.push('Clickjacking: no X-Frame-Options and no CSP frame-ancestors.');
    if (!h['referrer-policy']) info.push('No Referrer-Policy header.');
    if (!h['permissions-policy']) info.push('No Permissions-Policy header.');
    if (h['x-powered-by'] || /\d/.test(h.server || '')) info.push(`Server software is advertised (${h['x-powered-by'] || h.server}).`);
    if (h['access-control-allow-origin'] === '*' && h['access-control-allow-credentials'] === 'true') high.push('CORS allows any origin together with credentials.');
    for (const c of await context.cookies()) {
      const sensitive = /sess|auth|token|jwt|sid|login/i.test(c.name);
      if (https && !c.secure) (sensitive ? high : warn).push(`Cookie "${c.name}" is not Secure.`);
      if (sensitive && !c.httpOnly) warn.push(`Cookie "${c.name}" looks like a session cookie but is not HttpOnly.`);
      if (sensitive && (!c.sameSite || c.sameSite === 'None')) warn.push(`Cookie "${c.name}" has SameSite=${c.sameSite || 'unset'}.`);
    }
    for (const m of [...new Set(collected.mixedContent)].slice(0, 5)) high.push(`Mixed content: ${m}`);
    const dom = await page.evaluate(() => {
      const scan = (store) => { const out = []; try { for (let i = 0; i < store.length; i++) { const k = store.key(i); const v = store.getItem(k) || ''; out.push({ k, len: v.length,
        keyHit: /mnemonic|seed|private.?key|secret|password/i.test(k), hex: /^(0x)?[0-9a-fA-F]{64}$/.test(v.trim()), words: /^([a-z]{3,8}\s+){11,23}[a-z]{3,8}$/.test(v.trim()), jwt: /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(v.trim()) }); } } catch { /* blocked */ } return out; };
      return { local: scan(localStorage), session: scan(sessionStorage),
        httpForms: [...document.forms].filter((f) => (f.action || '').startsWith('http://')).length,
        noSri: [...document.querySelectorAll('script[src]')].filter((s) => { try { return new URL(s.src).origin !== location.origin && !s.integrity; } catch { return false; } }).map((s) => s.src).slice(0, 10),
        inlineHandlers: document.querySelectorAll('[onclick],[onload],[onerror],[onsubmit]').length,
        passwordAutocomplete: [...document.querySelectorAll('input[type=password]')].filter((i) => !i.autocomplete).length,
        frames: [...document.querySelectorAll('iframe')].filter((f) => !f.hasAttribute('sandbox')).length,
        inline: [...document.querySelectorAll('script:not([src])')].map((x) => x.textContent || '').join('\n').slice(0, 2e6) };
    });
    for (const s of [...dom.local.map((x) => ({ ...x, where: 'localStorage' })), ...dom.session.map((x) => ({ ...x, where: 'sessionStorage' }))]) {
      if (s.hex || s.words) high.push(`${s.where} key "${s.k}" holds what looks like a ${s.words ? 'seed phrase' : 'private key'} in plain text.`);
      else if (s.keyHit) warn.push(`${s.where} key "${s.k}" has a secret-like name (${s.len} chars). Check it is encrypted.`);
      else if (s.jwt) info.push(`${s.where} key "${s.k}" holds a JWT. Any script on the page can read it.`);
    }
    if (https && dom.httpForms) high.push(`${dom.httpForms} form(s) post to plain http.`);
    if (!https && (await page.locator('input[type=password]').count())) high.push('Password field on a page that is not https.');
    if (dom.noSri.length) info.push(`${dom.noSri.length} third-party script(s) without Subresource Integrity, e.g. ${dom.noSri[0]}`);
    if (dom.inlineHandlers) info.push(`${dom.inlineHandlers} inline event handler(s) (they block a strict CSP).`);
    if (dom.frames) info.push(`${dom.frames} iframe(s) without sandbox.`);
    if (dom.inline) scripts.push({ url: 'inline <script> on the page', body: dom.inline });
    delete dom.inline;
    const leaks = [];
    for (const s of scripts) for (const [label, rx] of SECRET_PATTERNS) { const m = s.body.match(rx); if (m) leaks.push({ label, file: s.url, preview: mask(m[0]) }); }
    for (const l of leaks.slice(0, 15)) high.push(`Possible ${l.label} in ${l.file} (${l.preview}).`);
    for (const s of scripts) if (/AIza[0-9A-Za-z_-]{35}/.test(s.body)) { info.push('Google/Firebase web API key found in JS. This is normal for Firebase; make sure security rules and key restrictions are set.'); break; }
    md.push(`${high.length} high, ${warn.length} warning(s), ${info.length} note(s). ${scripts.length} own script file(s) scanned.`, '', ...high.map((x) => `- [HIGH] ${x}`), ...warn.map((x) => `- [warn] ${x}`), ...info.map((x) => `- [note] ${x}`));
    return { pass: high.length === 0, md, data: { url, headers: h, high, warn, info, scriptsScanned: scripts.map((s) => s.url) } };
  } finally { await context.close(); }
}

// ---------- i18n / RTL ----------
const RTL = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi']);
export async function i18n(ctx) {
  const tpl = ctx.urls[0]; const locales = list(ctx.flags.locales).length ? list(ctx.flags.locales) : ['en', 'hi', 'ar'];
  const md = ['# Language and RTL check', '']; const data = { views: [] }; let bad = 0;
  for (const loc of locales) {
    let url = tpl.includes('{locale}') ? tpl.replaceAll('{locale}', loc) : tpl;
    if (ctx.flags.query) { const u = new URL(url); u.searchParams.set(String(ctx.flags.query), loc); url = u.toString(); }
    const { context, page } = await openPage(ctx, { locale: loc });
    try {
      await gotoSettled(page, url);
      const shot = path.join(ctx.dir, `i18n-${loc}.png`); await page.screenshot({ path: shot, fullPage: true, animations: 'disabled' });
      const r = await page.evaluate((vw) => {
        const clipped = [];
        for (const el of document.querySelectorAll('button,a,label,span,p,h1,h2,h3,h4,td,th,li,div')) {
          if (!el.childElementCount && el.textContent.trim() && el.scrollWidth > el.clientWidth + 1) { const cs = getComputedStyle(el);
            if (/hidden|clip/.test(cs.overflowX) || cs.textOverflow === 'ellipsis') { clipped.push(`${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}"`); if (clipped.length >= 10) break; } }
        }
        return { lang: document.documentElement.lang || null, dir: document.documentElement.dir || getComputedStyle(document.documentElement).direction, overflow: document.documentElement.scrollWidth > (vw || window.innerWidth) + 1, clipped };
      }, page.viewportSize()?.width);
      const issues = [];
      if (!r.lang) issues.push('no html lang'); else if (!r.lang.toLowerCase().startsWith(loc.split('-')[0].toLowerCase())) issues.push(`html lang is "${r.lang}", expected "${loc}" (the page did not switch language)`);
      if (RTL.has(loc.split('-')[0]) && r.dir !== 'rtl') issues.push('RTL language but the page is not dir="rtl"');
      if (r.overflow) issues.push('sideways scroll');
      if (r.clipped.length) issues.push(`${r.clipped.length} cut-off text item(s), e.g. ${r.clipped[0]}`);
      bad += issues.length; data.views.push({ locale: loc, url, screenshot: shot, ...r, issues });
      md.push(`- ${issues.length ? 'FAIL' : 'ok'} ${loc}: ${issues.join('; ') || 'looks fine'}. ${shot}`);
    } finally { await context.close(); }
  }
  md.push('', 'Tip: use a URL with {locale} (https://site/{locale}/) or --query lang to switch language by URL.');
  return { pass: bad === 0, md, data };
}

// ---------- perf: Core Web Vitals style numbers, weight, unused JS ----------
const PERF_INIT = () => {
  window.__bvtPerf = { lcp: 0, cls: 0, long: [] };
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__bvtPerf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__bvtPerf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__bvtPerf.long.push(e.duration); }).observe({ type: 'longtask', buffered: true });
  } catch { /* not Chromium */ }
};
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };

export async function perf(ctx) {
  const url = ctx.urls[0]; const runs = Math.max(1, Number(ctx.flags.runs || 3)); const samples = []; let unused = null;
  let budget = { lcp: 2500, cls: 0.1, tbt: 300, transferKB: 3000, requests: 150 };
  if (ctx.flags.budget) budget = { ...budget, ...JSON.parse(fs.readFileSync(String(ctx.flags.budget), 'utf8')) };
  for (let i = 0; i < runs; i++) {
    const { context, page } = await openPage(ctx);
    try {
      await page.addInitScript(PERF_INIT);
      const cover = i === 0 && ctx.browserName === 'chromium';
      if (cover) await page.coverage.startJSCoverage({ resetOnNavigation: false });
      await gotoSettled(page, url, { settle: 6000 });
      await page.waitForTimeout(800);
      const m = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0] || {}; const res = performance.getEntriesByType('resource');
        const fcp = (performance.getEntriesByType('paint').find((p) => p.name === 'first-contentful-paint') || {}).startTime || 0; const byType = {};
        for (const r of res) { const t = r.initiatorType || 'other'; byType[t] = (byType[t] || 0) + (r.transferSize || 0); }
        const p = window.__bvtPerf || { lcp: 0, cls: 0, long: [] };
        return { ttfb: nav.responseStart || 0, fcp, lcp: p.lcp, cls: p.cls, tbt: p.long.reduce((a, d) => a + Math.max(0, d - 50), 0), dcl: nav.domContentLoadedEventEnd || 0, load: nav.loadEventEnd || 0,
          requests: res.length + 1, transferKB: Math.round((res.reduce((a, r) => a + (r.transferSize || 0), 0) + (nav.transferSize || 0)) / 1024), byType,
          biggest: res.map((r) => ({ url: r.name.slice(0, 120), kb: Math.round((r.transferSize || 0) / 1024) })).sort((a, b) => b.kb - a.kb).slice(0, 5), domNodes: document.getElementsByTagName('*').length };
      });
      if (cover) {
        const cov = await page.coverage.stopJSCoverage(); let total = 0; let used = 0; const per = [];
        for (const e of cov) {
          const len = (e.source || '').length; if (!len) continue; const mark = new Uint8Array(len);
          for (const f of e.functions) for (const r of f.ranges) mark.fill(r.count > 0 ? 1 : 0, r.startOffset, Math.min(r.endOffset, len));
          let u = 0; for (let k = 0; k < len; k++) u += mark[k]; total += len; used += u; if (e.url) per.push({ url: e.url.slice(0, 120), unusedKB: Math.round((len - u) / 1024), totalKB: Math.round(len / 1024) });
        }
        unused = { totalKB: Math.round(total / 1024), unusedPct: total ? Math.round(((total - used) / total) * 100) : 0, worst: per.sort((a, b) => b.unusedKB - a.unusedKB).slice(0, 3) };
      }
      samples.push(m);
    } finally { await context.close(); }
  }
  const med = {}; for (const k of ['ttfb', 'fcp', 'lcp', 'cls', 'tbt', 'dcl', 'load', 'requests', 'transferKB', 'domNodes']) med[k] = median(samples.map((s) => s[k]));
  const over = Object.keys(budget).filter((k) => med[k] > budget[k]); const ms = (v) => `${Math.round(v)} ms`;
  const md = [`# Speed check: ${url}`, '', `Median of ${runs} run(s), ${ctx.browserName}${conditionsLabel() ? `, slowed down: ${conditionsLabel()}` : ''}, lab numbers from this machine (compare trends, not single runs).`, '',
    `- LCP (main content shown): ${ms(med.lcp)}  [budget ${budget.lcp}] ${med.lcp > budget.lcp ? 'OVER' : 'ok'}`,
    `- CLS (layout jump): ${med.cls.toFixed(3)}  [budget ${budget.cls}] ${med.cls > budget.cls ? 'OVER' : 'ok'}`,
    `- TBT (page frozen): ${ms(med.tbt)}  [budget ${budget.tbt}] ${med.tbt > budget.tbt ? 'OVER' : 'ok'}`,
    `- TTFB ${ms(med.ttfb)}, FCP ${ms(med.fcp)}, DOM ready ${ms(med.dcl)}, load ${ms(med.load)}`,
    `- Weight: ${med.transferKB} KB over ${med.requests} request(s)  [budget ${budget.transferKB} KB / ${budget.requests}] ${med.transferKB > budget.transferKB || med.requests > budget.requests ? 'OVER' : 'ok'}`,
    `- DOM size: ${med.domNodes} elements`, ...(samples[0].biggest.length ? ['- Heaviest files: ' + samples[0].biggest.map((b) => `${b.kb} KB ${b.url.split('/').pop()}`).join(', ')] : [])];
  if (unused) md.push(`- Unused JavaScript on first load: ${unused.unusedPct}% of ${unused.totalKB} KB${unused.worst.length ? ' (worst: ' + unused.worst.map((w) => `${w.unusedKB}/${w.totalKB} KB ${w.url.split('/').pop()}`).join(', ') + ')' : ''}`);
  md.push('', 'For a full Lighthouse report or a memory-leak hunt, see references/ai-agents.md (Chrome DevTools MCP).');
  return { pass: over.length === 0, md, data: { url, budget, median: med, samples, unusedJs: unused, overBudget: over } };
}

// ---------- consent: what loads before / after accept / after reject ----------
const TRACKERS = /google-analytics|googletagmanager|doubleclick|facebook\.(com|net)|posthog|hotjar|clarity\.ms|segment\.(com|io)|mixpanel|amplitude|tiktok|linkedin\.com\/(li|px)|twitter\.com\/i|sentry\.io|intercom|fullstory|hubspot|yandex/i;
export async function consent(ctx) {
  const url = ctx.urls[0]; const site = new URL(url).hostname.split('.').slice(-2).join('.'); const passes = {}; const md = [`# Cookie consent check: ${url}`, ''];
  for (const mode of ['before', 'accept', 'reject']) {
    const { context, page, collected } = await openPage(ctx);
    try {
      await gotoSettled(page, url); let clicked = null;
      if (mode !== 'before') { clicked = await clickCookieBanner(page, mode); await page.waitForTimeout(2500); }
      const third = [...new Set(collected.requests.map((r) => { try { return new URL(r.url).hostname; } catch { return ''; } }).filter((h) => h && !h.endsWith(site)))];
      const cookies = (await context.cookies()).map((c) => ({ name: c.name, domain: c.domain, thirdParty: !c.domain.replace(/^\./, '').endsWith(site) }));
      passes[mode] = { clicked, thirdPartyHosts: third, trackers: third.filter((h) => TRACKERS.test(h)).concat(collected.requests.filter((r) => TRACKERS.test(r.url) && new URL(r.url).hostname.endsWith(site)).map((r) => r.url.slice(0, 80))), cookies };
    } finally { await context.close(); }
  }
  const issues = [];
  if (passes.accept.clicked === false && passes.reject.clicked === false) md.push('- No cookie banner button was found (looked for Accept / Reject style buttons). If the site sets no tracking cookies, that is fine.');
  if (passes.before.trackers.length) issues.push(`Trackers load BEFORE any choice: ${[...new Set(passes.before.trackers)].slice(0, 6).join(', ')}`);
  if (passes.reject.clicked && passes.reject.trackers.length) issues.push(`Trackers still load AFTER reject: ${[...new Set(passes.reject.trackers)].slice(0, 6).join(', ')}`);
  if (passes.accept.clicked && !passes.reject.clicked) issues.push('There is an Accept button but no clear Reject button.');
  for (const m of ['before', 'accept', 'reject']) md.push(`- ${m}: ${passes[m].thirdPartyHosts.length} third-party host(s), ${passes[m].trackers.length} tracker hit(s), ${passes[m].cookies.length} cookie(s)${m !== 'before' ? `, button ${passes[m].clicked ? 'clicked' : 'not found'}` : ''}`);
  md.push('', ...issues.map((i) => `- [FAIL] ${i}`), '', 'This is evidence for you, not legal advice.');
  return { pass: issues.length === 0, md, data: { url, passes, issues } };
}

// ---------- visual: compare with saved baselines, no extra packages ----------
export async function pixelDiff(browser, aPath, bPath, diffPath) {
  const context = await browser.newContext(); const page = await context.newPage();
  try {
    const r = await page.evaluate(async ([a, b]) => {
      const load = async (b64) => createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
      const [ia, ib] = await Promise.all([load(a), load(b)]); const w = Math.max(ia.width, ib.width); const h = Math.max(ia.height, ib.height);
      const px = (img) => { const c = new OffscreenCanvas(w, h); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, w, h).data; };
      const da = px(ia); const db = px(ib); const out = new OffscreenCanvas(w, h); const og = out.getContext('2d'); og.drawImage(ib, 0, 0); const od = og.getImageData(0, 0, w, h); let diff = 0;
      for (let i = 0; i < da.length; i += 4) {
        if (Math.abs(da[i] - db[i]) > 24 || Math.abs(da[i + 1] - db[i + 1]) > 24 || Math.abs(da[i + 2] - db[i + 2]) > 24 || Math.abs(da[i + 3] - db[i + 3]) > 24) { diff++; od.data[i] = 255; od.data[i + 1] = 0; od.data[i + 2] = 80; od.data[i + 3] = 255; }
        else { od.data[i] = (od.data[i] + 510) / 3; od.data[i + 1] = (od.data[i + 1] + 510) / 3; od.data[i + 2] = (od.data[i + 2] + 510) / 3; }
      }
      og.putImageData(od, 0, 0); const blob = await out.convertToBlob({ type: 'image/png' }); const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      return { diff, total: w * h, sizeChanged: ia.width !== ib.width || ia.height !== ib.height, sizes: `${ia.width}x${ia.height} vs ${ib.width}x${ib.height}`, png: btoa(s) };
    }, [fs.readFileSync(aPath).toString('base64'), fs.readFileSync(bPath).toString('base64')]);
    fs.writeFileSync(diffPath, Buffer.from(r.png, 'base64')); delete r.png; return r;
  } finally { await context.close(); }
}

// before | now | changes, in one picture with labels (one image to look at instead of three)
export async function sideBySide(browser, items, out) {
  const { pathToFileURL } = await import('node:url'); const html = path.join(path.dirname(out), `.side-${Date.now()}.html`);
  fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#0F0F12;color:#9CA3AF;font:15px system-ui,sans-serif;display:flex;gap:12px;padding:12px;align-items:flex-start}
figure{margin:0;flex:1;min-width:0}figcaption{color:#F5C15C;font-weight:600;margin:0 0 6px}img{width:100%;border:1px solid #2A2A2F;border-radius:6px;background:#fff}</style></head><body>
${items.map(([label, f]) => `<figure><figcaption>${label}</figcaption><img src="${pathToFileURL(f).href}"></figure>`).join('')}</body></html>`);
  const context = await browser.newContext({ viewport: { width: 1800, height: 900 } }); const page = await context.newPage();
  try { await page.goto(pathToFileURL(html).href, { waitUntil: 'load' }); await page.screenshot({ path: out, fullPage: true }); } finally { await context.close(); fs.rmSync(html, { force: true }); }
  return out;
}

export async function visual(ctx) {
  const url = ctx.urls[0]; const name = slug(ctx.flags.name || url); const baseDir = path.resolve(ctx.flags.baselines || path.join(MEMORY_DIR, 'baselines')); fs.mkdirSync(baseDir, { recursive: true });
  const maxDiff = Number(ctx.flags['max-diff'] ?? 0.2); const md = [`# Visual check: ${url}`, '']; const data = { url, views: [] }; let bad = 0;
  const views = ctx.electron ? [{ name: 'window', opts: {} }] : [{ name: 'desktop', opts: { viewport: { width: 1440, height: 900 } } }, { name: 'mobile', opts: deviceOpts(ctx, 'iPhone 15', { viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 }) }];
  for (const v of views) {
    const { context, page } = await openPage(ctx, { ...v.opts, reducedMotion: 'reduce' });
    try {
      await gotoSettled(page, url); if (ctx.flags['accept-cookies']) await clickCookieBanner(page, 'accept');
      await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
      const now = path.join(ctx.dir, `visual-${name}-${v.name}.png`); const base = path.join(baseDir, `${name}-${v.name}.png`);
      await page.screenshot({ path: now, fullPage: true, animations: 'disabled', caret: 'hide', mask: list(ctx.flags.mask).map((s) => page.locator(s)) });
      if (ctx.flags.update || !fs.existsSync(base)) { fs.copyFileSync(now, base); data.views.push({ name: v.name, baseline: base, state: 'baseline saved' }); md.push(`- ${v.name}: baseline saved to ${base}`); continue; }
      const diffPath = path.join(ctx.dir, `visual-${name}-${v.name}-diff.png`); const r = await pixelDiff(ctx.browser, base, now, diffPath); const pct = (r.diff / r.total) * 100; const fail = pct > maxDiff || r.sizeChanged; if (fail) bad++;
      data.views.push({ name: v.name, baseline: base, current: now, diff: diffPath, diffPct: Number(pct.toFixed(3)), ...r });
      let side = null; if (fail) { side = await sideBySide(ctx.browser, [['Before (baseline)', base], ['Now', now], ['Changes in red', diffPath]], path.join(ctx.dir, `visual-${name}-${v.name}-side-by-side.png`)).catch(() => null); data.views[data.views.length - 1].sideBySide = side; }
      md.push(`- ${fail ? 'FAIL' : 'ok'} ${v.name}: ${pct.toFixed(2)}% of pixels changed${r.sizeChanged ? ` and the page size changed (${r.sizes})` : ''} (limit ${maxDiff}%). Diff image: ${diffPath}${side ? `\n  Side by side (before, now, changes): ${side}` : ''}`);
    } finally { await context.close(); }
  }
  md.push('', 'Hide moving parts with --mask ".price,.clock". After an intended design change run again with --update. Open the diff image with the Read tool: changed pixels are red.');
  return { pass: bad === 0, md, data };
}
