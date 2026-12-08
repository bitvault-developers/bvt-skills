// BVT EYE & HANDS - the three "it is working" signs and one Stop for everything.
//  (a) the orange badge in every page it drives (assets/badge.js)
//  (b) Chrome's own "'BVT EYE & HANDS' started debugging this browser" bar (companion extension, --real-chrome)
//  (c) one stop controller: badge Stop, bar Cancel, Ctrl+C, the STOP file, holding Esc, tab or browser closed, idle timer.
// Every Playwright action passes a gate: it waits while the user has taken over, and fails at once after a stop.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';
import { fileURLToPath } from 'node:url';

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BADGE_FILE = path.join(SKILL_DIR, 'assets', 'badge.js');
export const BADGE_SOURCE = fs.readFileSync(BADGE_FILE, 'utf8');
export const HIDE_STYLE = 'bvt-eye-hands{display:none!important}';
export const DEFAULT_STOP_FILE = path.join(os.homedir(), '.bvt-eye-and-hands', 'STOP');

const REASONS = {
  badge_stop: 'you clicked Stop on the orange badge',
  esc_hold: 'you held Esc',
  infobar_cancel: "you clicked Cancel on Chrome's debugging bar",
  ctrl_c: 'you pressed Ctrl+C',
  stop_file: 'a stop request came in (real-chrome.mjs stop, the STOP file)',
  idle_timeout: 'nothing happened for a while, so it stopped by itself',
  tab_closed: 'the tab it was using was closed',
  browser_closed: 'the browser closed or the connection to it dropped',
  extension_gone: 'the BVT EYE & HANDS extension disconnected (Chrome closed, or the extension was turned off or reloaded)',
};
const BY_USER = new Set(['badge_stop', 'esc_hold', 'infobar_cancel', 'ctrl_c', 'stop_file']);

const S = { on: false, badge: false, stopped: null, step: 0, paused: false, last: Date.now(), idleMs: 0, stopFile: DEFAULT_STOP_FILE, pages: new Set(), onStop: [], timer: null };
let abortReject; const aborted = new Promise((_, rej) => { abortReject = rej; }); aborted.catch(() => {});
const inside = new AsyncLocalStorage(); const OWNER = new WeakMap(); const GHOST = new WeakMap(); const WRAPPED = new WeakSet();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class StoppedError extends Error { constructor(msg, by) { super(msg); this.name = 'StoppedError'; this.code = 'BVT_STOPPED'; this.by = by; } }
export const signs = S;
export const isStopped = () => Boolean(S.stopped);
export function stopLine() {
  if (!S.stopped) return '';
  const r = REASONS[S.stopped] || S.stopped;
  return `${BY_USER.has(S.stopped) ? 'Stopped by you' : 'Stopped'} at step ${S.step}: ${r}. Nothing more was done.`;
}

// Called once per run by core.launch().
export function setupStop(flags = {}, { badge = false, idleMinutes = 0 } = {}) {
  S.badge = S.badge || Boolean(badge);
  const idle = flags['idle-stop'] !== undefined ? Number(flags['idle-stop']) : idleMinutes;
  S.idleMs = Number.isFinite(idle) && idle > 0 ? idle * 60000 : 0;
  if (S.on) return S; S.on = true;
  S.stopFile = flags['stop-file'] ? path.resolve(String(flags['stop-file'])) : (process.env.BVT_STOP_FILE || DEFAULT_STOP_FILE);
  try { fs.rmSync(S.stopFile, { force: true }); } catch { /* not there */ } // an old stop request must not stop this new run
  let sigints = 0;
  process.on('SIGINT', () => { if (++sigints > 1) { console.error('\n[eye&hands] Second Ctrl+C: quitting now.'); process.exit(130); } console.error('\n[eye&hands] Stopping (Ctrl+C again quits at once)...'); requestStop('ctrl_c'); });
  S.timer = setInterval(() => {
    if (fs.existsSync(S.stopFile)) { try { fs.rmSync(S.stopFile, { force: true }); } catch { /* gone */ } requestStop('stop_file'); }
    if (S.idleMs && !S.stopped && Date.now() - S.last > S.idleMs) requestStop('idle_timeout');
  }, 400); S.timer.unref();
  return S;
}

