// Exchange money-maths checks (invariants), with exact decimals (no floating point):
//  - no negative balance; free + locked = total; no more decimals than the asset allows
//  - order book never crossed (best bid < best ask), bids high->low, asks low->high, no zero or negative sizes
//  - between two snapshots: "same" (place + cancel must give everything back) or "delta" (exact change, with a tolerance)
//  - what the page SHOWS matches the API, at the asset's precision
// Flow file:  "exchange": { "api": { "balances": "/api/balances", "book": "/api/orderbook?pair=BTC_USDT" }, "precision": { "BTC": 8, "USDT": 2 } }
// Steps:      { "exchangeSnapshot": "before" }   { "exchangeCheck": { "same": "before" } }   { "exchangeCheck": { "delta": { "from": "before", "expect": { "USDT": "-10.01" } } } }
import { assertAllowed } from './core.mjs';

// ---------- exact decimals ----------
export function dec(v) {
  if (v === null || v === undefined || v === '') return null;
  let s = typeof v === 'number' ? v.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 20 }) : String(v).trim().replace(/[,_\s]/g, '').replace(/^\+/, '');
  if (!/^-?\d*\.?\d+$/.test(s) && !/^-?\d+\.$/.test(s)) return null;
  const neg = s.startsWith('-'); if (neg) s = s.slice(1); const [i, f = ''] = s.split('.');
  return { n: BigInt((neg ? '-' : '') + ((i || '0') + f).replace(/^0+(?=\d)/, '')), s: f.length };
}
const scaleTo = (a, s) => a.n * 10n ** BigInt(s - a.s);
export const add = (a, b) => { const s = Math.max(a.s, b.s); return { n: scaleTo(a, s) + scaleTo(b, s), s }; };
export const sub = (a, b) => { const s = Math.max(a.s, b.s); return { n: scaleTo(a, s) - scaleTo(b, s), s }; };
export const cmp = (a, b) => { const s = Math.max(a.s, b.s); const x = scaleTo(a, s); const y = scaleTo(b, s); return x < y ? -1 : x > y ? 1 : 0; };
export const abs = (a) => ({ n: a.n < 0n ? -a.n : a.n, s: a.s });
export function str(a) { if (!a) return 'null'; const neg = a.n < 0n; let d = (neg ? -a.n : a.n).toString().padStart(a.s + 1, '0'); if (a.s) d = `${d.slice(0, -a.s)}.${d.slice(-a.s)}`.replace(/\.?0+$/, ''); return (neg ? '-' : '') + d; }
const decimalsOf = (v) => { const s = typeof v === 'number' ? v.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 20 }) : String(v).trim(); const f = s.split('.')[1]; return f ? f.replace(/0+$/, '').length : 0; };
const ZERO = { n: 0n, s: 0 };

// ---------- read balances and the order book in the usual shapes ----------
const pick = (o, names) => { for (const k of names) if (o && o[k] !== undefined) return o[k]; return undefined; };
export function normBalances(json, fields = {}) {
  let src = json; for (const k of ['balances', 'data', 'result', 'assets', 'wallets']) if (src && !Array.isArray(src) && typeof src === 'object' && src[k] !== undefined && (Array.isArray(src[k]) || typeof src[k] === 'object')) { src = src[k]; break; }
  const F = { asset: [fields.asset, 'asset', 'currency', 'coin', 'symbol', 'ccy', 'token'].filter(Boolean), free: [fields.free, 'free', 'available', 'avail', 'availableBalance'].filter(Boolean), locked: [fields.locked, 'locked', 'hold', 'frozen', 'inOrder', 'in_order', 'reserved', 'onOrder'].filter(Boolean), total: [fields.total, 'total', 'balance', 'equity', 'amount'].filter(Boolean) };
  const out = {};
  const one = (asset, o) => { if (typeof o !== 'object' || o === null) { out[asset] = { total: o, raw: { total: o } }; return; } const free = pick(o, F.free); const locked = pick(o, F.locked); const total = pick(o, F.total); out[asset] = { free, locked, total, raw: o }; };
  if (Array.isArray(src)) for (const o of src) { const a = pick(o, F.asset); if (a !== undefined) one(String(a).toUpperCase(), o); }
  else if (src && typeof src === 'object') for (const [a, o] of Object.entries(src)) one(a.toUpperCase(), o);
  return out;
}
export function normBook(json) {
  let src = json; for (const k of ['data', 'result', 'book', 'orderbook']) if (src && src[k] && (src[k].bids || src[k].asks)) { src = src[k]; break; }
  const side = (list) => (list || []).map((x) => (Array.isArray(x) ? { price: x[0], qty: x[1] } : { price: pick(x, ['price', 'p', 'rate']), qty: pick(x, ['qty', 'quantity', 'amount', 'size', 'q', 'volume']) }));
  return { bids: side(src && src.bids), asks: side(src && src.asks) };
}

