// EYE audits, part A: look, errors, links, a11y, responsive, seo
import fs from 'node:fs';
import path from 'node:path';
import { attachCollectors, gotoSettled, clickCookieBanner, contextOptions, resolvePkg, slug, list } from './core.mjs';

export function deviceOpts(ctx, name, fallback) {
  const d = ctx.pw.devices[name];
  const o = d ? { ...d } : { ...fallback };
  delete o.defaultBrowserType;
  if (ctx.browserName === 'firefox') delete o.isMobile;
  return o;
}

export async function openPage(ctx, extra = {}) {
  const base = contextOptions(ctx.pw, ctx.flags);
  const context = await ctx.browser.newContext({ ...base, ...extra });
  const page = await context.newPage();
  const collected = attachCollectors(page);
  return { context, page, collected };
}

// Build the list of pages to check: given URLs, plus --sitemap <url>, plus --crawl <n> same-origin pages.
export async function collectUrls(ctx) {
  const urls = [...ctx.urls];
  const max = Number(ctx.flags['max-pages'] || 25);
  if (ctx.flags.sitemap) {
    const { context } = await openPage(ctx);
    try {
      const res = await context.request.get(String(ctx.flags.sitemap), { timeout: 15000 });
      const xml = await res.text();
      for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) if (!m[1].endsWith('.xml')) urls.push(m[1]);
    } finally { await context.close(); }
  }
  if (ctx.flags.crawl && urls[0]) {
    const origin = new URL(urls[0]).origin; const seen = new Set(urls); const queue = [...urls];
    const want = Number(ctx.flags.crawl === true ? 15 : ctx.flags.crawl);
    const { context, page } = await openPage(ctx);
    try {
      while (queue.length && seen.size < want) {
        const u = queue.shift();
        try {
          await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 });
          const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.href));
          for (const h of hrefs) {
            const clean = h.split('#')[0];
            if (clean.startsWith(origin) && !seen.has(clean) && seen.size < want && !/\.(pdf|zip|png|jpe?g|svg|webp|mp4|apk|exe|dmg)$/i.test(clean)) { seen.add(clean); queue.push(clean); }
          }
        } catch { /* skip page */ }
      }
    } finally { await context.close(); }
    urls.length = 0; urls.push(...seen);
  }
  return [...new Set(urls)].slice(0, max);
}

