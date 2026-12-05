// EYE audits, part C: live feed (WebSocket), memory leak, design check, Lighthouse
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gotoSettled, redact, resolvePkg, slug, DEPS_DIR, SKILL_DIR } from './core.mjs';
import { openPage } from './audits-a.mjs';
import { pixelDiff, sideBySide } from './audits-b.mjs';
import { readFlow, doStep } from './flow.mjs';

// ---------- ws: is the live feed alive, steady and well formed ----------
export async function ws(ctx) {
  const url = ctx.urls[0]; const seconds = Number(ctx.flags.seconds || 10); const minMessages = Number(ctx.flags['min-messages'] ?? 1); const maxGap = Number(ctx.flags['max-gap'] || 0);
  const { context, page } = await openPage(ctx); const sockets = [];
  page.on('websocket', (w) => {
    const s = { url: w.url().slice(0, 200), received: 0, sent: 0, bytes: 0, json: 0, notJson: 0, binary: 0, maxGapMs: 0, last: null, closedEarly: false, error: null, kinds: {}, samples: [] }; sockets.push(s);
    w.on('framereceived', (f) => {
      const now = Date.now(); if (s.last) s.maxGapMs = Math.max(s.maxGapMs, now - s.last); s.last = now; s.received++; s.bytes += f.payload.length;
      if (typeof f.payload !== 'string') { s.binary++; return; }
      try { const j = JSON.parse(f.payload); s.json++; const k = String(j?.type ?? j?.event ?? j?.channel ?? j?.e ?? j?.op ?? j?.method ?? (Array.isArray(j) ? 'array' : Object.keys(j || {}).slice(0, 3).join('+'))).slice(0, 40); s.kinds[k] = (s.kinds[k] || 0) + 1; } catch { s.notJson++; }
      if (s.samples.length < 3) s.samples.push(redact(f.payload).slice(0, 200));
    });
    w.on('framesent', () => s.sent++); w.on('close', () => { s.closedEarly = true; }); w.on('socketerror', (e) => { s.error = String(e).slice(0, 200); });
  });
  try {
    await gotoSettled(page, url); await page.waitForTimeout(seconds * 1000);
    for (const s of sockets) delete s.last;
    const issues = []; const byUrl = {};
    if (!sockets.length && !ctx.flags['allow-none']) issues.push('The page opened no WebSocket at all.');
    for (const s of sockets) {
      byUrl[s.url] = (byUrl[s.url] || 0) + 1;
      if (s.error) issues.push(`Socket error on ${s.url}: ${s.error}`);
      if (s.closedEarly) issues.push(`Socket closed while the page was still open: ${s.url}`);
      if (s.received < minMessages) issues.push(`Only ${s.received} message(s) in ${seconds}s on ${s.url} (wanted at least ${minMessages}).`);
      if (maxGap && s.maxGapMs > maxGap) issues.push(`Feed went silent for ${s.maxGapMs} ms on ${s.url} (limit ${maxGap}).`);
      if (s.notJson && s.json) issues.push(`${s.notJson} message(s) were not valid JSON on ${s.url}.`);
    }
    for (const [u, n] of Object.entries(byUrl)) if (n > 2) issues.push(`Reconnect loop: ${n} connections to ${u} in ${seconds}s.`);
    const md = [`# Live feed check: ${url}`, '', `Watched ${seconds}s. ${sockets.length} WebSocket(s).`, '',
      ...sockets.map((s) => `- ${s.url}: ${s.received} in (${(s.received / seconds).toFixed(1)}/s, ${Math.round(s.bytes / 1024)} KB), ${s.sent} out, longest silence ${s.maxGapMs} ms, kinds: ${Object.entries(s.kinds).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${k} x${n}`).join(', ') || (s.binary ? 'binary' : 'none')}`),
      '', ...issues.map((i) => `- [FAIL] ${i}`), '', 'Flags: --seconds 30  --min-messages 10  --max-gap 5000  --allow-none. Message samples are in the JSON report.'];
    return { pass: issues.length === 0, md, data: { url, seconds, sockets, issues } };
  } finally { await context.close(); }
}

// ---------- heap snapshots: which kinds of objects grew, and removed page elements still held ----------
async function heapCounts(cdp) {
  const chunks = []; const h = (e) => chunks.push(e.chunk); cdp.on('HeapProfiler.addHeapSnapshotChunk', h);
  try { await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false }); } finally { cdp.off('HeapProfiler.addHeapSnapshotChunk', h); }
  const snap = JSON.parse(chunks.join('')); const meta = snap.snapshot.meta; const F = meta.node_fields; const N = F.length; const types = meta.node_types[0];
  const iT = F.indexOf('type'); const iN = F.indexOf('name'); const iS = F.indexOf('self_size'); const iD = F.indexOf('detachedness'); const nodes = snap.nodes; const str = snap.strings;
  const keep = new Set(['object', 'array', 'closure', 'native', 'string', 'regexp']); const by = {}; const detached = {};
  for (let i = 0; i < nodes.length; i += N) {
    const t = types[nodes[i + iT]]; if (!keep.has(t)) continue; let name = t === 'string' ? '(text strings)' : t === 'closure' ? `function ${str[nodes[i + iN]] || '(anonymous)'}` : str[nodes[i + iN]] || `(${t})`;
    if (t === 'array') name = `${name} [array storage]`; if (name.length > 70) name = name.slice(0, 67) + '...';
    const isDet = (iD >= 0 && nodes[i + iD] === 2) || /^Detached /.test(name);
    if (isDet && t === 'native') { const k = name.replace(/^Detached /, ''); detached[k] = (detached[k] || 0) + 1; }
    const e = (by[name] ||= { count: 0, size: 0 }); e.count++; e.size += nodes[i + iS];
  }
  return { by, detached, total: Object.values(by).reduce((a, x) => a + x.size, 0) };
}
function heapDiff(a, b) {
  const grew = Object.entries(b.by).map(([k, v]) => ({ name: k, count: v.count - (a.by[k]?.count || 0), mb: Number(((v.size - (a.by[k]?.size || 0)) / 1048576).toFixed(2)) })).filter((x) => x.mb >= 0.05 || x.count >= 200).sort((x, y) => y.mb - x.mb || y.count - x.count).slice(0, 8);
  const det = Object.entries(b.detached).map(([k, n]) => ({ name: k, count: n - (a.detached[k] || 0), total: n })).filter((x) => x.count > 0).sort((x, y) => y.count - x.count).slice(0, 8);
  return { grew, detached: det, detachedTotal: Object.values(b.detached).reduce((x, y) => x + y, 0) };
}

// ---------- memory: does the page keep growing while it runs ----------
export async function memory(ctx) {
  if (ctx.browserName !== 'chromium') throw new Error('The memory check needs Chromium.');
  const url = ctx.urls[0]; const rounds = Math.max(4, Number(ctx.flags.rounds || 8)); const interval = Number(ctx.flags.interval || 2000); const maxGrowth = Number(ctx.flags['max-growth-mb'] || 3);
  const flow = ctx.flags.flow ? readFlow(String(ctx.flags.flow)) : null; const { context, page } = await openPage(ctx);
  try {
    const cdp = await context.newCDPSession(page); await cdp.send('Performance.enable'); await gotoSettled(page, url);
    const state = { base: url, vars: {}, flags: ctx.flags, dir: ctx.dir, artifacts: [], timeout: 10000 };
    const act = async () => { if (flow) for (const st of flow.steps) await doStep(page, st, state); else await page.waitForTimeout(interval); };
    const measure = async () => {
      await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
      return { heapMB: Number((h.usedSize / 1048576).toFixed(2)), nodes: m.Nodes, listeners: m.JSEventListeners };
    };
    await act(); await act(); const samples = [await measure()]; // two warm-up rounds, then the baseline
    const heapA = ctx.flags.heap ? await heapCounts(cdp) : null;
    await cdp.send('HeapProfiler.startSampling', { samplingInterval: 16384 }).catch(() => {});
    for (let i = 0; i < rounds; i++) { await act(); samples.push(await measure()); }
    // which code allocated the memory that is still alive (sampled)
    const sites = {}; try { const prof = await cdp.send('HeapProfiler.stopSampling'); (function walk(n) { const f = n.callFrame; if (n.selfSize > 0 && f.url) { const k = `${f.functionName || '(anonymous)'} at ${f.url.replace(/^https?:\/\/[^/]+/, '')}:${f.lineNumber + 1}`; sites[k] = (sites[k] || 0) + n.selfSize; } for (const c of n.children || []) walk(c); })(prof.profile.head); } catch { /* not available */ }
    const heap = heapA ? heapDiff(heapA, await heapCounts(cdp)) : null;
    const where = Object.entries(sites).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => ({ site: k, mb: Number((v / 1048576).toFixed(2)) })).filter((x) => x.mb >= 0.2);
    const first = samples[0]; const last = samples[samples.length - 1]; const rising = (k) => samples.slice(1).filter((s, i) => s[k] > samples[i][k]).length / rounds;
    const growth = { heapMB: Number((last.heapMB - first.heapMB).toFixed(2)), nodes: last.nodes - first.nodes, listeners: last.listeners - first.listeners };
    const issues = [];
    if (growth.heapMB > maxGrowth && rising('heapMB') >= 0.7) issues.push(`JavaScript memory grew ${growth.heapMB} MB over ${rounds} round(s) and rose in ${Math.round(rising('heapMB') * 100)}% of them.`);
    if (growth.nodes > 500 && rising('nodes') >= 0.7) issues.push(`Page elements grew by ${growth.nodes} and never came back down.`);
    if (growth.listeners > 100 && rising('listeners') >= 0.7) issues.push(`Event listeners grew by ${growth.listeners}.`);
    const detGrow = heap ? heap.detached.reduce((a, x) => a + x.count, 0) : 0; if (detGrow > 50) issues.push(`${detGrow} page element(s) were removed from the page but are still held in memory (detached).`);
    const md = [`# Memory check: ${url}`, '', flow ? `Each round ran the flow "${flow.name}" (${flow.steps.length} step(s)).` : `Each round let the page run for ${interval} ms (good for live feeds and timers).`, 'Memory is measured after a forced clean-up, so growth here is memory the page still holds.', '',
      '| Round | Memory (MB) | Elements | Listeners |', '|---|---|---|---|', ...samples.map((s, i) => `| ${i === 0 ? 'start' : i} | ${s.heapMB} | ${s.nodes} | ${s.listeners} |`), '',
      `Growth: ${growth.heapMB} MB, ${growth.nodes} element(s), ${growth.listeners} listener(s). Limit: ${maxGrowth} MB.`, ...issues.map((i) => `- [FAIL] ${i}`),
      ...(issues.length && where.length ? ['', 'Code that allocated the memory still held (sampled, biggest first):', ...where.map((w) => `- ${w.mb} MB: ${w.site}`)] : []),
      ...(heap ? ['', 'Heap snapshots, start vs end (which kinds of objects grew):', ...(heap.grew.length ? heap.grew.map((g) => `- ${g.name}: ${g.count >= 0 ? '+' : ''}${g.count} object(s), ${g.mb >= 0 ? '+' : ''}${g.mb} MB`) : ['- nothing grew noticeably']),
        heap.detached.length ? `Removed from the page but still held (detached): ${heap.detached.map((d) => `${d.name} +${d.count}`).join(', ')}. Something keeps a reference to them (a list, a cache, a listener).` : `Detached page elements: ${heap.detachedTotal} (no growth).`] : []),
      '', issues.length ? 'Likely causes: a list or cache that only grows (order book rows, chart points, logs), timers or sockets that are never cleared, listeners added on every render.' : 'No steady growth seen.',
      'Flags: --rounds 12  --interval 5000  --flow round.json (steps to repeat, for example open and close a dialog)  --max-growth-mb 3  --heap (object kinds and detached elements; slower)'];
    return { pass: issues.length === 0, md, data: { url, rounds, samples, growth, where, heap, issues } };
  } finally { await context.close(); }
}