// ---------- the checks ----------
export function checkBalances(b, precision = {}) {
  const issues = []; let checked = 0;
  for (const [asset, v] of Object.entries(b)) {
    for (const k of ['free', 'locked', 'total']) { if (v[k] === undefined) continue; const d = dec(v[k]); if (!d) { issues.push(`${asset} ${k} is not a number: ${JSON.stringify(v[k])}`); continue; } checked++; if (d.n < 0n) issues.push(`${asset} ${k} is negative: ${v[k]}`); if (precision[asset] !== undefined && decimalsOf(v[k]) > Number(precision[asset])) issues.push(`${asset} ${k} has ${decimalsOf(v[k])} decimals, more than the ${precision[asset]} this asset allows: ${v[k]}`); }
    if (v.free !== undefined && v.locked !== undefined && v.total !== undefined) { const f = dec(v.free); const l = dec(v.locked); const t = dec(v.total); if (f && l && t && cmp(add(f, l), t) !== 0) issues.push(`${asset}: free ${v.free} + locked ${v.locked} = ${str(add(f, l))}, but total is ${v.total} (off by ${str(sub(t, add(f, l)))})`); }
  }
  return { issues, checked };
}
export function checkBook(book, { pricePrecision, qtyPrecision } = {}) {
  const issues = []; const P = (s, i, k) => dec(book[s][i][k]);
  for (const s of ['bids', 'asks']) {
    book[s].forEach((r, i) => { const p = dec(r.price); const q = dec(r.qty); if (!p || p.n <= 0n) issues.push(`${s}[${i}] price is not positive: ${r.price}`); if (!q || q.n <= 0n) issues.push(`${s}[${i}] size is not positive: ${r.qty}`);
      if (pricePrecision !== undefined && decimalsOf(r.price) > pricePrecision) issues.push(`${s}[${i}] price ${r.price} has more than ${pricePrecision} decimals`); if (qtyPrecision !== undefined && decimalsOf(r.qty) > qtyPrecision) issues.push(`${s}[${i}] size ${r.qty} has more than ${qtyPrecision} decimals`); });
    for (let i = 1; i < book[s].length; i++) { const a = P(s, i - 1, 'price'); const b = P(s, i, 'price'); if (a && b && (s === 'bids' ? cmp(b, a) > 0 : cmp(b, a) < 0)) issues.push(`${s} are out of order at row ${i}: ${book[s][i - 1].price} then ${book[s][i].price}`); }
  }
  if (book.bids[0] && book.asks[0]) { const bid = dec(book.bids[0].price); const ask = dec(book.asks[0].price); if (bid && ask && cmp(bid, ask) >= 0) issues.push(`the order book is CROSSED: best bid ${book.bids[0].price} >= best ask ${book.asks[0].price}`); }
  return { issues, rows: book.bids.length + book.asks.length };
}
const totalOf = (v) => { if (v.total !== undefined) return dec(v.total); const f = dec(v.free) || ZERO; const l = dec(v.locked) || ZERO; return add(f, l); };
export function compareSnapshots(before, after, { same = false, expect = {}, tolerance = {} } = {}) {
  const issues = []; const assets = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const a of assets) {
    const b = before[a] ? totalOf(before[a]) : ZERO; const n = after[a] ? totalOf(after[a]) : ZERO; const change = sub(n, b);
    const want = same ? ZERO : expect[a] !== undefined ? dec(expect[a]) : ZERO; const tol = dec(tolerance[a] ?? '0') || ZERO;
    if (cmp(abs(sub(change, want)), tol) > 0) issues.push(`${a}: total changed by ${str(change)}${same ? ' but should be back to where it was (place + cancel)' : `, expected ${str(want)}${cmp(tol, ZERO) ? ` +/- ${str(tol)}` : ''}`} (before ${str(b)}, after ${str(n)})`);
  }
  return issues;
}
export function parseShown(text) { const m = String(text).replace(/[ \s]/g, '').match(/-?[\d,]*\.?\d+/); return m ? dec(m[0].replace(/,/g, '')) : null; }

