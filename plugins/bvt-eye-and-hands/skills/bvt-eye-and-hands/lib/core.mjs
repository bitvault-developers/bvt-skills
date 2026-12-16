// BVT EYE & HANDS - shared core. Headless first. No dependencies except Playwright.
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { setupStop, installContext, wrapPage, requestStop, signal, onStop, isStopped, removeBadges, EXPLAIN } from './signs.mjs';
import { DEFAULT_PORT as RELAY_PORT, RELAY_DIR, readRelayFile, health as relayHealth, relayStatus } from './relay.mjs';

export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEPS_DIR = path.join(os.homedir(), '.bvt-eye-and-hands'); // optional extra packages live here
export const MEMORY_DIR = '.bvt-eye-hands'; // per-app memory + baselines, inside the project folder

// ---------- package resolution (works for global, local and NODE_PATH installs) ----------
// No shell anywhere: programs are found by reading PATH, and npm is started as `node npm-cli.js` with an argument list.
export function which(bin) {
  if (!/^[\w.+-]+$/.test(String(bin))) return ''; // a plain program name only
  const exts = process.platform === 'win32' ? ['', ...(process.env.PATHEXT || '.EXE;.CMD;.BAT;.COM').split(';').filter(Boolean)] : [''];
  for (const dir of String(process.env.PATH || '').split(path.delimiter).filter(Boolean)) {
    for (const ext of exts) {
      const f = path.join(dir, bin + ext);
      try { fs.accessSync(f, process.platform === 'win32' ? fs.constants.F_OK : fs.constants.X_OK); if (fs.statSync(f).isFile()) return f; } catch { /* not here */ }
    }
  }
  return '';
}

export function npmCli() { // npm's own JavaScript entry, run with this Node: works on Windows without npm.cmd or a shell
  const nodeDir = path.dirname(process.execPath);
  const tries = [path.join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js'), path.join(nodeDir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')];
  const npm = which('npm');
  if (npm) { try { tries.push(path.join(path.dirname(fs.realpathSync(npm)), 'npm-cli.js')); } catch { /* no link */ } }
  return tries.find((f) => fs.existsSync(f)) || '';
}

export function runNpm(args, opts = {}) { // returns stdout ('' when npm is missing or fails)
  const cli = npmCli();
  try {
    if (cli) return execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000, ...opts }).trim();
    if (process.platform !== 'win32' && which('npm')) return execFileSync(which('npm'), args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000, ...opts }).trim();
  } catch { /* no answer */ }
  return '';
}

export function syntaxError(code) { // parse generated test code without running it: `node --check` on a temp file
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bvt-check-'));
  const f = path.join(dir, 'spec.cjs');
  try {
    fs.writeFileSync(f, `(async () => {\n${code}\n})();\n`);
    execFileSync(process.execPath, ['--check', f], { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'], timeout: 30000 });
    return '';
  } catch (e) {
    const err = String(e.stderr || e.message || e).split(/\r?\n/).find((l) => /Error/.test(l)) || 'syntax error';
    return err.trim();
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let globalRoot;
function npmGlobalRoot() {
  if (globalRoot === undefined) globalRoot = runNpm(['root', '-g']);
  return globalRoot;
}

export function resolvePkg(name) {
  // project folder, skill folder, then the skill's own package folder. Node also looks in NODE_PATH and global
  // folders on its own; skip those hits here so that a package installed for the skill wins over a global one.
  const ownedBy = (file, base) => { const i = file.indexOf(`${path.sep}node_modules${path.sep}`); if (i < 0) return false; const owner = file.slice(0, i); return base === owner || base.startsWith(owner + path.sep); };
  for (const base of [process.cwd(), SKILL_DIR, DEPS_DIR]) {
    try { const f = createRequire(path.join(base, 'noop.js')).resolve(name); if (ownedBy(f, base)) return f; } catch { /* next */ }
  }
  const dirs = [...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean), '/opt/npm-tools/node_modules'];
  const tryDirs = (list) => {
    for (const d of list) {
      const p = path.join(d, name);
      try {
        if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
        if (fs.existsSync(p + '.js')) return p + '.js';
        if (fs.existsSync(path.join(p, 'package.json'))) return createRequire(path.join(p, 'package.json')).resolve(p);
      } catch { /* next */ }
    }
    return null;
  };
  return tryDirs(dirs) || tryDirs([npmGlobalRoot()].filter(Boolean));
}

export function pkgVersion(name) {
  const main = resolvePkg(`${name}/package.json`) || null;
  try { return JSON.parse(fs.readFileSync(main, 'utf8')).version; } catch { return null; }
}

export function loadPlaywright() {
  const p = resolvePkg('playwright');
  if (!p) {
    throw new Error('Playwright is not installed. Run: node "' + path.join(SKILL_DIR, 'scripts/doctor.mjs') + '" (it prints the exact install command). Ask the user before installing.');
  }
  return createRequire(p)(p);
}

export function loadExpect() {
  const p = resolvePkg('playwright/test') || resolvePkg('@playwright/test');
  if (!p) return null;
  try { return createRequire(p)(p).expect; } catch { return null; }
}

// ---------- args ----------
export function parseArgs(argv) {
  const flags = {}; const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 2) { flags[a.slice(2, eq)] = a.slice(eq + 1); continue; }
      const key = a.slice(2); const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) { flags[key] = next; i++; } else flags[key] = true;
    } else rest.push(a);
  }
  return { flags, rest };
}