// ---------- design: compare with a design image and with a theme (colours, fonts, sizes) ----------
const pngSize = (file) => { const b = fs.readFileSync(file); if (b.toString('ascii', 1, 4) !== 'PNG') throw new Error('The reference image must be a PNG (export the frame from the design tool as PNG).'); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
const parseColor = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; } const h = String(c).replace('#', ''); if (/^[0-9a-f]{6}$/i.test(h)) return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 }; if (/^[0-9a-f]{3}$/i.test(h)) return { r: parseInt(h[0] + h[0], 16), g: parseInt(h[1] + h[1], 16), b: parseInt(h[2] + h[2], 16), a: 1 }; return null; };
const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

function inventory() {
  const colors = {}; const fonts = {}; const sizes = {}; const hit = (map, key, el) => { const m = (map[key] ||= { count: 0, example: '' }); m.count++; if (!m.example) m.example = `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''}`; };
  let seen = 0;
  for (const el of document.querySelectorAll('body, body *')) {
    if (seen > 4000) break; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue; seen++;
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (hasText) { hit(colors, cs.color, el); hit(fonts, cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), el); hit(sizes, String(Math.round(parseFloat(cs.fontSize))), el); }
    if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') hit(colors, cs.backgroundColor, el);
    if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') hit(colors, cs.borderTopColor, el);
  }
  return { colors, fonts, sizes };
}

