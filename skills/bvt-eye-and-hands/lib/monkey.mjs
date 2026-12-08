// Monkey test: random but repeatable clicking and typing, looking for crashes. Stays on the site, skips risky buttons.
import { doStep } from './flow.mjs';

// Buttons a random tester must not press unless the user says so (--danger, local or staging with test data only).
export const DANGER = /\b(delete|remove|pay|purchase|buy|sell|withdraw|transfer|send|log ?out|sign ?out|unsubscribe|confirm|place order|deposit|reset|erase|destroy|close account|revoke|approve|swap|stake|unstake|claim|bridge|mint|burn|submit order|cancel order)\b/i;

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function candidates() {
  const out = []; const clean = (s) => String(s || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none'; };
  for (const el of document.querySelectorAll('button,[role=button],[role=tab],[role=menuitem],summary,a[href],input:not([type=hidden]),select,textarea')) {
    if (!vis(el) || el.disabled) continue; const tag = el.tagName.toLowerCase(); const n = clean(el.getAttribute('aria-label') || el.textContent || el.value);
    if (tag === 'a') { let same = false; try { same = new URL(el.href).origin === location.origin; } catch { /* bad link */ } if (!same || !n || el.hasAttribute('download') || el.target === '_blank') continue; out.push({ kind: 'click', text: n, target: { role: 'link', name: n, exact: true } }); continue; }
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      if (['submit', 'button', 'reset', 'image'].includes(el.type)) { if (n) out.push({ kind: 'click', text: n, target: { role: 'button', name: n, exact: true } }); continue; }
      if (el.type === 'file') continue; const label = clean(el.labels && el.labels[0] ? el.labels[0].textContent : el.getAttribute('aria-label'));
      const t = label ? { label, exact: true } : el.placeholder ? { placeholder: el.placeholder } : el.id ? { css: '#' + CSS.escape(el.id) } : el.name ? { css: `${tag}[name="${el.name}"]` } : null; if (!t) continue;
      if (['checkbox', 'radio'].includes(el.type)) out.push({ kind: 'check', text: label || el.name, target: t });
      else if (tag === 'select') out.push({ kind: 'select', text: label, target: t, options: [...el.options].map((o) => o.value).filter(Boolean).slice(0, 10) });
      else out.push({ kind: 'fill', text: label || el.placeholder, target: t, type: el.type });
      continue;
    }
    if (!n) continue; out.push({ kind: 'click', text: n, target: tag === 'summary' ? { text: n, exact: true } : { role: el.getAttribute('role') || 'button', name: n, exact: true } });
  }
  return out.slice(0, 200);
}

const ODD = ['test', '0', '-1', '999999999999', '<b>x</b>', "it's", 'ａｂｃ', 'नमस्ते', 'a'.repeat(300), ' ', ''];

export async function monkey(page, context, collected, opts) {
  const rnd = rng(opts.seed); const origin = new URL(page.url()).origin; const start = page.url().replace(origin, '') || '/'; const end = Date.now() + opts.seconds * 1000;
  const steps = []; const problems = []; let skipped = 0; let stuck = 0; let firstProblemAt = null; const seen = new Set();
  page.on('dialog', (d) => d.dismiss().catch(() => {})); context.on('page', (p) => { if (p !== page) p.close().catch(() => {}); });
  const state = { base: origin, vars: {}, flags: opts.flags || {}, dir: opts.dir, artifacts: [], timeout: 1500 };
  while (Date.now() < end && steps.length < opts.maxActions && problems.length < 5) {
    let here; try { here = new URL(page.url()).origin; } catch { here = ''; }
    if (here !== origin) { await page.goBack({ timeout: 5000 }).catch(() => {}); steps.push({ back: true }); if (++stuck > 3) break; continue; }
    let list = await page.evaluate(candidates).catch(() => []); if (!opts.danger) list = list.filter((c) => !DANGER.test(c.text || ''));
    if (!list.length) { if (++stuck > 3) break; await page.goBack({ timeout: 5000 }).catch(() => {}); steps.push({ back: true }); continue; }
    const r = rnd(); let step;
    if (r < 0.05) step = { press: rnd() < 0.5 ? 'Tab' : 'Escape' };
    else if (r < 0.09 && steps.length > 3) step = { back: true };
    else { const c = list[Math.floor(rnd() * list.length)];
      if (c.kind === 'click') step = { click: c.target }; else if (c.kind === 'check') step = { check: c.target };
      else if (c.kind === 'select') { if (!c.options.length) continue; step = { select: c.target, value: c.options[Math.floor(rnd() * c.options.length)] }; }
      else step = { fill: c.target, value: c.type === 'email' ? 'monkey@example.com' : c.type === 'number' ? String(Math.floor(rnd() * 2000) - 500) : ODD[Math.floor(rnd() * ODD.length)] }; }
    const before = { pe: collected.pageErrors.length, bad: collected.badResponses.filter((b) => b.status >= 500).length };
    try { await doStep(page, step, state); } catch { skipped++; continue; }
    stuck = 0; steps.push(step); await page.waitForTimeout(120).catch(() => {});
    const note = (type, detail) => { const key = type + detail; if (seen.has(key)) return; seen.add(key); problems.push({ type, detail, afterStep: steps.length, url: page.url().replace(origin, ''), step }); if (firstProblemAt === null) firstProblemAt = steps.length; };
    for (const e of collected.pageErrors.slice(before.pe)) note('Uncaught error', e.message);
    for (const b of collected.badResponses.filter((x) => x.status >= 500).slice(before.bad)) note('Server error', `${b.status} ${b.url}`);
  }
  const repro = firstProblemAt === null ? null : { name: 'monkey-repro', baseUrl: origin, note: `seed ${opts.seed}: these steps led to "${problems[0].type}: ${problems[0].detail}"`, steps: [{ goto: start }, ...steps.slice(0, firstProblemAt)] };
  return { steps, problems, skipped, repro, start };
}