export const list = (v) => (v ? String(v).split(',').map((s) => s.trim()).filter(Boolean) : []);

// ---------- safety: only hosts the user owns / is allowed to test ----------
export function readMemory(dir = process.cwd()) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, MEMORY_DIR, 'memory.json'), 'utf8')); } catch { return null; }
}

export function assertAllowed(url, flags = {}) {
  let host;
  if (String(url).startsWith('electron://')) return 'electron-app'; // the user's own desktop app window
  try { host = new URL(url).hostname; } catch { throw new Error(`Not a valid URL: ${url}`); }
  const local = ['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0'].includes(host) || host.endsWith('.localhost') || host.endsWith('.local');
  if (local) return host;
  const allowed = new Set([...list(process.env.BVT_ALLOWED_HOSTS), ...list(flags['allow-host']), ...((readMemory() || {}).allowedHosts || [])]);
  if (allowed.size === 0) return host; // no list configured: the SKILL.md rule applies (owned or permitted sites only)
  const ok = [...allowed].some((h) => host === h || host.endsWith('.' + h));
  if (!ok) throw new Error(`Host "${host}" is not in the allowed list (${[...allowed].join(', ')}). Only test sites you own or may test. Add it with: node scripts/memory.mjs add-host ${host}  (or --allow-host ${host})`);
  return host;
}

// ---------- browser ----------
export function hasDisplay() {
  if (process.platform === 'win32' || process.platform === 'darwin') return true;
  return Boolean(process.env.DISPLAY || process.env.WAYLAND_DISPLAY);
}