export async function design(ctx) {
  const url = ctx.urls[0]; const md = [`# Design check: ${url}`, '']; const data = { url }; const issues = [];
  const ref = ctx.flags.ref ? path.resolve(String(ctx.flags.ref)) : null; let themeFile = ctx.flags.theme ? String(ctx.flags.theme) : null;
  if (themeFile === 'bitvault') themeFile = path.join(SKILL_DIR, 'templates', 'theme-bitvault.json');
  const theme = themeFile ? JSON.parse(fs.readFileSync(themeFile, 'utf8')) : null; let extra = {};
  if (ref) { const { w, h } = pngSize(ref); const scale = Number(ctx.flags['ref-scale'] || 1); extra = { viewport: { width: Math.round(w / scale), height: Math.min(Math.round(h / scale), 8000) }, deviceScaleFactor: scale }; }
  if (theme && theme.colorScheme) extra.colorScheme = theme.colorScheme;
  const { context, page } = await openPage(ctx, { ...extra, reducedMotion: 'reduce' });
  try {
    await gotoSettled(page, url); await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    if (ref) {
      const now = path.join(ctx.dir, `design-${slug(url)}-now.png`); const diff = path.join(ctx.dir, `design-${slug(url)}-diff.png`); const limit = Number(ctx.flags['max-diff'] ?? 8);
      await page.screenshot({ path: now, animations: 'disabled', caret: 'hide' }); const r = await pixelDiff(ctx.browser, ref, now, diff); const pct = (r.diff / r.total) * 100;
      data.image = { reference: ref, current: now, diff, diffPct: Number(pct.toFixed(2)), ...r };
      if (pct > limit) issues.push(`The page differs from the design image in ${pct.toFixed(1)}% of pixels (limit ${limit}%).`);
      const side = pct > limit ? await sideBySide(ctx.browser, [['Design', ref], ['Page now', now], ['Differences in red', diff]], path.join(ctx.dir, `design-${slug(url)}-side-by-side.png`)).catch(() => null) : null; data.image.sideBySide = side;
      md.push('## Against the design image', `- ${pct > limit ? 'FAIL' : 'ok'}: ${pct.toFixed(1)}% of pixels differ (limit ${limit}%). Fonts and anti-aliasing always cause a little.`, `- Design: ${ref}`, `- Page now: ${now}`, `- Differences in red: ${diff}`, ...(side ? [`- All three side by side: ${side}`] : []), '- Open all three with the Read tool and name the real differences: spacing, colour, size, missing parts.', '');
    }
    const inv = await page.evaluate(inventory); const total = (m) => Object.values(m).reduce((a, x) => a + x.count, 0); const top = (m, n = 12) => Object.entries(m).sort((a, b) => b[1].count - a[1].count).slice(0, n);
    const colors = {}; for (const [k, v] of Object.entries(inv.colors)) { const c = parseColor(k); if (!c || c.a <= 0.5) continue; const h = hex(c); (colors[h] ||= { count: 0, example: v.example }).count += v.count; }
    data.inUse = { colors, fonts: inv.fonts, sizes: inv.sizes };
    if (theme) {
      const tol = Number(theme.tolerance ?? 10); const palette = (theme.colors || []).map(parseColor).filter(Boolean); const near = (h) => { const c = parseColor(h); return palette.some((p) => Math.max(Math.abs(p.r - c.r), Math.abs(p.g - c.g), Math.abs(p.b - c.b)) <= tol); };
      const offColors = Object.entries(colors).filter(([h]) => !near(h)).sort((a, b) => b[1].count - a[1].count); const offShare = total(colors) ? (offColors.reduce((a, [, v]) => a + v.count, 0) / total(colors)) * 100 : 0; const maxOff = Number(ctx.flags['max-off'] ?? 15);
      const okFonts = (theme.fonts || []).map((f) => f.toLowerCase()); const offFonts = okFonts.length ? top(inv.fonts, 50).filter(([f]) => !okFonts.includes(f.toLowerCase())) : [];
      const okSizes = (theme.fontSizes || []).map(String); const offSizes = okSizes.length ? top(inv.sizes, 50).filter(([s]) => !okSizes.includes(s)) : [];
      if (offShare > maxOff) issues.push(`${offShare.toFixed(0)}% of colour uses are outside the "${theme.name || 'theme'}" palette (limit ${maxOff}%).`);
      const fontShare = total(inv.fonts) ? (offFonts.reduce((a, [, v]) => a + v.count, 0) / total(inv.fonts)) * 100 : 0; if (fontShare > maxOff) issues.push(`${fontShare.toFixed(0)}% of text uses a font outside the theme.`);
      data.theme = { name: theme.name, offColors: offColors.slice(0, 30), offShare: Number(offShare.toFixed(1)), offFonts, offSizes };
      md.push(`## Against the theme "${theme.name || themeFile}"`, `- Colours: ${offShare.toFixed(0)}% of uses are off-palette (limit ${maxOff}%).`, ...offColors.slice(0, 8).map(([h, v]) => `  - ${h} used ${v.count}x, e.g. ${v.example}`),
        okFonts.length ? `- Fonts off-theme: ${offFonts.length ? offFonts.slice(0, 5).map(([f, v]) => `${f} (${v.count}x, e.g. ${v.example})`).join('; ') : 'none'}` : '- Fonts: no font list in the theme file',
        okSizes.length ? `- Text sizes off-scale: ${offSizes.length ? offSizes.slice(0, 8).map(([s, v]) => `${s}px (${v.count}x)`).join(', ') : 'none'}` : '- Text sizes: no size list in the theme file', '');
    } else {
      md.push('## What the page uses (no theme file given)', `- Colours: ${top(colors).map(([h, v]) => `${h} x${v.count}`).join(', ')}`, `- Fonts: ${top(inv.fonts, 6).map(([f, v]) => `${f} x${v.count}`).join(', ')}`, `- Text sizes: ${top(inv.sizes, 10).map(([s, v]) => `${s}px x${v.count}`).join(', ')}`, '', 'Make a theme file from this (see templates/theme-bitvault.json) and pass it with --theme.', '');
    }
    md.push(...issues.map((i) => `- [FAIL] ${i}`), 'Flags: --ref design.png [--ref-scale 2] [--max-diff 8]   --theme theme.json | --theme bitvault [--max-off 15]');
    return { pass: issues.length === 0, md, data: { ...data, issues } };
  } finally { await context.close(); }
}

