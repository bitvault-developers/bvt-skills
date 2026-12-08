// BVT EYE & HANDS companion extension (Manifest V3 service worker).
// It connects to the BVT relay on 127.0.0.1 (started by the skill), and for each run:
//  - opens or takes tabs, puts them in an orange "BVT EYE & HANDS" tab group,
//  - attaches chrome.debugger, so Chrome shows its own bar: "BVT EYE & HANDS" started debugging this browser,
//  - relays DevTools protocol commands and events for those tabs only,
//  - shows the orange badge, and reports Stop / Take over / Cancel back to the run.
// It never hides Chrome's bar, never re-attaches after you press Cancel, never touches Chrome pages,
// never acts on a tab another debugger (Claude in Chrome, DevTools) is using, and swallows any "close the browser" command.
const DEFAULT_PORT = 47321;
const GROUP_TITLE = 'BVT EYE & HANDS';
const ORANGE = [234, 88, 12, 255];
let ws = null; let keep = null; let connecting = false;
const S = { run: 0, inSession: false, cancelled: false, stopped: false, keep: false, groupId: null, attached: new Map(), owned: new Set(), closing: new Set() };
// attached: tabId -> { owned, prevGroup }

const log = (...a) => console.log('[BVT E&H]', ...a);
const send = (m) => { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); } catch { /* closed */ } };

async function settings() {
  const s = await chrome.storage.local.get(['port', 'busyCheck']);
  return { port: Number(s.port) || DEFAULT_PORT, busyCheck: s.busyCheck !== 'off' };
}

async function setIcon() {
  const on = S.attached.size > 0; const linked = ws && ws.readyState === 1;
  try {
    await chrome.action.setBadgeBackgroundColor({ color: ORANGE });
    await chrome.action.setBadgeText({ text: on ? 'ON' : '' });
    await chrome.action.setTitle({ title: on ? 'BVT EYE & HANDS is working in your Chrome (Cancel on the bar or Stop on the badge ends it)' : linked ? 'BVT EYE & HANDS: connected, idle' : 'BVT EYE & HANDS: not connected (start a --real-chrome run; click to connect now)' });
  } catch { /* fine */ }
}

async function connect() {
  if (connecting || (ws && ws.readyState <= 1)) return; connecting = true;
  try {
    const { port } = await settings();
    // Quiet check first, so Chrome's error list does not fill up while no run is going.
    const ok = await fetch(`http://127.0.0.1:${port}/health`, { cache: 'no-store' }).then((r) => r.ok).catch(() => false);
    if (!ok) return;
    ws = new WebSocket(`ws://127.0.0.1:${port}/ext`);
    ws.onopen = () => {
      send({ type: 'hello', version: chrome.runtime.getManifest().version, ua: navigator.userAgent, id: chrome.runtime.id });
      clearInterval(keep); keep = setInterval(() => send({ type: 'ping' }), 20000); // keeps this worker alive while linked (Chrome 116+)
      setIcon(); log('connected to relay on port', port);
    };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === 'pong') return; handle(m); };
    ws.onclose = () => { clearInterval(keep); ws = null; if (S.inSession) endSession({ relayGone: true }).catch(() => {}); setIcon(); };
    ws.onerror = () => {};
  } finally { connecting = false; }
}

async function handle(m) {
  const reply = (result) => send({ id: m.id, result: result ?? {} });
  const fail = (e) => send({ id: m.id, error: String((e && e.message) || e) });
  try {
    switch (m.cmd) {
      case 'begin': S.run++; S.inSession = true; S.cancelled = false; S.stopped = false; S.keep = Boolean(m.keep); return reply({ version: chrome.runtime.getManifest().version });
      case 'open': return reply(await openTab(m.url));
      case 'attachActive': return reply(await attachActive());
      case 'cdp': {
        if (!S.attached.has(m.tabId)) throw new Error('That tab is no longer controlled by BVT EYE & HANDS.');
        const target = m.sessionId ? { tabId: m.tabId, sessionId: m.sessionId } : { tabId: m.tabId };
        return reply(await chrome.debugger.sendCommand(target, m.method, m.params || {}));
      }
      case 'close': return reply(await closeTab(m.tabId));
      case 'release': await release(m.tabId); return reply({});
      case 'activate': { const t = await chrome.tabs.update(m.tabId, { active: true }); await chrome.windows.update(t.windowId, { focused: true }).catch(() => {}); return reply({}); }
      case 'stopping': S.stopped = true; return reply({});
      case 'end': await endSession({ keep: Boolean(m.keep) }); return reply({});
      case 'status': return reply({ attached: [...S.attached.keys()], owned: [...S.owned], groupId: S.groupId, cancelled: S.cancelled, inSession: S.inSession });
      default: throw new Error(`Unknown command ${m.cmd}`);
    }
  } catch (e) { fail(e); }
}