// ---------- Electron desktop apps (--electron <app folder | main.js | packaged executable>) ----------
export const ELECTRON_URL = 'electron://app'; // "the app window as the app opened it": a goto to it reloads the window
async function startXvfb() { // Electron needs a screen; on a Linux server start a virtual one for this run
  const bin = which('Xvfb');
  if (!bin) throw new Error('Electron needs a screen and none is here. Install Xvfb (sudo apt install xvfb) and it is started for you, or run the command with: xvfb-run -a');
  for (let n = 90; n < 130; n++) {
    if (fs.existsSync(`/tmp/.X11-unix/X${n}`) || fs.existsSync(`/tmp/.X${n}-lock`)) continue;
    const proc = spawn(bin, [`:${n}`, '-screen', '0', '1440x900x24', '-nolisten', 'tcp'], { stdio: 'ignore' });
    for (let i = 0; i < 30 && !fs.existsSync(`/tmp/.X11-unix/X${n}`); i++) await new Promise((r) => setTimeout(r, 100));
    if (fs.existsSync(`/tmp/.X11-unix/X${n}`)) return { display: `:${n}`, kill: () => { try { proc.kill(); } catch { /* gone */ } } };
    try { proc.kill(); } catch { /* gone */ }
  }
  throw new Error('Could not start a virtual screen (Xvfb). Run the command with: xvfb-run -a');
}
async function launchElectron(pw, flags) {
  if (!pw._electron) throw new Error('This Playwright has no Electron support (_electron).');
  const target = path.resolve(String(flags.electron === true ? '.' : flags.electron));
  if (!fs.existsSync(target)) throw new Error(`--electron: ${target} not found. Give the app folder (package.json with "main"), its main .js file, or the packaged app's executable.`);
  const isScript = fs.statSync(target).isDirectory() || /\.(c|m)?js$/.test(target); let executablePath; const args = [];
  if (isScript) {
    const appDir = fs.statSync(target).isDirectory() ? target : path.dirname(target);
    const fromSkill = () => { const p = resolvePkg('electron'); return p ? createRequire(import.meta.url)(p) : null; }; // the skill's own copy (DEPS_DIR), if installed
    try { executablePath = flags['electron-bin'] ? path.resolve(String(flags['electron-bin'])) : createRequire(path.join(appDir, 'noop.js'))('electron'); } catch { executablePath = fromSkill(); }
    if (!executablePath) throw new Error(`Electron is not installed for ${appDir}. In the app folder: npm i -D electron   (or pass --electron-bin <path to the electron binary>)`);
    if (typeof executablePath !== 'string' || !fs.existsSync(executablePath)) throw new Error(`The electron package for ${appDir} has no binary (its download was skipped or failed). Fix: node node_modules/electron/install.js in that folder, or npm i -D electron`);
  } else executablePath = target; // a packaged app
  if (process.platform === 'linux' && typeof process.getuid === 'function' && process.getuid() === 0) args.push('--no-sandbox'); // Chromium refuses to run as root otherwise
  if (isScript) args.push(target); if (flags['electron-args']) args.push(...String(flags['electron-args']).split(/\s+/).filter(Boolean));
  const env = { ...process.env }; let xvfb = null;
  if (process.platform === 'linux' && !hasDisplay()) { xvfb = await startXvfb(); env.DISPLAY = xvfb.display; }
  let app; try { app = await pw._electron.launch({ executablePath, args, env, timeout: 45000 }); } catch (e) { xvfb?.kill(); throw new Error(`Could not start the Electron app: ${String(e.message).split('\n')[0]}`); }
  setupStop(flags, { badge: false }); // the stop controller (Ctrl+C, STOP file) works for desktop apps too; no badge in an app window
  try { const w = await app.firstWindow({ timeout: 30000 }); wrapPage(w); await w.waitForLoadState('load').catch(() => {}); } catch (e) { await app.close().catch(() => {}); xvfb?.kill(); throw new Error(`The Electron app opened no window in 30 s: ${String(e.message).split('\n')[0]}`); }
  const real = app.context(); let warned = false;
  const context = new Proxy(real, { get(t, k) {
    if (k === 'newPage') return async () => app.windows()[0] || app.firstWindow(); // one app window: every check uses it
    if (k === 'close') return async () => {};
    const v = Reflect.get(t, k, t); return typeof v === 'function' ? v.bind(t) : v;
  } });
  const browser = { electronApp: app, isConnected: () => true, version: () => 'electron', contexts: () => [context],
    newContext: async (o = {}) => { if (!warned && (o.storageState || o.isMobile || o.locale)) { console.error('[eye&hands] Electron: saved login, device and locale options do not apply to a desktop app window; ignored.'); warned = true; } return context; },
    close: async () => { await app.close().catch(() => {}); xvfb?.kill(); } };
  return { pw, browser, browserName: 'chromium', headed: true, electron: app };
}

// ---------- the badge and the stop controller for every mode (lib/signs.mjs) ----------
function badgeWanted(flags, byDefault) {
  if (flags['no-badge'] || flags.badge === 'off' || process.env.BVT_BADGE === '0') return false;
  if (flags.badge || process.env.BVT_BADGE === '1') return true;
  return byDefault;
}
function withSigns(browser, flags, { badge, idleMinutes = 0, guardClose = true } = {}) {
  setupStop(flags, { badge, idleMinutes });
  const orig = browser.newContext.bind(browser); // every context a script opens gets the gate (and the badge when on)
  browser.newContext = async (o) => installContext(await orig(o), { badge });
  if (guardClose) {
    let closing = false; const close = browser.close.bind(browser);
    browser.close = async (...a) => { closing = true; return Promise.race([close(...a), new Promise((r) => setTimeout(r, 5000))]); };
    browser.on('disconnected', () => { if (!closing) requestStop('browser_closed'); });
  }
  return browser;
}