// ---------- lighthouse: optional, needs the lighthouse package ----------
export async function lighthouse(ctx) {
  const main = resolvePkg('lighthouse'); const pins = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'pins.json'), 'utf8'));
  if (!main) throw new Error(`Lighthouse is not installed. It is optional and large. Ask the user, then: npm i --prefix "${DEPS_DIR}" lighthouse@${pins.npm.lighthouse}   (eye.mjs perf gives speed numbers without it)`);
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Lighthouse needs Node.js 22 or newer.');
  const url = ctx.urls[0]; const lh = (await import(pathToFileURL(main).href)).default; const port = 9300 + Math.floor(Math.random() * 600);
  const browser = await ctx.pw.chromium.launch({ headless: true, args: [`--remote-debugging-port=${port}`] });
  try {
    let config; if (ctx.flags.desktop) config = (await import(pathToFileURL(path.join(path.dirname(main), 'config', 'desktop-config.js')).href)).default;
    const r = await lh(url, { port, output: 'html', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }, config);
    const html = path.join(ctx.dir, `lighthouse-${slug(url)}.html`); fs.writeFileSync(html, Array.isArray(r.report) ? r.report[0] : r.report);
    const cat = r.lhr.categories; const score = (k) => (cat[k] && cat[k].score !== null ? Math.round(cat[k].score * 100) : null); const a = r.lhr.audits; const num = (k) => (a[k] ? a[k].displayValue || '' : '');
    const scores = { performance: score('performance'), accessibility: score('accessibility'), bestPractices: score('best-practices'), seo: score('seo') };
    const mins = { performance: ctx.flags['min-perf'], accessibility: ctx.flags['min-a11y'], bestPractices: ctx.flags['min-bp'], seo: ctx.flags['min-seo'] }; const issues = [];
    for (const [k, m] of Object.entries(mins)) if (m !== undefined && scores[k] !== null && scores[k] < Number(m)) issues.push(`${k} score ${scores[k]} is under ${m}.`);
    const worst = Object.values(a).filter((x) => x.score !== null && x.score < 0.5 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'manual').sort((x, y) => x.score - y.score).slice(0, 10).map((x) => `${x.title}${x.displayValue ? ' (' + x.displayValue + ')' : ''}`);
    const md = [`# Lighthouse: ${url}`, '', `${ctx.flags.desktop ? 'Desktop' : 'Phone (slow network and CPU simulated)'} run, Lighthouse ${r.lhr.lighthouseVersion}. Lab numbers from this machine: compare trends, not single runs.`, '',
      `- Performance ${scores.performance}, Accessibility ${scores.accessibility}, Best practices ${scores.bestPractices}, SEO ${scores.seo}  (0-100)`,
      `- LCP ${num('largest-contentful-paint')}, TBT ${num('total-blocking-time')}, CLS ${num('cumulative-layout-shift')}, Speed Index ${num('speed-index')}`, ...(worst.length ? ['- Weakest points:', ...worst.map((w) => `  - ${w}`)] : []),
      `- Full report: ${html}`, ...issues.map((i) => `- [FAIL] ${i}`), '', 'Flags: --desktop   --min-perf 60 --min-a11y 90 --min-bp 90 --min-seo 90 (without these it only reports).'];
    return { pass: issues.length === 0, md, data: { url, scores, worst, report: html, issues } };
  } finally { await browser.close(); }
}
