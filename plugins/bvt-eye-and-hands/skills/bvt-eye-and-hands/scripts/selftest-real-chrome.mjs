#!/usr/bin/env node
// Self-test of real Chrome mode (--real-chrome). A Chromium with the companion extension stands in for your Chrome.
// It checks the three signs and every way to stop:
//   orange badge + orange tab group + Chrome's "started debugging" bar, a normal run, badge Stop, Take over / Give back,
//   Cancel on Chrome's real bar (clicked at screen level on Linux), the STOP file, Ctrl+C, a closed tab, the idle timer,
//   refusing Claude's tabs and tabs another debugger holds, your own tab given back untouched, the relay's locks.
// Needs a screen (on a Linux server it starts Xvfb by itself) and Playwright's full Chromium (not only the headless shell).
//   node selftest-real-chrome.mjs            all checks
//   node selftest-real-chrome.mjs cancel     only checks whose name contains "cancel"
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, hasDisplay } from '../lib/core.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)); const SKILL = path.resolve(here, '..'); const EXT = path.join(SKILL, 'extension');
const only = process.argv[2]; const PORT = 47400 + Math.floor(Math.random() * 300);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'bvt-rc-')); const stopFile = path.join(work, 'STOP');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- a screen ----------
let xvfb = null;
if (process.platform === 'linux' && !hasDisplay()) {
  for (let n = 140; n < 180 && !xvfb; n++) {
    if (fs.existsSync(`/tmp/.X11-unix/X${n}`)) continue;
    const p = spawn('Xvfb', [`:${n}`, '-screen', '0', '1440x900x24', '-nolisten', 'tcp'], { stdio: 'ignore' });
    for (let i = 0; i < 30 && !fs.existsSync(`/tmp/.X11-unix/X${n}`); i++) await sleep(100);
    if (fs.existsSync(`/tmp/.X11-unix/X${n}`)) { xvfb = p; process.env.DISPLAY = `:${n}`; } else p.kill();
  }
  if (!xvfb) { console.log('skip  real Chrome self-test: no screen and Xvfb could not start (sudo apt install xvfb)'); process.exit(0); }
}
const cleanup = () => { try { xvfb && xvfb.kill(); } catch { /* gone */ } };

// ---------- demo site ----------
const page = (t, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${t}</title></head><body><main>${body}</main></body></html>`;
const srv = http.createServer((q, r) => {
  const p = new URL(q.url, 'http://x').pathname;
  r.writeHead(200, { 'content-type': 'text/html', ...(p === '/csp' ? { 'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self'; require-trusted-types-for 'script'" } : {}) });
  r.end(p === '/mine' ? page('My own tab', '<h1>My own tab</h1><p>Your work</p>') : page('RC demo', `<h1>Hello BVT</h1><button id="b" onclick="document.getElementById('m').textContent='clicked '+(++window.n||(window.n=1))">Press</button><p id="m"></p><a href="/two">two</a>`));
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r)); const base = `http://127.0.0.1:${srv.address().port}`;

// ---------- the stand-in for your Chrome ----------
const pw = loadPlaywright(); let ctx;
try { ctx = await pw.chromium.launchPersistentContext(path.join(work, 'profile'), { channel: 'chromium', headless: false, viewport: null, args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, '--window-size=1400,880', ...(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : [])] }); }
catch (e) { console.log(`skip  real Chrome self-test: could not start Chromium with the extension (${String(e.message).split('\n')[0]}). Install it: node pw.mjs install chromium`); cleanup(); process.exit(0); }
let [sw] = ctx.serviceWorkers(); if (!sw) sw = await ctx.waitForEvent('serviceworker', { timeout: 15000 });
const extId = sw.url().split('/')[2];
await sw.evaluate(async (p) => { await chrome.storage.local.set({ port: p, busyCheck: 'off' }); }, PORT); // this test's own Playwright is attached to every tab, so the "another debugger" check is off here (one check turns it on)
const mine = ctx.pages()[0]; await mine.goto(base + '/mine');
const env = { ...process.env, BVT_OUT: path.join(work, 'out'), BVT_STOP_FILE: stopFile, BVT_RELAY_DIR: path.join(work, 'relay'), BVT_QUIET_SIGNS: '', BVT_RELAY_TRACE: process.env.BVT_RELAY_TRACE || '' }; // its own relay files: your real relay is left alone
const relay = spawn(process.execPath, [path.join(here, 'real-chrome.mjs'), 'relay', '--port', String(PORT), '--quiet'], { stdio: 'ignore', env });
for (let i = 0; i < 40; i++) { if (await fetch(`http://127.0.0.1:${PORT}/health`).then((r) => r.ok).catch(() => false)) break; await sleep(100); }
await sw.evaluate(() => connect()); await sleep(600);