export function onStop(fn) { S.onStop.push(fn); }
export function requestStop(by = 'badge_stop') {
  if (S.stopped) return; S.stopped = by; S.paused = false;
  const line = stopLine(); abortReject(new StoppedError(line, by));
  console.error(`[eye&hands] ${line}`);
  setState('stopped').catch(() => {});
  for (const fn of S.onStop) { try { fn(by); } catch { /* best effort */ } }
  // The script normally ends itself in a moment. If something hangs, end the run anyway.
  setTimeout(() => { console.error(`[eye&hands] ${line} (forced exit)`); process.exit(3); }, 12000).unref();
}

// ---------- the gate every action passes ----------
export async function gate() {
  while (S.paused && !S.stopped) await sleep(200);
  if (S.stopped) throw new StoppedError(stopLine(), S.stopped);
  S.step++; S.last = Date.now();
}
export function race(p) { return S.on ? Promise.race([p, aborted]) : p; }

async function ghost(page) { // fade the badge and let clicks pass for ~1.2 s, so it never covers what the automation clicks
  if (!S.badge || !page || page.isClosed()) return;
  const t = Date.now(); if (t - (GHOST.get(page) || 0) < 400) return; GHOST.set(page, t);
  await Promise.race([page.evaluate(() => { for (const h of document.querySelectorAll('bvt-eye-hands')) h.setAttribute('data-ghost', String(Date.now())); }).catch(() => {}), sleep(800)]);
}

async function showBadge(page, on) {
  if (!page || page.isClosed()) return;
  await Promise.race([page.evaluate((v) => { for (const h of document.querySelectorAll('bvt-eye-hands')) h.style.display = v ? 'block' : 'none'; }, on).catch(() => {}), sleep(800)]);
}

const POINTER = new Set(['click', 'dblclick', 'tap', 'hover', 'check', 'uncheck', 'setChecked', 'dragTo', 'dragAndDrop', 'down', 'up', 'move', 'wheel']);
const LIST = {
  Page: ['goto', 'reload', 'goBack', 'goForward', 'click', 'dblclick', 'tap', 'fill', 'type', 'press', 'check', 'uncheck', 'hover', 'selectOption', 'setInputFiles', 'dragAndDrop', 'focus', 'waitForTimeout', 'waitForSelector', 'waitForLoadState', 'waitForURL', 'waitForFunction', 'screenshot'],
  Frame: ['goto', 'click', 'dblclick', 'tap', 'fill', 'type', 'press', 'check', 'uncheck', 'hover', 'selectOption', 'setInputFiles', 'dragAndDrop', 'focus', 'waitForTimeout', 'waitForSelector', 'waitForLoadState', 'waitForURL', 'waitForFunction'],
  Locator: ['click', 'dblclick', 'tap', 'fill', 'type', 'pressSequentially', 'press', 'check', 'uncheck', 'setChecked', 'hover', 'selectOption', 'setInputFiles', 'dragTo', 'clear', 'focus', 'waitFor', 'screenshot'],
  ElementHandle: ['click', 'dblclick', 'tap', 'fill', 'type', 'press', 'check', 'uncheck', 'hover', 'selectOption', 'setInputFiles', 'screenshot'],
  Mouse: ['click', 'dblclick', 'down', 'up', 'move', 'wheel'],
  Keyboard: ['press', 'type', 'down', 'up', 'insertText'],
};
function pageOf(self, kind) {
  try {
    if (kind === 'Page') return self; if (kind === 'Frame') return self.page(); if (kind === 'Locator') return self.page();
    if (kind === 'Mouse' || kind === 'Keyboard') return OWNER.get(self) || null;
  } catch { /* detached */ }
  return null;
}
function wrapProto(proto, kind) {
  if (!proto || WRAPPED.has(proto)) return; WRAPPED.add(proto);
  for (const name of LIST[kind]) {
    const orig = proto[name]; if (typeof orig !== 'function') continue;
    proto[name] = function bvtGated(...args) {
      if (inside.getStore()) return orig.apply(this, args); // a wrapped call inside a wrapped call: gate once
      return inside.run(true, async () => {
        await gate();
        if (POINTER.has(name)) await ghost(pageOf(this, kind));
        if (name === 'screenshot' && S.badge) { // keep the badge out of every screenshot, also on pages whose CSP blocks the style option
          const o = { ...(args[0] || {}) }; o.style = o.style ? `${o.style}\n${HIDE_STYLE}` : HIDE_STYLE; args[0] = o;
          const pg = kind === 'ElementHandle' ? null : pageOf(this, kind); await showBadge(pg, false);
          try { return await race(orig.apply(this, args)); } finally { await showBadge(pg, true); }
        }
        return race(orig.apply(this, args));
      });
    };
  }
}
export function wrapPage(page) {
  try {
    OWNER.set(page.mouse, page); OWNER.set(page.keyboard, page);
    wrapProto(Object.getPrototypeOf(page), 'Page'); wrapProto(Object.getPrototypeOf(page.mainFrame()), 'Frame');
    wrapProto(Object.getPrototypeOf(page.locator('html')), 'Locator'); wrapProto(Object.getPrototypeOf(page.mouse), 'Mouse'); wrapProto(Object.getPrototypeOf(page.keyboard), 'Keyboard');
  } catch { /* an unusual page object (Electron proxy): the stop controller still works through race() */ }
}
export function wrapHandleProto(handle) { try { wrapProto(Object.getPrototypeOf(handle), 'ElementHandle'); } catch { /* fine */ } }

