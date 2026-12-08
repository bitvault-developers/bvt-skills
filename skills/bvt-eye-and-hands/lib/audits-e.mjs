// EYE audits, part E: the same page in several browsers, side by side
import fs from 'node:fs';
import path from 'node:path';
import { attachCollectors, gotoSettled, list, slug } from './core.mjs';
import { pixelDiff } from './audits-b.mjs';
import { openPage } from './audits-a.mjs';
import { takeMarks, marksTable } from './marks.mjs';

// ---------- marks: a number on every control, each mapped to a stable target ----------
export async function marks(ctx) {
  const url = ctx.urls[0]; const { context, page } = await openPage(ctx);
  try {
    await gotoSettled(page, url); const shot = path.join(ctx.dir, `marks-${slug(url)}.png`); const m = await takeMarks(page, { full: Boolean(ctx.flags['full-page']), shot });
    const file = path.join(ctx.dir, `marks-${slug(url)}.json`); fs.writeFileSync(file, JSON.stringify({ url, at: new Date().toISOString(), viewport: page.viewportSize(), marks: m }, null, 2));
    const none = m.filter((x) => !x.target); const fragile = m.filter((x) => x.fragile);
    const md = [`# Marks: ${url}`, '', `${m.length} control(s) numbered${ctx.flags['full-page'] ? ' on the whole page' : ' in the visible part of the page'}.`, `- Picture with numbers: ${shot}`, `- Number to target map: ${file}`, '', ...marksTable(m), '',
      ...(none.length ? [`- [warn] ${none.length} control(s) have no name and no label, so nothing stable points at them: ${none.slice(0, 6).map((x) => '#' + x.n).join(', ')}. Give them a label or a data-testid.`] : []),
      ...(fragile.length ? [`- [warn] ${fragile.length} control(s) share a name with others and can only be found by position: ${fragile.slice(0, 6).map((x) => '#' + x.n).join(', ')}.`] : []),
      'Next: Read the picture, then act by number with hands.mjs act (references/flows.md), or use { "mark": 7 } targets in a flow with "marks": "<this json>".'];
    return { pass: true, md, data: { url, marks: m, picture: shot, map: file } };
  } finally { await context.close(); }
}

function pageFacts() {
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden'; };
  const count = (sel) => [...document.querySelectorAll(sel)].filter(vis).length;
  return { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, height: document.documentElement.scrollHeight, links: count('a[href]'), buttons: count('button,[role=button],input[type=submit]'),
    inputs: count('input:not([type=hidden]),select,textarea'), images: count('img'), brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.src).map((i) => i.src.slice(0, 120)).slice(0, 5),
    textLength: (document.body.innerText || '').trim().length };
}