// ---------- flow steps ----------
async function fetchJson(page, s, url) {
  const u = /^https?:\/\//.test(url) ? url : new URL(url, s.base || page.url()).toString(); assertAllowed(u, s.flags);
  const r = await page.request.get(u, { timeout: s.timeout }); if (!r.ok()) throw new Error(`${u} answered HTTP ${r.status()}`); return r.json();
}
async function snapshot(page, s, cfg) {
  const out = {};
  if (cfg.api && cfg.api.balances) out.balances = normBalances(await fetchJson(page, s, cfg.api.balances), cfg.fields || {});
  if (cfg.api && cfg.api.book) out.book = normBook(await fetchJson(page, s, cfg.api.book));
  if (!out.balances && !out.book) throw new Error('Exchange checks need "exchange": { "api": { "balances": "/path", "book": "/path" } } in the flow file (or on the step).');
  return out;
}
export async function exchangeStep(page, step, s) {
  const cfg = { ...(s.exchange || {}), ...(typeof step.exchangeSnapshot === 'object' ? step.exchangeSnapshot : {}), ...(typeof step.exchangeCheck === 'object' ? step.exchangeCheck : {}) };
  s.exSnaps ||= {}; s.checks ||= [];
  if (step.exchangeSnapshot !== undefined) { const name = typeof step.exchangeSnapshot === 'string' ? step.exchangeSnapshot : cfg.name || 'snapshot'; s.exSnaps[name] = await snapshot(page, s, cfg); s.checks.push(`exchange snapshot "${name}" saved (${Object.keys(s.exSnaps[name].balances || {}).length} asset(s))`); return; }
  const now = await snapshot(page, s, cfg); const issues = []; const done = [];
  if (now.balances) { const r = checkBalances(now.balances, cfg.precision || {}); issues.push(...r.issues); done.push(`${r.checked} balance value(s)`); }
  if (now.book) { const r = checkBook(now.book, cfg); issues.push(...r.issues); done.push(`order book (${r.rows} row(s))`); }
  if (cfg.same || cfg.delta) {
    const from = cfg.same || cfg.delta.from; const was = s.exSnaps[from]; if (!was || !was.balances) throw new Error(`No exchange snapshot named "${from}". Add { "exchangeSnapshot": "${from}" } earlier in the flow.`);
    issues.push(...compareSnapshots(was.balances, now.balances || {}, cfg.same ? { same: true, tolerance: cfg.tolerance || {} } : { expect: cfg.delta.expect || {}, tolerance: cfg.delta.tolerance || cfg.tolerance || {} })); done.push(cfg.same ? `nothing lost since "${from}"` : `exact change since "${from}"`);
  }
  if (cfg.ui) for (const [asset, target] of Object.entries(cfg.ui)) {
    const { loc } = await import('./flow.mjs'); const shown = parseShown(await loc(page, target).first().innerText({ timeout: s.timeout })); const v = now.balances && now.balances[asset];
    if (!v) { issues.push(`the API has no balance for ${asset} to compare with the page`); continue; }
    const want = v.free !== undefined && target.field !== 'total' ? dec(v.free) : totalOf(v); const p = cfg.precision && cfg.precision[asset] !== undefined ? Number(cfg.precision[asset]) : (shown ? shown.s : 8);
    const step10 = { n: 1n, s: p }; if (!shown || cmp(abs(sub(shown, want)), step10) >= 0) issues.push(`the page shows ${asset} ${shown ? str(shown) : '(no number)'} but the API says ${str(want)} (more than one ${p}-decimal step apart)`);
    done.push(`page ${asset} matches the API`);
  }
  if (issues.length) throw new Error(`Exchange check failed (${issues.length}): ${issues.slice(0, 12).join(' | ')}`);
  s.checks.push(`exchange check passed: ${done.join(', ')}`);
}
