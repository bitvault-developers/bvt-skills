// Auto-heal for flows: when a step cannot find its element, look at what IS on the page and pick the closest
// match by role and name. Rules: only the target of the failing step may change. Values, expected texts, URLs,
// counts and the list of steps never change. A check that finds its element but sees the wrong content is a
// possible real bug and is never "healed".
import { loc } from './flow.mjs';

const ACTION_ROLES = { click: ['button', 'link', 'tab', 'menuitem', 'checkbox', 'radio', 'switch', 'option'], dblclick: ['button', 'link', 'tab', 'menuitem'], hover: null,
  fill: ['textbox', 'searchbox', 'combobox', 'spinbutton'], type: ['textbox', 'searchbox', 'combobox', 'spinbutton'], select: ['combobox', 'listbox'], check: ['checkbox', 'radio', 'switch'], uncheck: ['checkbox', 'switch'],
  upload: ['file'], expectVisible: null, expectHidden: null, expectText: null, expectValue: ['textbox', 'searchbox', 'combobox', 'spinbutton'], waitFor: null };
export const TARGET_KEYS = Object.keys(ACTION_ROLES);

export function stepTarget(step) { for (const k of TARGET_KEYS) if (step[k] !== undefined && (typeof step[k] === 'object' || typeof step[k] === 'string')) return { key: k, target: step[k] }; return null; }

// What kind of failure is it?  'locator' (element not found / too many) | 'assertion' (found, content wrong) | 'other'
export function classify(step, message) {
  const m = String(message || '');
  if (/strict mode violation/i.test(m)) return 'locator-wide';
  if (step.expectUrl || step.expectTitle || step.expectCount || step.goto !== undefined) return 'other';
  if (step.expectText || step.expectValue) return /last seen: (locator\.|.*Timeout \d+ms exceeded)/i.test(m) ? 'locator' : 'assertion';
  if (step.expectHidden) return 'assertion';
  if (/Timeout \d+ms exceeded|waiting for (locator|getBy)|element is not (visible|attached)|not found/i.test(m)) return 'locator';
  return 'other';
}

// Runs inside the page: every visible control or text block with the ways Playwright could find it.
export function collectCandidates() {
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const roleOf = (el) => {
    const r = el.getAttribute('role'); if (r) return r.split(' ')[0]; const t = el.tagName.toLowerCase(); const ty = (el.getAttribute('type') || '').toLowerCase();
    if (t === 'button' || (t === 'input' && ['submit', 'button', 'reset', 'image'].includes(ty))) return 'button';
    if (t === 'a' && el.hasAttribute('href')) return 'link'; if (t === 'select') return el.multiple ? 'listbox' : 'combobox'; if (t === 'textarea') return 'textbox';
    if (t === 'input') return ({ checkbox: 'checkbox', radio: 'radio', search: 'searchbox', number: 'spinbutton', range: 'slider', file: 'file', hidden: null }[ty] ?? 'textbox');
    if (/^h[1-6]$/.test(t)) return 'heading'; if (t === 'img') return 'img'; return null;
  };
  const labelOf = (el) => clean((el.labels && el.labels[0] ? el.labels[0].textContent : '') || (el.getAttribute('aria-labelledby') ? document.getElementById(el.getAttribute('aria-labelledby').split(' ')[0])?.textContent : ''));
  const out = []; const seen = new Set();
  for (const el of document.querySelectorAll('a[href],button,input,select,textarea,[role],h1,h2,h3,h4,h5,h6,img[alt],[data-testid],label,p,span,li,td,th,div')) {
    if (out.length > 400 || !vis(el)) continue; const role = roleOf(el); const tag = el.tagName.toLowerCase(); const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!role && !el.dataset.testid && !(ownText && ['label', 'p', 'span', 'li', 'td', 'th', 'div'].includes(tag))) continue;
    const label = labelOf(el); const aria = clean(el.getAttribute('aria-label')); const text = clean(el.textContent); const ph = clean(el.getAttribute('placeholder'));
    const name = role === 'textbox' || role === 'searchbox' || role === 'combobox' || role === 'spinbutton' ? aria || label || clean(el.getAttribute('title')) || ph : role === 'img' ? clean(el.getAttribute('alt')) : aria || text || clean(el.value) || clean(el.getAttribute('title'));
    const c = { role, tag, name, label, placeholder: ph, testId: el.dataset.testid || '', text: ownText ? text : '', id: el.id || '' };
    const key = JSON.stringify(c); if (seen.has(key)) continue; seen.add(key); out.push(c);
  }
  return out;
}