// ---------- real Chrome mode (--real-chrome): your own Chrome through the companion extension ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function ensureRelay(port = RELAY_PORT, { quiet = false } = {}) {
  if (!(await relayHealth(port))) {
    const logFile = path.join(RELAY_DIR, 'relay.log'); fs.mkdirSync(path.dirname(logFile), { recursive: true });
    const fd = fs.openSync(logFile, 'a');
    const child = spawn(process.execPath, [path.join(SKILL_DIR, 'scripts', 'real-chrome.mjs'), 'relay', '--port', String(port)], { detached: true, stdio: ['ignore', fd, fd], windowsHide: true });
    child.unref();
    for (let i = 0; i < 40 && !(await relayHealth(port)); i++) await sleep(150);
    if (!(await relayHealth(port))) throw new Error(`Could not start the BVT relay on 127.0.0.1:${port}. Another program may use that port: pick another with --port, and set the same port in the extension's options. Log: ${logFile}`);
    if (!quiet) console.error(`[eye&hands] Started the BVT relay on 127.0.0.1:${port} (it keeps running; stop it with: node real-chrome.mjs quit)`);
  }
  const f = readRelayFile();
  if (!f || f.port !== port || !f.token) throw new Error(`A relay answers on port ${port}, but ~/.bvt-eye-and-hands/relay.json does not match it (${path.join(RELAY_DIR, 'relay.json')}). Stop it (node real-chrome.mjs quit) and try again.`);
  return f;
}
export async function waitForExtension(port, token, seconds = 45) {
  let st = await relayStatus(port, token); if (st && st.extension) return st;
  console.error(`[eye&hands] Waiting for the BVT EYE & HANDS extension in your Chrome (up to ${seconds} s). Click its orange eye icon in Chrome's toolbar to connect at once.\n            Not installed yet? Run: node "${path.join(SKILL_DIR, 'scripts', 'real-chrome.mjs')}" setup`);
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) { await sleep(500); st = await relayStatus(port, token); if (st && st.extension) return st; }
  throw new Error('The BVT EYE & HANDS extension did not connect. Check: Chrome is open, the extension is loaded and turned on (chrome://extensions), and its port matches (options page). Setup steps: node real-chrome.mjs setup');
}