// ---------- look: the basic "eyes" pass ----------
export async function look(ctx) {
  const url = ctx.urls[0]; const md = [`# Look: ${url}`, '']; const data = { url, views: [] };
  const custom = ctx.flags.device || ctx.flags.viewport; // one view when the caller picked a screen
  const views = ctx.electron ? [{ name: 'window', opts: {} }] : custom ? [{ name: slug(custom), opts: {} }] : [
    { name: 'desktop', opts: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', opts: deviceOpts(ctx, 'iPhone 15', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }) },
  ];
  for (const v of views) {
    const { context, page, collected } = await openPage(ctx, v.opts);
    try {
      const res = await gotoSettled(page, url);
      if (ctx.flags['accept-cookies']) await clickCookieBanner(page, 'accept');
      const shot = path.join(ctx.dir, `look-${slug(url)}-${v.name}.png`);
      await page.screenshot({ path: shot, fullPage: !ctx.flags['no-full-page'], animations: 'disabled' });
      const info = await page.evaluate((vw) => ({
        title: document.title, lang: document.documentElement.lang || null,
        headings: [...document.querySelectorAll('h1,h2,h3')].slice(0, 30).map((h) => `${h.tagName} ${h.textContent.trim().slice(0, 80)}`),
        links: document.querySelectorAll('a[href]').length, buttons: document.querySelectorAll('button,[role=button]').length,
        forms: document.querySelectorAll('form').length, inputs: document.querySelectorAll('input,select,textarea').length,
        images: document.images.length, canvases: document.querySelectorAll('canvas').length, iframes: document.querySelectorAll('iframe').length,
        overflowX: document.documentElement.scrollWidth > (vw || window.innerWidth) + 1,
      }), page.viewportSize()?.width);
      const view = { name: v.name, status: res ? res.status() : null, finalUrl: page.url(), screenshot: shot, ...info,
        consoleErrors: collected.consoleErrors.length, pageErrors: collected.pageErrors.length, badResponses: collected.badResponses.length, failedRequests: collected.failedRequests.length };
      if (v === views[0]) {
        try {
          const aria = (await page.locator('body').ariaSnapshot({ timeout: 8000 })).slice(0, 40000);
          view.ariaSnapshot = path.join(ctx.dir, `look-${slug(url)}-aria.yml`);
          fs.writeFileSync(view.ariaSnapshot, aria);
        } catch { /* older Playwright: no aria snapshot */ }
        view.errors = { console: collected.consoleErrors.slice(0, 10), page: collected.pageErrors.slice(0, 10), bad: collected.badResponses.slice(0, 10) };
      }
      data.views.push(view);
      md.push(`## ${v.name}`, `- Status ${view.status}, title "${info.title}"`, `- Screenshot: ${shot}`,
        `- ${info.links} links, ${info.buttons} buttons, ${info.forms} forms, ${info.inputs} inputs, ${info.images} images, ${info.canvases} canvases`,
        `- Console errors ${view.consoleErrors}, page errors ${view.pageErrors}, bad responses ${view.badResponses}, failed requests ${view.failedRequests}`,
        `- Sideways scroll: ${info.overflowX ? 'YES (layout is wider than the screen)' : 'no'}`);
      if (view.ariaSnapshot) md.push(`- Page structure (aria snapshot): ${view.ariaSnapshot}`);
      md.push('');
    } finally { await context.close(); }
  }
  md.push('Next: open the screenshots with the Read tool and judge them by eye (alignment, cut-off text, contrast, empty states, broken images).');
  const bad = data.views.some((v) => v.pageErrors || (v.status && v.status >= 400));
  return { pass: !bad, md, data };
}

// ---------- errors: console, uncaught, failed requests, 4xx/5xx, mixed content ----------
export async function errors(ctx) {
  const urls = await collectUrls(ctx); const md = ['# Error check', '']; const data = { pages: [] }; let total = 0;
  for (const url of urls) {
    const { context, page, collected } = await openPage(ctx);
    try {
      let status = null; let navError = null;
      try { const res = await gotoSettled(page, url); status = res ? res.status() : null; } catch (e) { navError = String(e.message).split('\n')[0]; }
      await page.mouse.wheel(0, 2000).catch(() => {}); await page.waitForTimeout(600); // wake lazy content
      const p = { url, status, navError, consoleErrors: collected.consoleErrors, pageErrors: collected.pageErrors, failedRequests: collected.failedRequests,
        badResponses: collected.badResponses, mixedContent: [...new Set(collected.mixedContent)] };
      const n = p.consoleErrors.length + p.pageErrors.length + p.failedRequests.length + p.badResponses.length + p.mixedContent.length + (navError ? 1 : 0) + (status >= 400 ? 1 : 0);
      total += n; data.pages.push(p);
      md.push(`## ${n ? 'FAIL' : 'ok'} ${url} (status ${status ?? 'none'})`);
      if (navError) md.push(`- Could not load: ${navError}`);
      for (const e of p.pageErrors.slice(0, 5)) md.push(`- Uncaught error: ${e.message}`);
      for (const e of p.consoleErrors.slice(0, 5)) md.push(`- Console error: ${e.text}`);
      for (const e of p.badResponses.slice(0, 8)) md.push(`- HTTP ${e.status} (${e.type}): ${e.url}`);
      for (const e of p.failedRequests.slice(0, 5)) md.push(`- Request failed (${e.why}): ${e.url}`);
      for (const e of p.mixedContent.slice(0, 5)) md.push(`- Mixed content (http on https page): ${e}`);
      md.push('');
    } finally { await context.close(); }
  }
  md.splice(1, 0, `${urls.length} page(s) checked, ${total} problem(s) found.`);
  return { pass: total === 0, md, data: { ...data, total } };
}

// ---------- links: broken links and images, same origin by default ----------
export async function links(ctx) {
  const start = ctx.urls[0]; const origin = new URL(start).origin;
  const pages = await collectUrls({ ...ctx, flags: { ...ctx.flags, crawl: ctx.flags.crawl || ctx.flags.pages || 15 } });
  const found = new Map(); // target url -> { kind, from }
  const anchors = []; const { context, page } = await openPage(ctx);
  const md = ['# Link check', '']; const broken = [];
  try {
    for (const u of pages) {
      try {
        await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 });
        const res = await page.evaluate(() => ({
          links: [...document.querySelectorAll('a[href]')].map((a) => a.href),
          imgs: [...document.images].map((i) => ({ src: i.currentSrc || i.src, ok: i.complete ? i.naturalWidth > 0 : null })).filter((i) => i.src),
          ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
          hashes: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter(Boolean),
        }));
        for (const h of res.hashes) if (!res.ids.includes(decodeURIComponent(h)) && h !== 'top') anchors.push({ from: u, anchor: '#' + h });
        for (const l of res.links) { const c = l.split('#')[0]; if (/^https?:/.test(c) && !found.has(c)) found.set(c, { kind: 'link', from: u }); }
        for (const i of res.imgs) if (/^https?:/.test(i.src) && !found.has(i.src)) found.set(i.src, { kind: 'image', from: u });
      } catch (e) { broken.push({ url: u, kind: 'page', status: 'load failed', from: 'crawl', why: String(e.message).split('\n')[0] }); }
    }
    const targets = [...found.entries()].filter(([u]) => ctx.flags.external || u.startsWith(origin)).slice(0, Number(ctx.flags.max || 400));
    const skippedExternal = found.size - targets.length;
    const check = async ([u, meta]) => {
      try {
        let r = await context.request.head(u, { timeout: 12000, failOnStatusCode: false, maxRedirects: 5 });
        if ([400, 403, 405, 501].includes(r.status())) r = await context.request.get(u, { timeout: 15000, failOnStatusCode: false, maxRedirects: 5 });
        if (r.status() >= 400) broken.push({ url: u, status: r.status(), ...meta });
      } catch (e) { broken.push({ url: u, status: 'no response', why: String(e.message).split('\n')[0], ...meta }); }
    };
    for (let i = 0; i < targets.length; i += 6) await Promise.all(targets.slice(i, i + 6).map(check));
    md.push(`${pages.length} page(s) crawled, ${targets.length} link(s)/image(s) checked, ${broken.length} broken, ${anchors.length} dead in-page anchor(s).`,
      skippedExternal > 0 ? `${skippedExternal} external link(s) skipped (add --external to check them, one light request each).` : '', '');
    for (const b of broken.slice(0, 40)) md.push(`- ${b.kind} ${b.status}: ${b.url}  (on ${b.from})`);
    for (const a of anchors.slice(0, 15)) md.push(`- dead anchor ${a.anchor} on ${a.from}`);
  } finally { await context.close(); }
  return { pass: broken.length === 0 && anchors.length === 0, md, data: { pages, broken, anchors } };
}