const exec = (script, args, extraEnv = {}) => { const k = spawn(process.execPath, [path.join(here, script), ...args], { env: { ...env, ...extraEnv } }); let text = ''; k.stdout.on('data', (d) => (text += d)); k.stderr.on('data', (d) => (text += d)); const done = new Promise((res) => k.on('close', (code) => res({ code, text }))); return { k, done, get text() { return text; } }; };
const flowFile = (name, steps) => { const f = path.join(work, `${name}.json`); fs.writeFileSync(f, JSON.stringify({ name, steps })); return f; };
const runFlow = (name, steps, extra = []) => exec('hands.mjs', ['flow', flowFile(name, steps), '--url', base, '--real-chrome', '--port', String(PORT), '--no-trace', ...extra]);
const groups = () => sw.evaluate(async () => (await chrome.tabGroups.query({})).map((g) => `${g.title}|${g.color}`));
const bvtPage = async () => { for (let i = 0; i < 60; i++) { const p = ctx.pages().find((x) => x !== mine && x.url().startsWith(base)); if (p) return p; await sleep(100); } return null; };
const badgeOn = (p) => p.evaluate(() => document.querySelectorAll('bvt-eye-hands').length).catch(() => -1);
const waitFor = async (fn, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await sleep(150); } return false; };
const closeExtra = async () => { for (const p of ctx.pages()) if (p !== mine) await p.close().catch(() => {}); await sw.evaluate(async () => { const tabs = await chrome.tabs.query({}); const g = tabs.filter((t) => t.groupId !== -1).map((t) => t.id); if (g.length) await chrome.tabs.ungroup(g); }); };
const grab = (f) => { try { execFileSync('import', ['-window', 'root', f], { stdio: 'ignore' }); return true; } catch { try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'x11grab', '-video_size', '1440x900', '-i', process.env.DISPLAY, '-frames:v', '1', f], { stdio: 'ignore' }); return true; } catch { return false; } } };
const PY_FIND_CLICK = `
import ctypes, sys
from PIL import Image
# Find Chrome's blue "Cancel" pill in the bar under the toolbar: the biggest blue blob shaped like a button.
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; px = im.load()
blue = lambda c: abs(c[0] - 11) < 30 and abs(c[1] - 87) < 35 and abs(c[2] - 208) < 35
seen = set(); best = None
for y in range(70, min(230, H)):
    for x in range(0, W):
        if (x, y) in seen or not blue(px[x, y]): continue
        stack = [(x, y)]; seen.add((x, y)); pts = []
        while stack:
            a, b = stack.pop(); pts.append((a, b))
            for n in ((a+1, b), (a-1, b), (a, b+1), (a, b-1)):
                if 0 <= n[0] < W and 70 <= n[1] < min(230, H) and n not in seen and blue(px[n[0], n[1]]): seen.add(n); stack.append(n)
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; w = max(xs) - min(xs) + 1; h = max(ys) - min(ys) + 1
        if len(pts) > 700 and 40 <= w <= 160 and 22 <= h <= 48 and (best is None or len(pts) > best[0]): best = (len(pts), (min(xs) + max(xs)) // 2, (min(ys) + max(ys)) // 2)
if not best: print('NOTFOUND'); sys.exit(0)
cx, cy = best[1], best[2]
if len(sys.argv) > 2 and sys.argv[2] == 'find': print('FOUND %d,%d' % (cx, cy)); sys.exit(0)
X = ctypes.cdll.LoadLibrary('libX11.so.6'); T = ctypes.cdll.LoadLibrary('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p; X.XFlush.argtypes = [ctypes.c_void_p]
T.XTestFakeMotionEvent.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_ulong]
T.XTestFakeButtonEvent.argtypes = [ctypes.c_void_p, ctypes.c_uint, ctypes.c_int, ctypes.c_ulong]
d = X.XOpenDisplay(None)
T.XTestFakeMotionEvent(d, -1, cx, cy, 0); X.XFlush(d)
T.XTestFakeButtonEvent(d, 1, 1, 0); X.XFlush(d); T.XTestFakeButtonEvent(d, 1, 0, 0); X.XFlush(d)
print('CLICKED %d,%d' % (cx, cy))`;
const barTool = (mode) => { const f = path.join(work, `screen-${Date.now()}.png`); if (!grab(f)) return 'NOGRAB'; try { return execFileSync('python3', ['-c', PY_FIND_CLICK, f, ...(mode ? [mode] : [])], { encoding: 'utf8' }).trim(); } catch (e) { return `PYERR ${String(e.message).split('\n')[0]}`; } };
const canClickBar = process.platform === 'linux' && (() => { try { execFileSync('python3', ['-c', 'import ctypes; from PIL import Image; ctypes.cdll.LoadLibrary("libXtst.so.6")'], { stdio: 'ignore' }); return true; } catch { return false; } })();
async function clickBadgeStop(p) { // the Stop button is the right end of the pill; find the pill by hit-testing (its root is closed)
  const pt = await p.evaluate(() => { const y = 24; for (let x = innerWidth - 1; x > innerWidth - 400; x--) { const e = document.elementFromPoint(x, y); if (e && e.tagName === 'BVT-EYE-HANDS') return { x: x - 22, y }; } return null; });
  if (!pt) return false; await p.mouse.click(pt.x, pt.y); return true;
}
const LONG = [{ goto: '/' }, { expectVisible: { role: 'heading', name: 'Hello BVT' } }, { wait: 9000 }, { click: { role: 'button', name: 'Press' } }, { expectText: { css: '#m' }, text: 'clicked' }];

