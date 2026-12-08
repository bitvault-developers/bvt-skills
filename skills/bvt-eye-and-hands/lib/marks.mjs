// Numbered marks: EYE draws a number on every control it can see; each number maps to a STABLE target
// (role + name, label, placeholder, test id). Claude looks at the picture, HANDS acts by number,
// and what gets recorded is the stable target, so the result is a normal flow file.
import fs from 'node:fs';
import { loc } from './flow.mjs';
import { targetFor } from './heal.mjs';

function collect(full) {
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const roleOf = (el) => {
    const r = el.getAttribute('role'); if (r) return r.split(' ')[0]; const t = el.tagName.toLowerCase(); const ty = (el.getAttribute('type') || '').toLowerCase();
    if (t === 'button' || (t === 'input' && ['submit', 'button', 'reset', 'image'].includes(ty)) || t === 'summary') return 'button';
    if (t === 'a') return 'link'; if (t === 'select') return el.multiple ? 'listbox' : 'combobox'; if (t === 'textarea' || el.isContentEditable) return 'textbox';
    if (t === 'input') return ({ checkbox: 'checkbox', radio: 'radio', search: 'searchbox', number: 'spinbutton', range: 'slider', file: 'file' }[ty] ?? 'textbox');
    return null;
  };
  const sel = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[contenteditable=true],[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[role=radio],[role=option],[role=combobox],[role=slider]';
  document.querySelectorAll('[data-bvt-mark]').forEach((e) => e.removeAttribute('data-bvt-mark'));
  const out = []; let n = 0;
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); if (r.width < 3 || r.height < 3 || cs.visibility === 'hidden' || cs.display === 'none' || el.disabled) continue;
    if (!full && (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth)) continue;
    if (el.parentElement && el.parentElement.closest(sel) && el.parentElement.closest(sel) !== el) continue; // the outer control is enough
    const role = roleOf(el); const label = clean(el.labels && el.labels[0] ? el.labels[0].textContent : ''); const aria = clean(el.getAttribute('aria-label')); const ph = clean(el.getAttribute('placeholder'));
    const name = ['textbox', 'searchbox', 'combobox', 'spinbutton'].includes(role) ? aria || label || clean(el.getAttribute('title')) || ph : aria || clean(el.textContent) || clean(el.value) || clean(el.getAttribute('title')) || clean(el.querySelector('img[alt]')?.alt);
    n++; el.setAttribute('data-bvt-mark', String(n));
    out.push({ n, role, tag: el.tagName.toLowerCase(), type: el.type || '', name, label, placeholder: ph, testId: el.dataset.testid || '', text: '', id: el.id || '', value: ['checkbox', 'radio'].includes(el.type) ? el.checked : undefined,
      box: { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) } });
  }
  return out;
}

function draw(marks) {
  document.getElementById('__bvt_marks')?.remove();
  const layer = document.createElement('div'); layer.id = '__bvt_marks'; layer.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none';
  for (const m of marks) {
    const b = document.createElement('div'); b.style.cssText = `position:absolute;left:${m.box.x}px;top:${m.box.y}px;width:${m.box.w}px;height:${m.box.h}px;outline:2px solid #F5C15C;outline-offset:1px;border-radius:3px`;
    const t = document.createElement('div'); t.textContent = m.n; t.style.cssText = `position:absolute;left:${Math.max(0, m.box.x - 4)}px;top:${Math.max(0, m.box.y - 14)}px;background:#F5C15C;color:#111;font:bold 12px/16px system-ui,sans-serif;padding:0 5px;border-radius:8px;box-shadow:0 0 0 1px #111`;
    layer.append(b, t);
  }
  document.body.appendChild(layer);
}

// returns { marks: [{ n, role, name, target, fragile }], skipped }
export async function takeMarks(page, { full = false, shot = null } = {}) {
  const raw = await page.evaluate(collect, full);
  for (const m of raw) {
    const cand = [...targetFor(m, null), ...(m.testId ? [] : [])]; m.target = null;
    for (const t of cand) {
      try { const l = loc(page, t); if ((await l.count()) === 1 && (await l.getAttribute('data-bvt-mark', { timeout: 1000 })) === String(m.n)) { m.target = t; break; } } catch { /* next */ }
    }
    if (!m.target && m.role && m.name) { // same name used several times: fall back to its position (fragile)
      try { const l = loc(page, { role: m.role, name: m.name, exact: true }); const k = await l.count(); for (let i = 0; i < k; i++) if ((await l.nth(i).getAttribute('data-bvt-mark', { timeout: 1000 })) === String(m.n)) { m.target = { role: m.role, name: m.name, exact: true, nth: i }; m.fragile = true; break; } } catch { /* none */ }
    }
  }
  if (shot) { await page.evaluate(draw, raw); await page.screenshot({ path: shot, fullPage: full, animations: 'disabled', caret: 'hide' }); await page.evaluate(() => document.getElementById('__bvt_marks')?.remove()); }
  await page.evaluate(() => document.querySelectorAll('[data-bvt-mark]').forEach((e) => e.removeAttribute('data-bvt-mark'))).catch(() => {});
  return raw.map(({ n, role, tag, type, name, target, fragile, value }) => ({ n, role: role || tag, type: type || undefined, name, target, ...(fragile ? { fragile } : {}), ...(value !== undefined ? { checked: value } : {}) }));
}

export function marksTable(marks) {
  return ['| # | Kind | Name | Stable target |', '|---|---|---|---|', ...marks.map((m) => `| ${m.n} | ${m.role}${m.type && !['submit', 'button'].includes(m.type) && m.role === 'textbox' ? ' ' + m.type : ''} | ${m.name || '(no name)'} | ${m.target ? '`' + JSON.stringify(m.target) + '`' + (m.fragile ? ' (by position: fragile)' : '') : 'none found'} |`)];
}

// replace { mark: 7 } targets in a flow with the stored stable target
export function resolveMarks(flow, marksFile) {
  const data = JSON.parse(fs.readFileSync(marksFile, 'utf8')); const byN = Object.fromEntries((data.marks || []).map((m) => [m.n, m]));
  const fix = (step) => { for (const [k, v] of Object.entries(step)) if (v && typeof v === 'object' && !Array.isArray(v) && 'mark' in v) { const m = byN[v.mark]; if (!m || !m.target) throw new Error(`Mark ${v.mark} has no stable target in ${marksFile}.`); step[k] = m.target; step.note ||= `mark ${v.mark}: ${m.name || m.role}`; } if (step.together) step.together.forEach(fix); };
  flow.steps.forEach(fix); return flow;
}