async function launchRealChrome(pw, flags) {
  const port = Number(flags.port || process.env.BVT_RELAY_PORT || RELAY_PORT);
  const { token } = await ensureRelay(port);
  await waitForExtension(port, token, Number(flags['wait-ext'] || 45));
  const badge = badgeWanted(flags, true);
  setupStop(flags, { badge, idleMinutes: 10 });
  const control = new WebSocket(`ws://127.0.0.1:${port}/control?token=${token}`);
  await new Promise((res, rej) => { control.onopen = res; control.onerror = () => rej(new Error('Could not open the relay control channel.')); setTimeout(() => rej(new Error('The relay control channel did not open in 5 s.')), 5000); });
  let closing = false;
  control.onmessage = (e) => {
    let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m.type === 'stopped') requestStop(m.by); else if (m.type === 'signal') signal(m.by); else if (m.type === 'tab_closed' && !closing) requestStop('tab_closed');
  };
  onStop((by) => { try { control.send(JSON.stringify({ type: 'stopping', by })); } catch { /* relay gone */ } });
  const mode = flags.tab === 'active' || flags.tab === 'current' ? 'active' : 'new';
  let browser;
  try { browser = await pw.chromium.connectOverCDP(`ws://127.0.0.1:${port}/cdp?token=${token}&tab=${mode}${flags['keep-tabs'] ? '&keep=1' : ''}`, { timeout: 30000 }); }
  catch (e) {
    try { control.close(); } catch { /* fine */ }
    const m = String(e.message);
    const why = (m.match(/(BUSY:[^\n"]+|CANCELLED:[^\n"]+|BVT EYE & HANDS cannot control[^\n"]+|No active tab[^\n"]+)/) || [])[1];
    if (why) throw new Error(why.replace(/\\"/g, '"'));
    if (/409/.test(m)) throw new Error('Another BVT EYE & HANDS run is using your real Chrome right now. Wait for it to finish, or stop it: node real-chrome.mjs stop');
    if (/503/.test(m)) throw new Error('The BVT EYE & HANDS extension is not connected. Setup steps: node real-chrome.mjs setup');
    throw new Error(`Could not connect to your Chrome through the relay: ${m.split('\n')[0]}`);
  }
  const real = browser.contexts()[0];
  await installContext(real, { badge });
  if (!process.env.BVT_QUIET_SIGNS) console.error(`[eye&hands] Working in your own Chrome. You will see an orange "BVT EYE & HANDS is working here" badge and Chrome's bar "BVT EYE & HANDS" started debugging this browser.\n            To stop: Stop on the badge, Cancel on Chrome's bar, Ctrl+C here, or: node real-chrome.mjs stop`);
  const owned = new Set(); let handed = false; let warned = false;
  const makeCtx = (o = {}) => {
    const mine = new Set();
    if (!warned && (o.storageState || o.isMobile || o.userAgent || o.locale || o.timezoneId || o.recordHar || o.geolocation || o.colorScheme)) { warned = true; console.error('[eye&hands] Real Chrome mode uses your Chrome as it is (your logins, language, device and settings). Saved-login, device, locale, location, dark-mode and HAR options are ignored; only a window size is applied.'); }
    const size = o.viewport && !(o.viewport.width === 1440 && o.viewport.height === 900) ? o.viewport : null;
    return new Proxy(real, { get(t, k) {
      if (k === 'newPage') return async () => {
        let p; if (mode === 'active' && !handed && real.pages()[0]) { handed = true; p = real.pages()[0]; } else { p = await real.newPage(); owned.add(p); mine.add(p); }
        if (size) await p.setViewportSize(size).catch(() => {}); return p;
      };
      if (k === 'close') return async () => { if (!isStopped()) for (const p of mine) { await p.close().catch(() => {}); owned.delete(p); } mine.clear(); };
      const v = Reflect.get(t, k, t); return typeof v === 'function' ? v.bind(t) : v;
    } });
  };
  const ctx0 = makeCtx();
  browser.on('disconnected', () => { if (!closing) requestStop('browser_closed'); });
  const wrapped = {
    realChrome: true, isConnected: () => browser.isConnected(), version: () => browser.version(), browserType: () => browser.browserType(),
    contexts: () => [ctx0], newContext: async (o) => makeCtx(o), on: (...a) => browser.on(...a), once: (...a) => browser.once(...a),
    close: async () => {
      if (closing) return; closing = true;
      if (!isStopped()) for (const p of owned) await p.close().catch(() => {}); // tabs it opened close; after a stop they stay so you can see where it stopped
      await removeBadges(real.pages().filter((p) => !owned.has(p)));
      try { control.close(); } catch { /* fine */ }
      await Promise.race([browser.close(), sleep(3000)]).catch(() => {});
    },
  };
  return { pw, browser: wrapped, browserName: 'chromium', headed: true, remote: false, realChrome: true };
}
export const SIGNS_EXPLAIN = EXPLAIN;

export async function launch(flags = {}) {
  ACTIVE = { network: flags.network, cpu: flags.cpu };
  const pw = loadPlaywright();
  if (flags.electron || process.env.BVT_ELECTRON) return launchElectron(pw, { ...flags, electron: flags.electron || process.env.BVT_ELECTRON });
  if (flags['real-chrome'] || process.env.BVT_REAL_CHROME === '1') return launchRealChrome(pw, flags);
  const name = flags.browser || process.env.BVT_BROWSER || 'chromium';
  if (!pw[name]) throw new Error(`Unknown browser "${name}". Use chromium, firefox or webkit.`);
  // A browser that already runs somewhere (remote grid, the user's PC, a local Chrome with a debugging port).
  let cdp = flags.cdp || process.env.BVT_CDP; const ws = flags.connect || process.env.BVT_CONNECT; let headers;
  try { headers = process.env.BVT_CDP_HEADERS ? JSON.parse(process.env.BVT_CDP_HEADERS) : undefined; } catch { throw new Error('BVT_CDP_HEADERS must be JSON, for example {"Authorization":"Bearer ..."}'); }
  if ((flags.remote || process.env.BVT_REMOTE) === 'cloudflare') { // Cloudflare Browser Run, CDP endpoint (developers.cloudflare.com/browser-run/cdp/)
    const acct = process.env.CF_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID; const token = process.env.CF_API_TOKEN || process.env.CLOUDFLARE_API_TOKEN;
    if (!acct || !token) throw new Error('Cloudflare Browser Run needs CF_ACCOUNT_ID and CF_API_TOKEN (a token with "Browser Rendering - Edit" permission). The user sets them; never invent them.');
    registerSecret(token); const q = new URLSearchParams({ keep_alive: String(flags['keep-alive'] || 600000) }); if (flags.recording) q.set('recording', 'true');
    cdp = `wss://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(acct)}/browser-run/devtools/browser?${q}`; headers = { ...(headers || {}), Authorization: `Bearer ${token}` };
  } else if (flags.remote) throw new Error(`Unknown --remote "${flags.remote}". Use --remote cloudflare, or --cdp <endpoint> (with BVT_CDP_HEADERS) for another provider.`);
  if (cdp || ws) {
    let browser;
    try { browser = cdp ? await pw.chromium.connectOverCDP(String(cdp), { timeout: 45000, ...(headers ? { headers } : {}) }) : await pw[name].connect(String(ws), { timeout: 45000, ...(headers ? { headers } : {}) }); }
    catch (e) { const m = String(e.message); throw new Error(`Could not connect to the remote browser${(flags.remote || process.env.BVT_REMOTE) ? ` (${flags.remote || process.env.BVT_REMOTE})` : ''}: ${redact(m.split('\n')[0])}${/40[13]|unauthori[sz]ed|forbidden/i.test(m) ? '\nThe service refused the credentials: check the account id and that the token has Browser Rendering - Edit permission.' : ''}`); }
    if (flags['live-view'] && (flags.remote || process.env.BVT_REMOTE) === 'cloudflare') { // a link to watch (and take over) the remote browser
      try { const c = browser.contexts()[0] || (await browser.newContext()); const p = c.pages()[0] || (await c.newPage()); const s = await c.newCDPSession(p); const v = await s.send('Cloudflare.getLiveView', { mode: 'tab', expiresInMs: 600000 }); console.log(`Live View (watch the remote browser, 10 minutes): ${v.devtoolsFrontendUrl}`); } catch (e) { console.error(`[eye&hands] Live View not available: ${String(e.message).split('\n')[0]}`); }
    }
    const local = /^(https?|wss?):\/\/(127\.0\.0\.1|localhost|\[::1\])(:|\/|$)/.test(String(cdp || ws));
    withSigns(browser, flags, { badge: badgeWanted(flags, local) }); // a Chrome on this PC shows the badge; a cloud browser does not (--badge turns it on)
    return { pw, browser, browserName: cdp ? 'chromium' : name, headed: false, remote: true };
  }
  let headed = Boolean(flags.headed) || process.env.BVT_HEADED === '1';
  if (headed && !hasDisplay()) { console.error('[eye&hands] No display here, so the browser runs headless.'); headed = false; }
  const args = [];
  if (name === 'chromium' && (flags.gl || process.env.BVT_GL === '1')) args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist');
  const opts = { headless: !headed, args };
  const channel = flags.channel || process.env.BVT_CHANNEL; if (channel) opts.channel = channel;
  if (flags.slowmo) opts.slowMo = Number(flags.slowmo);
  const browser = await pw[name].launch(opts);
  withSigns(browser, flags, { badge: badgeWanted(flags, headed) }); // headed = a person may be watching: show the badge
  return { pw, browser, browserName: name, headed };
}

export function contextOptions(pw, flags = {}) {
  let o = { viewport: { width: 1440, height: 900 } };
  if (flags.device) {
    const d = pw.devices[flags.device];
    if (!d) throw new Error(`Unknown device "${flags.device}". Example names: "iPhone 15", "Pixel 7", "iPad Mini".`);
    o = { ...d };
  }
  if (flags.viewport) { const [w, h] = String(flags.viewport).split('x').map(Number); o.viewport = { width: w, height: h }; }
  if (flags.locale) o.locale = flags.locale;
  if (flags.timezone) o.timezoneId = flags.timezone;
  if (flags.dark) o.colorScheme = 'dark';
  if (flags.state) o.storageState = flags.state;
  if (flags.geo) { const [latitude, longitude] = String(flags.geo).split(',').map(Number); if (Number.isNaN(latitude) || Number.isNaN(longitude)) throw new Error('--geo needs "latitude,longitude", for example 28.61,77.21'); o.geolocation = { latitude, longitude }; o.permissions = [...new Set([...(o.permissions || []), 'geolocation'])]; }
  if (flags.permissions) o.permissions = [...new Set([...(o.permissions || []), ...list(flags.permissions)])];
  if (flags['reduced-motion']) o.reducedMotion = 'reduce';
  if (flags['ignore-https-errors']) o.ignoreHTTPSErrors = true;
  if (process.env.BVT_EXTRA_HEADERS) {
    try { o.extraHTTPHeaders = JSON.parse(process.env.BVT_EXTRA_HEADERS); } catch { console.error('[eye&hands] BVT_EXTRA_HEADERS is not valid JSON, ignored.'); }
  }
  if (process.env.BVT_HTTP_USER) { registerSecret(process.env.BVT_HTTP_PASS); o.httpCredentials = { username: process.env.BVT_HTTP_USER, password: process.env.BVT_HTTP_PASS || '' }; }
  return o;
}

// ---------- collectors: console errors, page errors, failed requests, 4xx/5xx, mixed content ----------
export function attachCollectors(page) {
  const c = { consoleErrors: [], consoleWarnings: [], pageErrors: [], failedRequests: [], badResponses: [], mixedContent: [], requests: [] };
  page.on('console', (m) => {
    const t = m.type();
    if (t === 'error') c.consoleErrors.push({ text: redact(m.text()).slice(0, 500), url: m.location().url });
    else if (t === 'warning') c.consoleWarnings.push({ text: redact(m.text()).slice(0, 300) });
  });
  page.on('pageerror', (e) => c.pageErrors.push({ message: redact(String(e.message || e)).slice(0, 500) }));
  page.on('requestfailed', (r) => {
    const f = r.failure(); const why = f ? f.errorText : 'failed';
    if (/ERR_ABORTED|NS_BINDING_ABORTED/.test(why)) return; // navigations away, cancelled media
    c.failedRequests.push({ url: r.url().slice(0, 300), method: r.method(), why });
  });
  page.on('request', (r) => {
    c.requests.push({ url: r.url(), type: r.resourceType() });
    try { if (page.url().startsWith('https://') && r.url().startsWith('http://')) c.mixedContent.push(r.url().slice(0, 300)); } catch { /* page closed */ }
  });
  page.on('response', (r) => { if (r.status() >= 400) c.badResponses.push({ url: r.url().slice(0, 300), status: r.status(), type: r.request().resourceType() }); });
  return c;
}

// ---------- real-world conditions: slow network, slow CPU (Chromium), set once per page before the first visit ----------
const NETWORKS = { // download / upload in kilobits per second, latency in ms (close to the usual browser presets)
  slow3g: { down: 400, up: 400, latency: 400 }, '3g': { down: 1600, up: 750, latency: 150 }, fast3g: { down: 1600, up: 750, latency: 150 }, '4g': { down: 9000, up: 1500, latency: 60 },
};
let ACTIVE = {}; // flags of this run, set by launch()
export function conditionsLabel(f = ACTIVE) { return [f.network ? `network ${f.network}` : '', f.cpu ? `CPU ${f.cpu}x slower` : ''].filter(Boolean).join(', '); }
export async function applyConditions(page) {
  if (page.__bvtCond) return; page.__bvtCond = true; const f = ACTIVE; if (!f.network && !f.cpu) return;
  if (f.network === 'offline') { await page.context().setOffline(true); return; }
  let cdp; try { cdp = await page.context().newCDPSession(page); } catch { if (!ACTIVE.__warned) { console.error('[eye&hands] --network and --cpu need Chromium; this run is not slowed down.'); ACTIVE.__warned = true; } return; }
  if (f.network) {
    const n = NETWORKS[String(f.network).toLowerCase()] || (() => { const [down, up, latency] = String(f.network).split('/').map(Number); return down ? { down, up: up || down, latency: latency || 0 } : null; })();
    if (!n) throw new Error(`Unknown --network "${f.network}". Use slow3g, 3g, 4g, offline, or down/up/latency like 1000/500/200 (kbit/s, kbit/s, ms).`);
    await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: n.latency, downloadThroughput: (n.down * 1000) / 8, uploadThroughput: (n.up * 1000) / 8 });
  }
  if (f.cpu) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(f.cpu) });
}