function controllable(url) { return /^(https?:|file:|data:|about:blank)/.test(url || 'about:blank'); }

async function busyReason(tab) {
  if (tab.groupId !== undefined && tab.groupId !== -1) {
    const g = await chrome.tabGroups.get(tab.groupId).catch(() => null);
    if (g && /claude/i.test(g.title || '')) return 'BUSY: Claude in Chrome is using this tab (it is in the "Claude" tab group). BVT EYE & HANDS will not touch it.';
  }
  const { busyCheck } = await settings();
  if (busyCheck) {
    const t = (await chrome.debugger.getTargets()).find((x) => x.tabId === tab.id);
    if (t && t.attached && !S.attached.has(tab.id)) return t.extensionId ? `BUSY: another extension (${t.extensionId}) is already controlling this tab. BVT EYE & HANDS will not share it.` : 'BUSY: DevTools or another tool is already attached to this tab. Close DevTools (F12) on it, or let BVT open its own tab.';
  }
  return '';
}

async function ensureGroup(tab) {
  let g = S.groupId !== null ? await chrome.tabGroups.get(S.groupId).catch(() => null) : null;
  if (g && g.windowId !== tab.windowId) g = null;
  if (g) await chrome.tabs.group({ tabIds: [tab.id], groupId: g.id });
  else S.groupId = await chrome.tabs.group({ tabIds: [tab.id], createProperties: { windowId: tab.windowId } });
  await chrome.tabGroups.update(S.groupId, { title: GROUP_TITLE, color: 'orange', collapsed: false }).catch(() => {});
}

async function attach(tabId, owned) {
  if (S.cancelled) throw new Error('CANCELLED: you pressed Cancel on Chrome\'s bar. Start a new run to let BVT EYE & HANDS control a tab again.');
  const tab = await chrome.tabs.get(tabId);
  if (!controllable(tab.url || tab.pendingUrl)) throw new Error(`BVT EYE & HANDS cannot control this tab (${(tab.url || '').split('/').slice(0, 3).join('/')}): Chrome pages, the Web Store and other extensions are off-limits.`);
  const busy = await busyReason(tab); if (busy) throw new Error(busy);
  await chrome.debugger.attach({ tabId }, '1.3'); // Chrome now shows: "BVT EYE & HANDS" started debugging this browser
  S.attached.set(tabId, { owned, prevGroup: tab.groupId ?? -1 }); if (owned) S.owned.add(tabId);
  await ensureGroup(tab).catch((e) => log('group', e.message));
  const { targetInfo } = await chrome.debugger.sendCommand({ tabId }, 'Target.getTargetInfo');
  injectBadge(tabId); setIcon();
  return { tabId, targetInfo };
}

async function openTab() {
  const tab = await chrome.tabs.create({ url: 'about:blank', active: true });
  try { return await attach(tab.id, true); } catch (e) { await chrome.tabs.remove(tab.id).catch(() => {}); throw e; }
}

async function attachActive() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab) throw new Error('No active tab found in Chrome.');
  return attach(tab.id, false);
}

function injectBadge(tabId) { chrome.scripting.executeScript({ target: { tabId }, files: ['badge.js'] }).catch(() => { /* about:blank or a page we may not script: the run adds its own badge */ }); }
function removeBadge(tabId) { return chrome.scripting.executeScript({ target: { tabId }, func: () => { document.documentElement && document.documentElement.setAttribute('data-bvt-off', ''); for (const h of document.querySelectorAll('bvt-eye-hands')) h.remove(); } }).catch(() => {}); }

chrome.tabs.onUpdated.addListener((tabId, info) => { if (S.attached.has(tabId) && info.status === 'complete') injectBadge(tabId); });