// ---------- badge on every page of a context ----------
function onSignal(by) {
  if (by === 'takeover') { if (S.stopped || S.paused) return; S.paused = true; setState('paused').catch(() => {}); console.error('[eye&hands] Paused: you have control of the tab. Click "Give back" on the orange badge to continue, or Stop.'); return; }
  if (by === 'giveback') { if (!S.paused) return; S.paused = false; S.last = Date.now(); setState('working').catch(() => {}); console.error('[eye&hands] Continuing.'); return; }
  requestStop(by);
}
export const signal = onSignal;

async function registerPage(page, badge) {
  if (S.pages.has(page)) return; S.pages.add(page); wrapPage(page);
  page.on('close', () => S.pages.delete(page));
  if (badge) { // the init script covers new documents; this covers a page that is already open
    try { if (page.url() && page.url() !== 'about:blank') await page.evaluate(BADGE_SOURCE); } catch { /* navigating: the init script will add it */ }
  }
}
export async function installContext(context, { badge = S.badge } = {}) {
  if (!context || context.__bvtSigns) return context; context.__bvtSigns = true;
  if (badge) {
    try { await context.exposeBinding('__bvtStop', (_src, by) => onSignal(String(by || 'badge_stop'))); } catch { /* exposed already */ }
    try { await context.addInitScript({ content: BADGE_SOURCE }); } catch (e) { console.error(`[eye&hands] Could not add the orange badge: ${String(e.message).split('\n')[0]}`); }
  }
  for (const p of context.pages()) await registerPage(p, badge);
  context.on('page', (p) => { registerPage(p, badge).catch(() => {}); });
  return context;
}

export async function setState(state) {
  await Promise.all([...S.pages].map((p) => Promise.race([p.evaluate((s) => { for (const h of document.querySelectorAll('bvt-eye-hands')) h.setAttribute('data-state', s); }, state).catch(() => {}), sleep(1000)])));
}
export async function removeBadges(pages = [...S.pages]) {
  await Promise.all(pages.map((p) => Promise.race([p.evaluate(() => { document.documentElement && document.documentElement.setAttribute('data-bvt-off', ''); for (const h of document.querySelectorAll('bvt-eye-hands')) h.remove(); }).catch(() => {}), sleep(1000)])));
}

// Plain words for users (real-chrome.mjs explain, SKILL.md, the first real-Chrome run).
export const EXPLAIN = [
  'What you see while BVT EYE & HANDS drives your Chrome:',
  '',
  '1. Orange "BVT EYE & HANDS is working here" badge (top right of the page, with an orange glow round the edge):',
  '   BVT is clicking and typing in this tab for you. Stop ends it now. Take over pauses it so you can do a step yourself; Give back lets it continue.',
  '   Holding Esc for 1.5 seconds also stops it.',
  '2. Bar under the address bar: "BVT EYE & HANDS" started debugging this browser:',
  '   Chrome itself shows this bar whenever an extension controls a tab. It means BVT is driving your Chrome right now.',
  '   The same bar with "Claude" in it means Claude in Chrome is driving it; BVT will not touch a tab Claude is using.',
  '3. Cancel on that bar: stops BVT controlling the browser at once. BVT does not reconnect until you start a new run.',
  '',
  'Its tabs sit in an orange tab group called "BVT EYE & HANDS". Tabs it opened close when a run finishes normally.',
  'After Stop or Cancel they stay open (the group turns grey: "stopped") so you can see where it stopped. Your own tabs are never closed.',
  'Other ways to stop: Ctrl+C in the terminal, or from any terminal: node real-chrome.mjs stop',
];