export async function gotoSettled(page, url, { timeout = 30000, settle = 4000 } = {}) {
  await applyConditions(page); if (ACTIVE.network && ACTIVE.network !== 'offline') timeout = Math.max(timeout, 90000);
  if (String(url).startsWith('electron://')) { const r = await page.reload({ waitUntil: 'load', timeout }).catch(() => null); await page.waitForLoadState('networkidle', { timeout: settle }).catch(() => {}); return r; } // desktop app: fresh load of its own window
  let response;
  try { response = await page.goto(url, { waitUntil: 'load', timeout }); }
  catch (e) { if (/ERR_TUNNEL_CONNECTION_FAILED|ERR_PROXY|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION_REFUSED|ERR_ADDRESS_UNREACHABLE/.test(e.message)) e.message = `${e.message.split('\n')[0]}\nThis machine cannot reach ${url}. If the app is local, start it. If it is online, the network here may not let it through: run on your own PC, or check with: node scripts/doctor.mjs --reach ${url}`; throw e; }
  await page.waitForLoadState('networkidle', { timeout: settle }).catch(() => {}); // best effort only
  return response;
}

const COOKIE_ACCEPT = /^(accept( all)?( cookies)?|allow all( cookies)?|i agree|agree|got it|ok(ay)?|accept & continue)$/i;
const COOKIE_REJECT = /^(reject( all)?|decline( all)?|deny|only necessary|necessary only|refuse( all)?)$/i;
export async function clickCookieBanner(page, mode = 'accept') {
  const rx = mode === 'reject' ? COOKIE_REJECT : COOKIE_ACCEPT;
  const btn = page.getByRole('button', { name: rx }).first();
  try { await btn.click({ timeout: 2500 }); return true; } catch { return false; }
}