export async function browsers(ctx) {
  const url = ctx.urls[0]; const names = list(ctx.flags.browsers).length ? list(ctx.flags.browsers) : ['chromium', 'firefox', 'webkit'];
  const [w, h] = String(ctx.flags.viewport || '1280x800').split('x').map(Number); const maxDiff = Number(ctx.flags['max-diff'] ?? 30); const results = []; const missing = [];
  for (const n of names) {
    let b; let own = false;
    try { if (n === ctx.browserName && !ctx.flags.cdp) b = ctx.browser; else { b = await ctx.pw[n].launch({ headless: true }); own = true; } } catch (e) { missing.push(`${n} (${String(e.message).split('\n')[0].slice(0, 90)})`); continue; }
    const context = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce', ...(ctx.flags.state ? { storageState: ctx.flags.state } : {}) });
    try {
      const page = await context.newPage(); const col = attachCollectors(page); let status = null; let loadError = null;
      try { const res = await gotoSettled(page, url); status = res ? res.status() : null; } catch (e) { loadError = String(e.message).split('\n')[0]; }
      await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {}); await page.waitForTimeout(300);
      const shot = path.join(ctx.dir, `browsers-${slug(url)}-${n}.png`); await page.screenshot({ path: shot, fullPage: Boolean(ctx.flags['full-page']), animations: 'disabled', caret: 'hide' }).catch(() => {});
      results.push({ browser: n, version: b.version(), status, loadError, screenshot: shot, facts: await page.evaluate(pageFacts).catch(() => null), pageErrors: col.pageErrors.map((e) => e.message), consoleErrors: col.consoleErrors.length, bad: col.badResponses.length });
    } finally { await context.close(); if (own) await b.close(); }
  }
  if (results.length < 2) throw new Error(`Needs at least two browsers; found ${results.map((r) => r.browser).join(', ') || 'none'}. Missing: ${missing.join('; ')}. Install: node scripts/pw.mjs install firefox webkit (ask the user first)`);
  const base = results.find((r) => r.browser === 'chromium') || results[0]; const issues = []; const warns = [];
  for (const r of results) {
    if (r === base) { r.diffPct = 0; continue; }
    const d = path.join(ctx.dir, `browsers-${slug(url)}-${r.browser}-diff.png`); try { const x = await pixelDiff(ctx.browser, base.screenshot, r.screenshot, d); r.diffPct = Number(((x.diff / x.total) * 100).toFixed(1)); r.diff = d; } catch { r.diffPct = null; }
    if (r.diffPct > maxDiff) (ctx.flags.strict ? issues : warns).push(`${r.browser} looks ${r.diffPct}% different from ${base.browser} (limit ${maxDiff}%). Fonts always differ a little; open the diff image.`);
  }
  const errs = (r) => new Set(r.pageErrors.map((m) => m.slice(0, 100)));
  for (const r of results) {
    if (r.loadError) issues.push(`${r.browser}: the page did not load (${r.loadError}).`);
    const only = [...errs(r)].filter((m) => results.some((o) => o !== r && !errs(o).has(m))); for (const m of only.slice(0, 3)) issues.push(`Only in ${r.browser}: uncaught error "${m}"`);
    if (!r.facts) continue; const f = r.facts; const bf = base.facts;
    if (f.scrollW > f.innerW + 1 && !(bf && bf.scrollW > bf.innerW + 1)) issues.push(`${r.browser}: sideways scroll (page is ${f.scrollW}px wide in a ${f.innerW}px window).`);
    if (f.brokenImages.length && r !== base) issues.push(`${r.browser}: ${f.brokenImages.length} image(s) do not show, e.g. ${f.brokenImages[0]}`);
    if (r !== base && bf) {
      for (const k of ['buttons', 'inputs', 'links']) if (f[k] !== bf[k]) issues.push(`${r.browser} shows ${f[k]} ${k}, ${base.browser} shows ${bf[k]}.`);
      if (bf.height && Math.abs(f.height - bf.height) / bf.height > 0.25) warns.push(`${r.browser}: page height ${f.height}px vs ${bf.height}px in ${base.browser}.`);
      if (bf.textLength > 50 && f.textLength < bf.textLength * 0.7) issues.push(`${r.browser} shows much less text (${f.textLength} vs ${bf.textLength} characters): something did not render.`);
    }
  }
  const uniq = (a) => [...new Set(a)];
  const md = [`# Browser check: ${url}`, '', `Same page, same ${w}x${h} window, in ${results.length} browser engine(s). WebKit is the engine of Safari; it is close to Safari, not the same.`, '',
    '| Browser | Version | Status | Uncaught errors | Console errors | Buttons / inputs / links | Height | Looks different | Screenshot |', '|---|---|---|---|---|---|---|---|---|',
    ...results.map((r) => `| ${r.browser} | ${r.version} | ${r.status ?? 'none'} | ${r.pageErrors.length} | ${r.consoleErrors} | ${r.facts ? `${r.facts.buttons} / ${r.facts.inputs} / ${r.facts.links}` : '-'} | ${r.facts ? r.facts.height + 'px' : '-'} | ${r === base ? 'base' : r.diffPct === null ? '?' : r.diffPct + '%'} | ${r.screenshot} |`),
    '', ...uniq(issues).map((i) => `- [FAIL] ${i}`), ...uniq(warns).map((x) => `- [warn] ${x}`), ...(missing.length ? [`- [note] Not checked: ${missing.join('; ')}`] : []),
    '', 'Open the screenshots (or one contact sheet: node scripts/sheet.mjs <report folder> --match browsers) and compare them by eye.', 'Flags: --browsers chromium,webkit  --viewport 390x844  --full-page  --max-diff 30  --strict (a big pixel difference also fails)'];
  return { pass: uniq(issues).length === 0, md, data: { url, results, issues: uniq(issues), warns: uniq(warns), missing } };
}