async function release(tabId) { // give a tab back to the user: detach, badge off, back to its old group (or none)
  const a = S.attached.get(tabId); S.attached.delete(tabId);
  if (a) await chrome.debugger.detach({ tabId }).catch(() => {});
  await removeBadge(tabId);
  if (a && !a.owned) {
    const prev = a.prevGroup !== -1 ? await chrome.tabGroups.get(a.prevGroup).catch(() => null) : null;
    if (prev) await chrome.tabs.group({ tabIds: [tabId], groupId: prev.id }).catch(() => {}); else await chrome.tabs.ungroup([tabId]).catch(() => {});
  }
  setIcon();
}

async function closeTab(tabId) {
  if (!S.owned.has(tabId)) { await release(tabId); return { closed: false, released: true }; } // never close the user's own tab
  S.closing.add(tabId); S.attached.delete(tabId); S.owned.delete(tabId);
  await chrome.tabs.remove(tabId).catch(() => {}); setIcon();
  return { closed: true };
}

async function markGroupStopped() {
  if (S.groupId === null) return;
  await chrome.tabGroups.update(S.groupId, { title: `${GROUP_TITLE} (stopped)`, color: 'grey' }).catch(() => {});
}

async function endSession({ keep = false, relayGone = false } = {}) {
  const leaveTabs = keep || S.keep || S.cancelled || S.stopped || relayGone;
  for (const tabId of [...S.attached.keys()]) {
    if (S.owned.has(tabId) && !leaveTabs) await closeTab(tabId); else await release(tabId);
  }
  if (!leaveTabs) for (const tabId of [...S.owned]) { S.closing.add(tabId); await chrome.tabs.remove(tabId).catch(() => {}); }
  else if (S.owned.size) await markGroupStopped();
  S.owned.clear(); S.inSession = false; S.groupId = leaveTabs ? S.groupId : null; setIcon();
}

async function onDetach(source, reason) {
  const tabId = source.tabId; if (!S.attached.has(tabId)) return;
  S.attached.delete(tabId); setIcon();
  if (S.closing.delete(tabId)) return; // we closed it ourselves
  if (reason === 'canceled_by_user') { // the Cancel / X on Chrome's bar: the user took the browser back
    const first = !S.cancelled; S.cancelled = true;
    for (const t of [...S.attached.keys()]) await release(t); // Chrome detaches every tab of this extension; tidy up
    await removeBadge(tabId); await markGroupStopped();
    send({ type: 'detached', tabId, reason, first });
    return;
  }
  send({ type: 'detached', tabId, reason }); // target_closed: the tab was closed or crashed
}
chrome.debugger.onDetach.addListener((s, r) => { onDetach(s, r).catch(() => {}); });
self.__bvtOnDetach = onDetach; // the self-test calls this to check the Cancel path

chrome.debugger.onEvent.addListener((source, method, params) => {
  if (!S.attached.has(source.tabId)) return;
  send({ type: 'cdp', tabId: source.tabId, sessionId: source.sessionId, method, params });
});

chrome.tabs.onRemoved.addListener((tabId) => { S.owned.delete(tabId); S.closing.delete(tabId); });

chrome.runtime.onMessage.addListener((msg, sender) => { // the badge buttons (isolated world)
  if (!msg || msg.bvt !== 'signal' || !sender.tab || !S.attached.has(sender.tab.id)) return;
  send({ type: 'signal', by: String(msg.by || 'badge_stop'), tabId: sender.tab.id });
  if (msg.by === 'badge_stop' || msg.by === 'esc_hold') { // if the run does not end within 3 s, end control here anyway
    S.stopped = true; const run = S.run;
    setTimeout(() => { if (S.run === run && S.inSession && S.attached.size) endSession({ keep: true }).catch(() => {}); }, 3000);
  }
});

chrome.action.onClicked.addListener(() => { if (ws && ws.readyState === 1) chrome.runtime.openOptionsPage(); else connect(); });
chrome.alarms.create('bvt-connect', { periodInMinutes: 0.5 });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === 'bvt-connect') connect(); });
chrome.runtime.onStartup.addListener(connect);
chrome.runtime.onInstalled.addListener(connect);
chrome.runtime.onMessage.addListener((msg, _s, respond) => { // the options page
  if (msg && msg.bvt === 'status') { respond({ linked: Boolean(ws && ws.readyState === 1), attached: S.attached.size, inSession: S.inSession, cancelled: S.cancelled }); return true; }
  if (msg && msg.bvt === 'connect') { connect().then(() => respond({ ok: true })); return true; }
  return false;
});
setIcon(); connect();