// ---------- secrets ----------
const SECRET_ENV = /(PASS|PASSWORD|SECRET|TOKEN|API_?KEY|PRIVATE|MNEMONIC|SEED)/i;
const EXTRA_SECRETS = new Set();
export function registerSecret(v) { if (v && String(v).length >= 4) EXTRA_SECRETS.add(String(v)); }
export function redact(text) {
  let s = String(text ?? '');
  for (const v of EXTRA_SECRETS) s = s.split(v).join('***');
  for (const [k, v] of Object.entries(process.env)) if (SECRET_ENV.test(k) && v && v.length >= 6) s = s.split(v).join('***');
  s = s.replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, '***jwt***');
  s = s.replace(/\b(0x)?[0-9a-fA-F]{64}\b/g, '***64hex***');
  return s;
}

// ---------- output ----------
export function outDir(flags = {}, sub = '') {
  const base = path.resolve(flags.out || process.env.BVT_OUT || 'eye-hands-out');
  const dir = sub ? path.join(base, sub) : base;
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export const slug = (s) => String(s).replace(/^https?:\/\//, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'page';

export function writeReport(dir, name, data, md) {
  const json = path.join(dir, `${name}.json`); const mdFile = path.join(dir, `${name}.md`);
  fs.writeFileSync(json, JSON.stringify(data, null, 2));
  fs.writeFileSync(mdFile, md.join('\n') + '\n');
  return { json, md: mdFile };
}

// one small file per output folder: which checks ran, pass or fail. report.mjs and notify.mjs read it.
export function writeStatus(dir, name, pass, extra = {}) {
  const f = path.join(dir, '_status.json'); let s = {};
  try { s = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { /* first one */ }
  s[name] = { pass: Boolean(pass), at: new Date().toISOString(), ...extra }; fs.writeFileSync(f, JSON.stringify(s, null, 2));
}

export function logRun(entry) {
  const file = path.join(process.cwd(), MEMORY_DIR, 'memory.json');
  if (!fs.existsSync(file)) return;
  try {
    const m = JSON.parse(fs.readFileSync(file, 'utf8'));
    m.lastRuns = [{ at: new Date().toISOString(), ...entry }, ...(m.lastRuns || [])].slice(0, 20);
    fs.writeFileSync(file, JSON.stringify(m, null, 2));
  } catch { /* memory is best effort */ }
}

// ---------- dev servers ----------
export async function detectDevServers(extra = []) {
  const ports = [...new Set([3000, 3001, 3002, 4000, 4173, 4200, 4321, 5000, 5173, 5174, 8000, 8080, 8081, 8787, 8888, 9000, 19006, 1420, ...extra])];
  const check = (port) => new Promise((resolve) => {
    const s = net.connect({ port, host: '127.0.0.1' });
    const done = (ok) => { s.destroy(); resolve(ok ? port : null); };
    s.setTimeout(400); s.once('connect', () => done(true)); s.once('timeout', () => done(false)); s.once('error', () => done(false));
  });
  return (await Promise.all(ports.map(check))).filter(Boolean).map((p) => ({ port: p, url: `http://localhost:${p}` }));
}

// ---------- TOTP (RFC 6238), no dependency ----------
export async function totp(base32Secret, { step = 30, digits = 6, at = Date.now() } = {}) {
  const { createHmac } = await import('node:crypto');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const ch of base32Secret.replace(/[\s=-]/g, '').toUpperCase()) {
    const v = alphabet.indexOf(ch); if (v < 0) throw new Error('TOTP secret is not valid base32.');
    bits += v.toString(2).padStart(5, '0');
  }
  const key = Buffer.from((bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(Math.floor(at / 1000 / step)));
  const h = createHmac('sha1', key).update(counter).digest();
  const o = h[h.length - 1] & 0xf;
  const code = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(code % 10 ** digits).padStart(digits, '0');
}