const tests = [
  ['normal run: three signs on, flow passes, BVT tab closes, your tab untouched', async () => {
    const r = runFlow('normal', [{ goto: '/' }, { expectVisible: { role: 'heading', name: 'Hello BVT' } }, { wait: 2500 }, { click: { role: 'button', name: 'Press' } }, { expectText: { css: '#m' }, text: 'clicked 1' }, { wait: 800 }]);
    const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1);
    let bar = 'not checked here'; if (process.platform === 'linux') for (let i = 0; i < 5; i++) { bar = barTool('find'); if (bar.startsWith('FOUND')) break; await sleep(600); }
    const notes = [`badge: ${p ? await badgeOn(p) : 'no tab'}`, `groups: ${(await groups()).join(',')}`, `bar: ${bar}`];
    const out = await r.done; await sleep(500);
    notes.push(`after groups: ${(await groups()).join(',') || 'none'}`, `tabs after: ${ctx.pages().length}`, `my tab: ${await mine.textContent('h1')}`, `my badge: ${await badgeOn(mine)}`);
    return { code: out.code, text: out.text + '\n' + notes.join('\n') };
  }, 0, ['6 of 6 step(s) done', 'badge: 1', 'groups: BVT EYE & HANDS|orange', process.platform === 'linux' ? 'bar: FOUND' : 'bar:', 'after groups: none', 'tabs after: 1', 'my tab: My own tab', 'my badge: 0']],
  ['strict CSP + Trusted Types page still gets the badge, screenshots leave it out', async () => {
    const shot = path.join(work, 'out', 'hands-csp', 'csp-shot.png');
    const r = runFlow('csp', [{ goto: '/csp' }, { expectVisible: { role: 'heading', name: 'Hello BVT' } }, { wait: 1500 }, { screenshot: 'csp-shot' }, { wait: 600 }]);
    const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1); const n = p ? await badgeOn(p) : -1; const out = await r.done;
    const orange = (() => { try { return execFileSync('python3', ['-c', `from PIL import Image\nim=Image.open('${shot}').convert('RGB');W,H=im.size\nprint(sum(1 for x in range(W) for y in range(0,min(60,H)) if im.getpixel((x,y))[0]>200 and 60<im.getpixel((x,y))[1]<130 and im.getpixel((x,y))[2]<60))`], { encoding: 'utf8' }).trim(); } catch { return '?'; } })();
    return { code: out.code, text: `${out.text}\nbadge on CSP page: ${n}\norange pixels in screenshot: ${orange}` };
  }, 0, ['badge on CSP page: 1', 'orange pixels in screenshot: 0']],
  ['Stop on the badge stops the run, its tab stays open (grey "stopped" group)', async () => {
    const r = runFlow('badge-stop', LONG); const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1); await sleep(1500);
    const clicked = await clickBadgeStop(p); const out = await r.done; await sleep(800);
    const t = `${out.text}\nclicked: ${clicked}\ngroups: ${(await groups()).join(',')}\nBVT tab open: ${!p.isClosed()}\nbutton pressed: ${await p.textContent('#m').catch(() => '?') || 'no'}`; await closeExtra(); return { code: out.code ? 1 : 0, text: t };
  }, 1, ['Stopped by you at step', 'you clicked Stop on the orange badge', 'clicked: true', 'groups: BVT EYE & HANDS (stopped)|grey', 'BVT tab open: true', 'button pressed: no']],
  ['badge Stop through the extension (isolated world) reaches the run', async () => {
    const r = runFlow('ext-stop', LONG); const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1); await sleep(1200);
    await sw.evaluate(async (u) => { const t = (await chrome.tabs.query({ url: `${u}/*` })).find((x) => x.groupId !== -1); await chrome.scripting.executeScript({ target: { tabId: t.id }, func: () => chrome.runtime.sendMessage({ bvt: 'signal', by: 'badge_stop' }) }); }, base);
    const out = await r.done; await closeExtra(); return { code: out.code ? 1 : 0, text: out.text };
  }, 1, ['you clicked Stop on the orange badge']],
  ['Take over pauses the run, Give back lets it finish', async () => {
    const r = runFlow('takeover', [{ goto: '/' }, { wait: 1500 }, { click: { role: 'button', name: 'Press' } }, { expectText: { css: '#m' }, text: 'clicked 1' }]);
    const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1);
    await p.evaluate(() => window.__bvtStop('takeover')); await sleep(3500);
    const during = await p.textContent('#m'); const state = await p.evaluate(() => document.querySelector('bvt-eye-hands')?.getAttribute('data-state'));
    await p.evaluate(() => window.__bvtStop('giveback')); const out = await r.done;
    return { code: out.code, text: `${out.text}\nwhile paused, button pressed: ${during || 'no'}\nbadge state while paused: ${state}` };
  }, 0, ['Paused: you have control', 'Continuing.', '4 of 4 step(s) done', 'while paused, button pressed: no', 'badge state while paused: paused']],
  ['Cancel on Chrome\'s real bar stops the run and never re-attaches', async () => {
    const r = runFlow('cancel', LONG); const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1); await sleep(1500);
    let how;
    if (canClickBar) how = barTool(); else { how = 'SIMULATED'; await sw.evaluate(async (u) => { const t = (await chrome.tabs.query({ url: `${u}/*` })).find((x) => x.groupId !== -1); await chrome.debugger.detach({ tabId: t.id }).catch(() => {}); await self.__bvtOnDetach({ tabId: t.id }, 'canceled_by_user'); }, base); }
    const out = await r.done; await sleep(800);
    const st = await sw.evaluate(async () => (await chrome.debugger.getTargets()).filter((t) => t.attached && t.extensionId === chrome.runtime.id).length);
    const t = `${out.text}\npress: ${how}\nBVT still attached to: ${st} tab(s)\ngroups: ${(await groups()).join(',')}\nbar after: ${process.platform === 'linux' ? (await sleep(5500), barTool('find')) : 'n/a'}`; await closeExtra();
    return { code: out.code ? 1 : 0, text: t };
  }, 1, ['you clicked Cancel on Chrome\'s debugging bar', 'BVT still attached to: 0 tab(s)', 'groups: BVT EYE & HANDS (stopped)|grey', ...(canClickBar ? ['press: CLICKED', 'bar after: NOTFOUND'] : [])]],
  ['real-chrome.mjs stop (STOP file) stops a run', async () => {
    const r = runFlow('stopfile', LONG); const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1);
    fs.writeFileSync(stopFile, 'stop'); const out = await r.done; await closeExtra(); return { code: out.code ? 1 : 0, text: out.text };
  }, 1, ['a stop request came in']],
  ['Ctrl+C in the terminal stops a run', async () => {
    const r = runFlow('sigint', LONG); const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1);
    r.k.kill('SIGINT'); const out = await r.done; await closeExtra(); return { code: out.code ? 1 : 0, text: out.text };
  }, 1, ['you pressed Ctrl+C']],
  ['closing BVT\'s tab stops the run', async () => {
    const r = runFlow('tabclose', LONG); const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1); await sleep(800);
    await p.close(); const out = await r.done; await closeExtra(); return { code: out.code ? 1 : 0, text: out.text };
  }, 1, ['the tab it was using was closed']],
  ['idle timer stops a run that hangs', async () => {
    const r = runFlow('idle', LONG, ['--idle-stop', '0.05']); const out = await r.done; await closeExtra(); return { code: out.code ? 1 : 0, text: out.text };
  }, 1, ['stopped by itself']],
  ['--tab active works in your tab, then gives it back without its badge or group', async () => {
    await mine.bringToFront(); await mine.goto(base + '/');
    const r = runFlow('active', [{ expectVisible: { role: 'heading', name: 'Hello BVT' } }, { wait: 1200 }, { click: { role: 'button', name: 'Press' } }, { expectText: { css: '#m' }, text: 'clicked' }], ['--tab', 'active']);
    await waitFor(async () => (await badgeOn(mine)) === 1); const during = await badgeOn(mine); const g = (await groups().catch((e) => [`(groups failed: ${e.message.split('\n')[0]})`])).join(','); const out = await r.done; await sleep(600);
    if (mine.isClosed()) return { code: -1, text: `${out.text}\nYOUR TAB WAS CLOSED (badge during: ${during}, group: ${g})` };
    const t = `${out.text}\nbadge on your tab during run: ${during}\ngroup during: ${g}\nafter: tab open ${!mine.isClosed()}, badge ${await badgeOn(mine)}, groups ${(await groups()).join(',') || 'none'}`;
    await mine.goto(base + '/mine'); return { code: out.code, text: t };
  }, 0, ['4 of 4 step(s) done', 'badge on your tab during run: 1', 'group during: BVT EYE & HANDS|orange', 'after: tab open true, badge 0, groups none']],
  ['a tab in Claude\'s group is refused', async () => {
    await mine.bringToFront(); await sw.evaluate(async (u) => { const [t] = await chrome.tabs.query({ url: `${u}/mine` }); const g = await chrome.tabs.group({ tabIds: [t.id] }); await chrome.tabGroups.update(g, { title: 'Claude', color: 'orange' }); }, base);
    const out = await runFlow('claude', [{ wait: 100 }], ['--tab', 'active']).done; await closeExtra(); return { code: out.code, text: out.text };
  }, 2, ['BUSY: Claude in Chrome is using this tab']],
  ['a tab another debugger holds is refused (busy check on)', async () => {
    await mine.bringToFront(); await sw.evaluate(async () => { await chrome.storage.local.set({ busyCheck: 'on' }); });
    const out = await runFlow('busy', [{ wait: 100 }], ['--tab', 'active']).done;
    await sw.evaluate(async () => { await chrome.storage.local.set({ busyCheck: 'off' }); }); return { code: out.code, text: out.text };
  }, 2, ['BUSY: DevTools or another tool is already attached']],
  ['relay locks: token, extension origin, one run at a time, "close the browser" swallowed', async () => {
    const tok = JSON.parse(fs.readFileSync(path.join(work, 'relay', 'relay.json'), 'utf8')).token;
    const up = (p, headers) => new Promise((res) => { const q = http.request({ host: '127.0.0.1', port: PORT, path: p, headers: { Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==', ...headers } }); q.on('response', (r) => res(r.statusCode)); q.on('upgrade', (r, s) => { s.destroy(); res(101); }); q.on('error', (e) => res(e.message)); q.end(); });
    const lines = [`no token: ${await up('/cdp')}`, `web page origin: ${await up(`/cdp?token=${tok}`, { Origin: 'https://evil.example' })}`, `fake extension: ${await up('/ext', { Origin: 'chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' })}`];
    const r1 = runFlow('lock', LONG); const p = await bvtPage(); await waitFor(async () => p && (await badgeOn(p)) === 1);
    const r2 = await runFlow('lock2', [{ wait: 100 }]).done; lines.push(`second run: ${r2.text.includes('Another BVT EYE & HANDS run is using your real Chrome') ? 'refused' : r2.text.slice(-200)}`);
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/cdp?token=${tok}`); // while busy this is refused too; after the run we send Browser.close
    await new Promise((res) => { ws.onerror = res; ws.onclose = res; ws.onopen = res; }); lines.push(`raw client while busy: ${ws.readyState === 1 ? 'OPEN' : 'refused'}`); try { ws.close(); } catch { /* fine */ }
    fs.writeFileSync(stopFile, 'stop'); await r1.done; await closeExtra(); await sleep(500);
    const ws2 = new WebSocket(`ws://127.0.0.1:${PORT}/cdp?token=${tok}`); await new Promise((res) => { ws2.onopen = res; ws2.onerror = res; });
    const reply = await new Promise((res) => { ws2.onmessage = (e) => res(e.data); ws2.send(JSON.stringify({ id: 1, method: 'Browser.close' })); setTimeout(() => res('timeout'), 3000); }); ws2.close(); await sleep(800);
    lines.push(`Browser.close reply: ${reply}`, `Chrome alive: ${ctx.pages().length > 0 && (await mine.title().catch(() => 'dead')) === 'My own tab'}`);
    return { code: 0, text: lines.join('\n') };
  }, 0, ['no token: 401', 'web page origin: 401', 'fake extension: 403', 'second run: refused', 'raw client while busy: refused', 'Browser.close reply: {"id":1,"result":{}}', 'Chrome alive: true']],
];

console.log(`BVT EYE & HANDS real Chrome self-test (extension ${extId}, relay port ${PORT}${canClickBar ? '' : ', Cancel is simulated: no screen-level click here'})\n`);
let failed = 0; let ran = 0;
for (const [name, fn, wantCode, wantText] of tests) {
  if (only && !name.toLowerCase().includes(only.toLowerCase())) continue; ran++;
  const t = Date.now(); let r; try { r = await fn(); } catch (e) { r = { code: -1, text: String(e.stack || e.message) }; }
  const missing = wantText.filter((w) => !r.text.includes(w)); const ok = r.code === wantCode && !missing.length; if (!ok) failed++;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${name}  (${((Date.now() - t) / 1000).toFixed(1)}s)${ok ? '' : `\n      exit ${r.code} (wanted ${wantCode})${missing.length ? '; missing: ' + missing.join(' | ') : ''}\n      ${r.text.trim().split('\n').slice(-8).join('\n      ').slice(0, 1400)}`}`);
}
relay.kill(); await ctx.close().catch(() => {}); srv.close(); cleanup();
if (!failed) fs.rmSync(work, { recursive: true, force: true });
console.log(`\n${ran - failed} of ${ran} real Chrome checks passed.${failed ? ` Work folder kept: ${work}` : ''}`);
process.exit(failed ? 1 : 0);