// ---------- a11y: axe-core when available, plus built-in checks and a keyboard walk ----------
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function basicA11y() {
  const name = (el) => (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || el.getAttribute('alt') || el.value || '').trim()
    || [...el.querySelectorAll('img[alt],svg title')].map((x) => x.getAttribute('alt') || x.textContent).join('').trim()
    || (el.getAttribute('aria-labelledby') ? (document.getElementById(el.getAttribute('aria-labelledby').split(' ')[0])?.textContent || '').trim() : '');
  const sel = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; else if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.'); return s.slice(0, 80); };
  const issues = []; const add = (rule, els, help) => { if (els.length) issues.push({ rule, count: els.length, help, examples: els.slice(0, 5).map(sel) }); };
  if (!document.documentElement.lang) issues.push({ rule: 'html-lang', count: 1, help: 'Add lang="..." on <html>.', examples: ['html'] });
  if (!document.title.trim()) issues.push({ rule: 'page-title', count: 1, help: 'Add a <title>.', examples: ['head'] });
  add('image-alt', [...document.querySelectorAll('img:not([alt]):not([role=presentation])')], 'Give every image an alt text (alt="" for decoration).');
  add('label', [...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=image]),select,textarea')].filter((el) =>
    !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.getAttribute('title') && !el.closest('label') && !(el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`))), 'Give every form field a visible label.');
  add('button-name', [...document.querySelectorAll('button,[role=button]')].filter((el) => !name(el)), 'Give every button a name (text or aria-label).');
  add('link-name', [...document.querySelectorAll('a[href]')].filter((el) => !name(el)), 'Give every link a name (text or aria-label).');
  const ids = {}; for (const e of document.querySelectorAll('[id]')) ids[e.id] = (ids[e.id] || 0) + 1;
  const dup = Object.keys(ids).filter((k) => k && ids[k] > 1);
  if (dup.length) issues.push({ rule: 'duplicate-id', count: dup.length, help: 'IDs must be unique.', examples: dup.slice(0, 5) });
  if (!document.querySelector('main,[role=main]')) issues.push({ rule: 'landmark-main', count: 1, help: 'Wrap the main content in <main>.', examples: ['body'] });
  if (document.querySelectorAll('h1').length !== 1) issues.push({ rule: 'one-h1', count: 1, help: `Page has ${document.querySelectorAll('h1').length} h1 headings; use exactly one.`, examples: ['h1'] });
  let last = 0; const skips = [];
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { const l = Number(h.tagName[1]); if (last && l > last + 1) skips.push(h); last = l; }
  add('heading-order', skips, 'Do not skip heading levels (h2 then h4).');
  const vp = document.querySelector('meta[name=viewport]')?.content || '';
  if (/user-scalable\s*=\s*(no|0)/i.test(vp) || /maximum-scale\s*=\s*1(\.0)?\b/i.test(vp)) issues.push({ rule: 'meta-viewport', count: 1, help: 'Do not block pinch zoom.', examples: [vp] });
  add('tabindex', [...document.querySelectorAll('[tabindex]')].filter((e) => Number(e.getAttribute('tabindex')) > 0), 'Avoid tabindex above 0.');
  return issues;
}

async function keyboardWalk(page, steps = 40) {
  const stops = []; let repeats = 0;
  await page.locator('body').click({ position: { x: 1, y: 1 }, timeout: 2000 }).catch(() => {});
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      return { tag: el.tagName.toLowerCase(), name: (el.getAttribute('aria-label') || el.textContent || el.value || el.getAttribute('placeholder') || '').trim().slice(0, 50),
        ring: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none', visible: r.width > 0 && r.height > 0 };
    });
    if (!s) { if (stops.length) break; continue; }
    const key = `${s.tag}|${s.name}`;
    if (stops.length && stops[stops.length - 1].key === key) { repeats++; if (repeats >= 3) break; } else repeats = 0;
    stops.push({ ...s, key });
  }
  return { count: stops.length, trapSuspected: repeats >= 3, noName: stops.filter((s) => !s.name).length, noRing: stops.filter((s) => !s.ring).length, hidden: stops.filter((s) => !s.visible).length,
    order: stops.slice(0, 25).map((s) => `${s.tag} "${s.name}"`) };
}

export async function a11y(ctx) {
  const urls = await collectUrls(ctx); const axePath = resolvePkg('axe-core/axe.min.js'); const axeSource = axePath ? fs.readFileSync(axePath, 'utf8') : null;
  const md = ['# Accessibility check', '', axeSource ? 'Engine: axe-core (WCAG 2.0/2.1/2.2 A and AA) + built-in checks + keyboard walk.' : 'Engine: built-in checks + keyboard walk only. For the full WCAG rule set install axe-core (see scripts/doctor.mjs).', ''];
  const data = { engine: axeSource ? 'axe-core' : 'basic', pages: [] }; let serious = 0;
  for (const url of urls) {
    const { context, page } = await openPage(ctx);
    try {
      await gotoSettled(page, url);
      const p = { url, basic: await page.evaluate(basicA11y), axe: null };
      if (axeSource) {
        try {
          await page.evaluate(axeSource);
          const r = await page.evaluate(async (tags) => {
            const out = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] });
            const pick = (v) => ({ id: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl, nodes: v.nodes.length, examples: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) });
            return { violations: out.violations.map(pick), needsReview: out.incomplete.map(pick) };
          }, AXE_TAGS);
          p.axe = r;
        } catch (e) { p.axeError = String(e.message).split('\n')[0]; }
      }
      p.keyboard = await keyboardWalk(page);
      data.pages.push(p);
      const viol = p.axe ? p.axe.violations : [];
      const bad = viol.filter((v) => ['critical', 'serious'].includes(v.impact)).length + (p.axe ? 0 : p.basic.length) + (p.keyboard.trapSuspected ? 1 : 0);
      serious += bad;
      md.push(`## ${bad ? 'FAIL' : 'ok'} ${url}`);
      for (const v of viol) md.push(`- [${v.impact}] ${v.id}: ${v.help} (${v.nodes} place(s), e.g. ${v.examples[0] || ''})`);
      if (!p.axe) for (const b of p.basic) md.push(`- ${b.rule}: ${b.help} (${b.count}; e.g. ${b.examples[0]})`);
      else for (const b of p.basic.filter((b) => ['one-h1', 'heading-order', 'landmark-main', 'tabindex'].includes(b.rule))) md.push(`- [note] ${b.rule}: ${b.help}`);
      if (p.axe && p.axe.needsReview.length) md.push(`- ${p.axe.needsReview.length} rule(s) need a human look (see JSON).`);
      md.push(`- Keyboard: ${p.keyboard.count} Tab stop(s); ${p.keyboard.noName} without a name; ${p.keyboard.noRing} with no clear focus ring${p.keyboard.trapSuspected ? '; FOCUS TRAP suspected' : ''}.`, '');
    } finally { await context.close(); }
  }
  md.push('Limit: automatic checks find only part of WCAG. Focus order, meaning, captions and screen-reader use still need a person.');
  return { pass: serious === 0, md, data };
}

