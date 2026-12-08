// BVT EYE & HANDS real-Chrome relay. Runs on 127.0.0.1 only.
//   /ext      the companion extension connects here (only its fixed extension ID is accepted)
//   /cdp      Playwright connects here (connectOverCDP) with the token: it looks like a Chrome with only BVT's tabs in it
//   /control  the run listens here for Stop / Take over / Cancel and tells the relay when it is stopping
// Each CDP command for a tab goes to the extension, which sends it with chrome.debugger. "Close the browser" is swallowed.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { acceptUpgrade, rejectUpgrade } from './wsserver.mjs';

export const RELAY_DIR = process.env.BVT_RELAY_DIR ? path.resolve(process.env.BVT_RELAY_DIR) : path.join(os.homedir(), '.bvt-eye-and-hands'); // BVT_RELAY_DIR: tests keep their relay apart
export const RELAY_FILE = path.join(RELAY_DIR, 'relay.json');
export const DEFAULT_PORT = 47321;
export const EXTENSION_ID = 'jjcmopaekioajolbekbnfomfmgommmdl'; // fixed by the "key" in extension/manifest.json
const VERSION = '1.9.0';

export function readRelayFile() { try { return JSON.parse(fs.readFileSync(RELAY_FILE, 'utf8')); } catch { return null; } }
export async function health(port) {
  try { const r = await fetch(`http://127.0.0.1:${port}/health`, { signal: AbortSignal.timeout(1500) }); const j = await r.json(); return j && j.app === 'bvt-eye-hands-relay' ? j : null; } catch { return null; }
}
export async function relayStatus(port, token) {
  try { const r = await fetch(`http://127.0.0.1:${port}/status?token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(2000) }); return r.ok ? await r.json() : null; } catch { return null; }
}

export function startRelay({ port = DEFAULT_PORT, extIds = [], quiet = false } = {}) {
  const allowedExt = new Set([EXTENSION_ID, ...extIds]);
  const old = readRelayFile();
  const token = old && old.token && old.port === port ? old.token : crypto.randomBytes(24).toString('hex');
  const say = (...a) => { if (!quiet) console.log(new Date().toISOString().slice(11, 19), ...a); };
  const traceFile = process.env.BVT_RELAY_TRACE; // debugging: one line per message, methods and ids only (no page content)
  const trace = (dir, m) => { if (!traceFile) return; try { fs.appendFileSync(traceFile, `${Date.now()} ${dir} ${JSON.stringify({ id: m.id, cmd: m.cmd, method: m.method, type: m.type, sessionId: m.sessionId, tabId: m.tabId, error: m.error ? String(m.error.message || m.error).slice(0, 120) : undefined })}\n`); } catch { /* no trace */ } };

  let ext = null; let extInfo = null; let extSeq = 1; const pending = new Map();
  let pw = null; let sess = null; const controls = new Set();

  const toControls = (m) => { for (const c of controls) c.json(m); };
  // Replies must reach Playwright in the same order as the events around them (DevTools protocol rule), so the
  // plain command path uses a callback that runs at once, not a promise that resolves a moment later.
  const sendExtCb = (cmd, args, cb, timeout = 30000) => {
    if (!ext) return cb(new Error('The BVT EYE & HANDS extension is not connected.'));
    const id = extSeq++; const t = setTimeout(() => { pending.delete(id); cb(new Error(`The extension did not answer "${cmd}" in ${timeout / 1000} s.`)); }, timeout);
    pending.set(id, { cb, t }); trace('>ext', { id, cmd, method: args.method, tabId: args.tabId }); ext.json({ id, cmd, ...args });
  };
  const sendExt = (cmd, args = {}, timeout = 30000) => new Promise((resolve, reject) => {
    if (!ext) return reject(new Error('The BVT EYE & HANDS extension is not connected.'));
    const id = extSeq++; const t = setTimeout(() => { pending.delete(id); reject(new Error(`The extension did not answer "${cmd}" in ${timeout / 1000} s.`)); }, timeout);
    pending.set(id, { resolve, reject, t }); trace('>ext', { id, cmd, method: args.method, tabId: args.tabId }); ext.json({ id, cmd, ...args });
  });
  const toPw = (m) => { trace('>pw', m); if (pw) pw.json(m); };

  function newSession(mode, keep) { return { mode, keep, stopped: false, tabs: new Map(), bySid: new Map(), byTarget: new Map(), child: new Map(), seq: 1, announced: false }; }
  function addTab({ tabId, targetInfo }, owned) {
    const sid = `bvt-tab-${sess.seq++}`; const t = { tabId, sid, targetInfo: { ...targetInfo, attached: true }, owned };
    sess.tabs.set(tabId, t); sess.bySid.set(sid, tabId); sess.byTarget.set(targetInfo.targetId, tabId);
    toPw({ method: 'Target.attachedToTarget', params: { sessionId: sid, targetInfo: t.targetInfo, waitingForDebugger: false } });
    return t;
  }
  function dropTab(tabId) {
    const t = sess && sess.tabs.get(tabId); if (!t) return;
    sess.tabs.delete(tabId); sess.bySid.delete(t.sid); sess.byTarget.delete(t.targetInfo.targetId);
    for (const [c, tid] of sess.child) if (tid === tabId) sess.child.delete(c);
    toPw({ method: 'Target.detachedFromTarget', params: { sessionId: t.sid, targetId: t.targetInfo.targetId } });
  }
  const anyTab = () => (sess ? [...sess.tabs.values()][0] : null);
  const err = (message, code = -32000) => ({ code, message });

  async function rootCommand(method, params) {
    switch (method) {
      case 'Browser.getVersion': { const ua = (extInfo && extInfo.ua) || ''; const v = (ua.match(/Chrome\/([\d.]+)/) || [])[1] || '0'; return { protocolVersion: '1.3', product: `Chrome/${v}`, revision: '', userAgent: ua, jsVersion: '' }; }
      case 'Browser.setDownloadBehavior': case 'Browser.grantPermissions': case 'Browser.resetPermissions': case 'Target.setDiscoverTargets': case 'Target.disposeBrowserContext': return {};
      case 'Browser.close': case 'Browser.crash': say('swallowed', method, '(BVT never closes your Chrome)'); return {};
      case 'Target.getBrowserContexts': return { browserContextIds: [] };
      case 'Target.createBrowserContext': throw err('Real Chrome mode uses your own Chrome profile and logins, so private windows (new browser contexts) are not available.');
      case 'Target.attachToBrowserTarget': throw err('Not available in real Chrome mode.');
      case 'Target.getTargets': return { targetInfos: sess ? [...sess.tabs.values()].map((t) => t.targetInfo) : [] };
      case 'Target.getTargetInfo': {
        if (params && params.targetId && sess && sess.byTarget.has(params.targetId)) return { targetInfo: sess.tabs.get(sess.byTarget.get(params.targetId)).targetInfo };
        return { targetInfo: { targetId: 'bvt-browser', type: 'browser', title: 'BVT EYE & HANDS', url: '', attached: true, canAccessOpener: false } };
      }
      case 'Target.setAutoAttach': {
        if (!sess.announced) { sess.announced = true; if (sess.mode === 'active') addTab(await sendExt('attachActive'), false); }
        return {};
      }
      case 'Target.createTarget': { const r = await sendExt('open', { url: params && params.url }); const t = addTab(r, true); return { targetId: t.targetInfo.targetId }; }
      case 'Target.closeTarget': {
        const tabId = sess.byTarget.get(params && params.targetId); if (tabId === undefined) return { success: false };
        const r = await sendExt('close', { tabId }); dropTab(tabId); return { success: true, ...(r.released ? { released: true } : {}) };
      }
      case 'Target.activateTarget': { const tabId = sess.byTarget.get(params && params.targetId); if (tabId !== undefined) await sendExt('activate', { tabId }); return {}; }
      default: { // browser-wide commands (cookies and the like): send them through any tab BVT controls
        const t = anyTab(); if (!t) throw err(`"${method}" needs a tab; BVT controls none yet.`, -32601);
        return sendExt('cdp', { tabId: t.tabId, method, params });
      }
    }
  }

  async function onPwMessage(raw) {
    let m; try { m = JSON.parse(raw); } catch { return; } trace('pw>', m);
    const { id, method, params, sessionId } = m;
    const done = (result) => toPw(sessionId ? { id, sessionId, result } : { id, result });
    const fail = (e) => toPw(sessionId ? { id, sessionId, error: e.code ? e : err(String(e.message || e)) } : { id, error: e.code ? e : err(String(e.message || e)) });
    try {
      if (!sessionId) return done(await rootCommand(method, params || {}));
      if (sess.bySid.has(sessionId)) {
        const tabId = sess.bySid.get(sessionId);
        if (method === 'Page.close') { const r = await sendExt('close', { tabId }); dropTab(tabId); return done(r.closed ? {} : {}); }
        return sendExtCb('cdp', { tabId, method, params }, (e, r) => (e ? fail(e) : done(r)));
      }
      if (sess.child.has(sessionId)) return sendExtCb('cdp', { tabId: sess.child.get(sessionId), sessionId, method, params }, (e, r) => (e ? fail(e) : done(r)));
      throw err(`Session ${sessionId} not found`);
    } catch (e) { fail(e); }
  }

  function onExtMessage(raw) {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.type === 'ping') return ext && ext.json({ type: 'pong' }); trace('ext>', m);
    if (m.type === 'hello') { extInfo = m; say(`extension connected (v${m.version})`); return; }
    if (m.id !== undefined && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); clearTimeout(p.t); if (p.cb) return p.cb(m.error ? new Error(m.error) : null, m.result); return m.error ? p.reject(new Error(m.error)) : p.resolve(m.result); }
    if (!sess) return;
    if (m.type === 'cdp') {
      const t = sess.tabs.get(m.tabId); if (!t) return;
      if (m.method === 'Target.attachedToTarget' && m.params && m.params.sessionId) sess.child.set(m.params.sessionId, m.tabId);
      if (m.method === 'Target.detachedFromTarget' && m.params && m.params.sessionId) sess.child.delete(m.params.sessionId);
      return toPw({ method: m.method, params: m.params, sessionId: m.sessionId || t.sid });
    }
    if (m.type === 'detached') {
      if (m.reason === 'canceled_by_user') { // Chrome detached every BVT tab; the user took the browser back
        sess.stopped = true; for (const tabId of [...sess.tabs.keys()]) dropTab(tabId);
        say('Cancel pressed on Chrome\'s bar: control ended'); toControls({ type: 'stopped', by: 'infobar_cancel' }); return;
      }
      const had = sess.tabs.has(m.tabId); dropTab(m.tabId);
      if (had) toControls({ type: 'tab_closed', tabId: m.tabId });
      return;
    }
    if (m.type === 'signal') { if (m.by === 'badge_stop' || m.by === 'esc_hold') sess.stopped = true; toControls({ type: 'signal', by: m.by }); }
  }

  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1'); const tok = u.searchParams.get('token');
    const json = (code, v) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store', ...(u.pathname === '/health' ? { 'access-control-allow-origin': '*' } : {}) }); res.end(JSON.stringify(v)); };
    if (u.pathname === '/health') return json(200, { ok: true, app: 'bvt-eye-hands-relay', version: VERSION });
    if (tok !== token || req.headers.origin) return json(401, { error: 'token required' });
    if (u.pathname === '/status') return json(200, { extension: Boolean(ext), extensionVersion: extInfo && extInfo.version, chrome: extInfo && ((extInfo.ua || '').match(/Chrome\/([\d.]+)/) || [])[1], busy: Boolean(pw), port, pid: process.pid, extState: ext ? await sendExt('status', {}, 3000).catch(() => null) : null });
    if (u.pathname === '/shutdown' && req.method === 'POST') { json(200, { ok: true }); setTimeout(() => process.exit(0), 100); return; }
    if (u.pathname === '/json/version') return json(200, { Browser: 'BVT EYE & HANDS relay', 'Protocol-Version': '1.3', webSocketDebuggerUrl: `ws://127.0.0.1:${port}/cdp?token=${token}` });
    return json(404, { error: 'not found' });
  });

  server.on('upgrade', async (req, socket, head) => {
    const u = new URL(req.url, 'http://127.0.0.1'); const origin = req.headers.origin;
    if (u.pathname === '/ext') {
      const okOrigin = [...allowedExt].some((id) => origin === `chrome-extension://${id}`);
      if (!okOrigin) { say('refused an /ext connection from', origin || 'no origin'); return rejectUpgrade(socket, 403, 'Only the BVT EYE & HANDS extension may connect here.'); }
      const c = acceptUpgrade(req, socket, head); if (!c) return;
      if (ext) ext.close(1000, 'replaced'); ext = c; extInfo = null;
      c.on('message', onExtMessage);
      c.on('close', () => {
        if (ext !== c) return; ext = null; for (const [, p] of pending) { clearTimeout(p.t); const e = new Error('The extension disconnected.'); if (p.cb) p.cb(e); else p.reject(e); } pending.clear();
        say('extension disconnected'); if (pw) { toControls({ type: 'stopped', by: 'extension_gone' }); pw.close(1011, 'extension disconnected'); }
      });
      return;
    }
    if (u.searchParams.get('token') !== token || origin) return rejectUpgrade(socket, 401, 'Wrong or missing token (it is in ~/.bvt-eye-and-hands/relay.json), or a web page tried to connect.');
    if (u.pathname === '/control') { const c = acceptUpgrade(req, socket, head); if (!c) return; controls.add(c);
      c.on('message', (raw) => { let m; try { m = JSON.parse(raw); } catch { return; } if (m.type === 'stopping' && sess) { sess.stopped = true; sendExt('stopping').catch(() => {}); } });
      c.on('close', () => controls.delete(c)); return; }
    if (u.pathname === '/cdp') {
      if (pw) return rejectUpgrade(socket, 409, 'Another BVT EYE & HANDS run is using your real Chrome right now. Wait for it to finish, or stop it: node real-chrome.mjs stop');
      if (!ext) return rejectUpgrade(socket, 503, 'The BVT EYE & HANDS extension is not connected. Load it in Chrome (node real-chrome.mjs setup) and make sure Chrome is open.');
      const mode = u.searchParams.get('tab') === 'active' ? 'active' : 'new'; const keep = u.searchParams.get('keep') === '1';
      try { await sendExt('begin', { mode, keep }, 5000); } catch (e) { return rejectUpgrade(socket, 503, String(e.message)); }
      const c = acceptUpgrade(req, socket, head); if (!c) return; pw = c; sess = newSession(mode, keep); say(`run connected (tab: ${mode})`);
      c.on('message', (raw) => { onPwMessage(raw); });
      c.on('close', () => {
        if (pw !== c) return; const s = sess; pw = null; sess = null;
        sendExt('end', { keep: s.keep || s.stopped }).catch(() => {}); say(`run ended${s.stopped ? ' (stopped)' : ''}`); toControls({ type: 'session_end' });
      });
      return;
    }
    rejectUpgrade(socket, 404, 'not found');
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      fs.mkdirSync(RELAY_DIR, { recursive: true });
      fs.writeFileSync(RELAY_FILE, JSON.stringify({ port, token, pid: process.pid, started: new Date().toISOString(), version: VERSION }, null, 2), { mode: 0o600 });
      say(`BVT EYE & HANDS relay on 127.0.0.1:${port} (extension ${EXTENSION_ID})`);
      resolve({ server, port, token, close: () => new Promise((r) => server.close(() => r())) });
    });
  });
}