const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function lev(a, b) { if (a === b) return 0; const m = a.length; const n = b.length; if (!m || !n) return m || n; let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; }
export function similarity(a, b) {
  const x = norm(a); const y = norm(b); if (!x || !y) return 0; if (x === y) return 1;
  const ratio = 1 - lev(x, y) / Math.max(x.length, y.length); const tx = new Set(x.split(' ')); const ty = new Set(y.split(' '));
  const jac = [...tx].filter((t) => ty.has(t)).length / new Set([...tx, ...ty]).size; const contains = x.includes(y) || y.includes(x) ? 0.85 : 0;
  return Math.max(ratio, jac, contains * Math.min(x.length, y.length) / Math.max(x.length, y.length) + (contains ? 0.25 : 0));
}

const wantedName = (t) => (typeof t === 'string' ? t : t.name ?? t.label ?? t.placeholder ?? t.text ?? t.testId ?? t.title ?? t.alt ?? (t.css ? t.css.replace(/^[#.]/, '').replace(/[-_]/g, ' ') : ''));

export function rank(step, key, target, candidates) {
  const roles = ACTION_ROLES[key]; const want = wantedName(target); const wantRole = typeof target === 'object' ? target.role : null; const out = [];
  for (const c of candidates) {
    if (roles && !roles.includes(c.role)) continue;
    if ((key === 'expectVisible' || key === 'waitFor' || key === 'expectText') && !c.role && !c.text && !c.testId) continue;
    const names = [[c.name, 'name'], [c.label, 'label'], [c.placeholder, 'placeholder'], [c.testId, 'testId'], [c.text, 'text']].filter(([v]) => v);
    let best = 0; let via = null; for (const [v, k] of names) { const s = similarity(want, v); if (s > best) { best = s; via = k; } }
    if (!best) continue; if (wantRole && c.role === wantRole) best += 0.12; else if (wantRole && c.role && c.role !== wantRole) best -= 0.08;
    out.push({ c, score: Math.min(1.2, best), via });
  }
  return out.sort((a, b) => b.score - a.score);
}

// Proposed target for a candidate, in the same order of preference people use: role+name, label, placeholder, testId, text.
export function targetFor(c, original) {
  const keep = {}; if (original && typeof original === 'object') for (const k of ['frame', 'within']) if (original[k]) keep[k] = original[k];
  const opts = [];
  if (c.role && c.name && !['textbox', 'searchbox', 'combobox', 'spinbutton', 'file'].includes(c.role)) opts.push({ role: c.role, name: c.name });
  if (c.label) opts.push({ label: c.label }); if (c.placeholder) opts.push({ placeholder: c.placeholder }); if (c.testId) opts.push({ testId: c.testId });
  if (c.role && c.name) opts.push({ role: c.role, name: c.name, exact: true }); if (c.text) opts.push({ text: c.text, exact: true }); if (c.id) opts.push({ css: `#${c.id}` });
  return opts.map((o) => ({ ...keep, ...o }));
}

// Find one fix for the failing step on the live page. Returns { target, score, from, reason } or { none: reason }.
export async function proposeFix(page, step, message) {
  const st = stepTarget(step); if (!st) return { none: 'this step has no element to repair' };
  const kind = classify(step, message);
  if (kind === 'assertion') return { none: 'the element was found but its content is not what the flow expects: possible REAL BUG, not healed', bug: true };
  if (kind === 'other') return { none: 'this kind of step is never healed (URL, title, count or navigation)' };
  const tryTargets = async (list) => { for (const t of list) { try { if ((await loc(page, t).count()) === 1) return t; } catch { /* bad target */ } } return null; };
  if (kind === 'locator-wide' && typeof st.target === 'object' && !st.target.exact) { const t = await tryTargets([{ ...st.target, exact: true }]); if (t) return { target: t, score: 1, from: st.target, key: st.key, reason: 'the locator matched several elements; exact name match picks one' }; }
  const cands = await page.evaluate(collectCandidates).catch(() => []); const ranked = rank(step, st.key, st.target, cands);
  if (!ranked.length || ranked[0].score < 0.55) return { none: `no element on the page is close enough to ${JSON.stringify(st.target)}${ranked[0] ? ` (best: "${ranked[0].c.name || ranked[0].c.text}", ${ranked[0].score.toFixed(2)})` : ''}`, candidates: ranked.slice(0, 5) };
  if (ranked[1] && ranked[0].score - ranked[1].score < 0.08 && norm(ranked[1].c.name) !== norm(ranked[0].c.name)) return { none: `two elements are equally close ("${ranked[0].c.name}" and "${ranked[1].c.name}"); a person must choose`, candidates: ranked.slice(0, 5) };
  const t = await tryTargets(targetFor(ranked[0].c, st.target)); if (!t) return { none: `the closest element ("${ranked[0].c.name}") cannot be pointed at uniquely`, candidates: ranked.slice(0, 5) };
  return { target: t, score: Number(ranked[0].score.toFixed(2)), from: st.target, key: st.key, reason: `closest ${ranked[0].c.role || 'element'} by ${ranked[0].via}` };
}