// ---------- responsive: real device sizes, sideways scroll, tap targets ----------
export async function responsive(ctx) {
  const url = ctx.urls[0]; const md = [`# Responsive check: ${url}`, '']; const data = { url, views: [] }; let bad = 0;
  const wanted = list(ctx.flags.devices).length ? list(ctx.flags.devices) : ['iPhone SE', 'iPhone 15', 'Pixel 7', 'iPad Mini'];
  const views = wanted.filter((n) => ctx.pw.devices[n]).map((n) => ({ name: n, opts: deviceOpts(ctx, n), mobile: true }));
  views.push({ name: 'laptop-1366', opts: { viewport: { width: 1366, height: 768 } } }, { name: 'desktop-1920', opts: { viewport: { width: 1920, height: 1080 } } });
  for (const v of views) {
    const context = await ctx.browser.newContext({ ...v.opts, ...(ctx.flags.state ? { storageState: ctx.flags.state } : {}) }); const page = await context.newPage();
    try {
      await gotoSettled(page, url);
      const shot = path.join(ctx.dir, `responsive-${slug(v.name)}.png`);
      await page.screenshot({ path: shot, fullPage: true, animations: 'disabled' });
      const r = await page.evaluate(([mobile, vwIn]) => {
        const vw = vwIn || window.innerWidth; const overflow = document.documentElement.scrollWidth > vw + 1; const wide = [];
        if (overflow) for (const el of document.querySelectorAll('body *')) {
          const b = el.getBoundingClientRect(); if (b.width && (b.right > vw + 1 || b.left < -1) && wide.length < 5) wide.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''} (${Math.round(b.width)}px wide)`);
        }
        let small = 0;
        if (mobile) for (const el of document.querySelectorAll('a[href],button,input,select,[role=button]')) { const b = el.getBoundingClientRect(); if (b.width && b.height && (b.width < 24 || b.height < 24)) small++; }
        return { vw, overflow, wide, smallTargets: small, tinyText: [...document.querySelectorAll('p,span,a,li,td,label')].filter((e) => e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 11).length };
      }, [Boolean(v.mobile), page.viewportSize()?.width]);
      if (r.overflow) bad++;
      data.views.push({ name: v.name, screenshot: shot, ...r });
      md.push(`- ${r.overflow ? 'FAIL' : 'ok'} ${v.name} (${r.vw}px): ${r.overflow ? 'sideways scroll; widest: ' + r.wide.join('; ') : 'fits'}${v.mobile ? `; ${r.smallTargets} tap target(s) under 24px` : ''}; ${r.tinyText} very small text item(s). ${shot}`);
    } finally { await context.close(); }
  }
  md.push('', 'Next: open the screenshots with the Read tool to judge the layout by eye.');
  return { pass: bad === 0, md, data };
}

// ---------- seo ----------
export async function seo(ctx) {
  const urls = await collectUrls(ctx); const md = ['# SEO check', '']; const data = { pages: [], site: {} }; let bad = 0;
  const { context, page } = await openPage(ctx);
  try {
    const origin = new URL(urls[0]).origin;
    for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt']) {
      try { const r = await context.request.get(`${origin}/${f}`, { timeout: 10000, failOnStatusCode: false }); data.site[f] = r.status(); } catch { data.site[f] = 'no response'; }
    }
    md.push(`Site files: robots.txt ${data.site['robots.txt']}, sitemap.xml ${data.site['sitemap.xml']}, llms.txt ${data.site['llms.txt']} (llms.txt is optional).`, '');
    for (const url of urls) {
      const res = await gotoSettled(page, url).catch(() => null);
      const p = await page.evaluate(() => {
        const meta = (n) => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content?.trim() || null;
        const jsonld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { const j = JSON.parse(s.textContent); return { ok: true, type: [].concat(j).map((x) => x['@type']).join(',') }; } catch { return { ok: false }; } });
        return { title: document.title.trim(), description: meta('description'), canonical: document.querySelector('link[rel=canonical]')?.href || null, robots: meta('robots'),
          h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim().slice(0, 80)), lang: document.documentElement.lang || null, viewport: meta('viewport'),
          og: { title: meta('og:title'), description: meta('og:description'), image: meta('og:image'), url: meta('og:url') }, twitterCard: meta('twitter:card'),
          hreflang: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang), jsonld, imagesNoAlt: document.querySelectorAll('img:not([alt])').length,
          words: (document.body.innerText || '').split(/\s+/).filter(Boolean).length };
      });
      const issues = [];
      if (!p.title) issues.push('no title'); else if (p.title.length < 15 || p.title.length > 65) issues.push(`title length ${p.title.length} (aim for 15-65)`);
      if (!p.description) issues.push('no meta description'); else if (p.description.length < 50 || p.description.length > 165) issues.push(`description length ${p.description.length} (aim for 50-165)`);
      if (!p.canonical) issues.push('no canonical link');
      if (p.h1.length !== 1) issues.push(`${p.h1.length} h1 headings (want 1)`);
      if (!p.lang) issues.push('no html lang');
      if (!p.viewport) issues.push('no viewport meta');
      if (!p.og.title || !p.og.image) issues.push('Open Graph title or image missing (link previews)');
      if (p.jsonld.some((j) => !j.ok)) issues.push('broken JSON-LD block');
      if (p.robots && /noindex/i.test(p.robots)) issues.push('page is set to noindex');
      if (p.imagesNoAlt) issues.push(`${p.imagesNoAlt} image(s) without alt`);
      if (p.words < 150) issues.push(`thin content (${p.words} words)`);
      const hard = issues.filter((i) => /no title|no meta description|broken JSON-LD|h1 headings/.test(i)).length; bad += hard;
      data.pages.push({ url, status: res ? res.status() : null, ...p, issues });
      md.push(`## ${hard ? 'FAIL' : issues.length ? 'warn' : 'ok'} ${url}`, `- Title: "${p.title}"`, ...issues.map((i) => `- ${i}`), p.hreflang.length ? `- hreflang: ${p.hreflang.join(', ')}` : '- no hreflang tags', '');
    }
  } finally { await context.close(); }
  return { pass: bad === 0, md, data };
}
