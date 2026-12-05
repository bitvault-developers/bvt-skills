// eye.mjs electron: security check of the user's OWN Electron desktop app, read from the running app.
// It reads the real settings of every window from the main process, looks at what the page can reach,
// and makes one harmless test: does window.open() create a new app window. It attacks nothing.
import fs from 'node:fs';
import path from 'node:path';
import { gotoSettled, SKILL_DIR } from './core.mjs';

const SUPPORTED_MAJORS = 3; // Electron supports the newest 3 major lines

export async function electron(ctx) {
  const app = ctx.electron; if (!app) throw new Error('eye electron needs the app: add --electron <app folder | main.js | packaged app>.');
  const md = ['# Desktop app security check (Electron)', '', 'Scope: your own app. This reads the settings the app already runs with and makes one harmless test (window.open). It attacks nothing.', ''];
  const issues = []; const add = (level, what, fix) => issues.push({ level, what, fix });
  const info = await app.evaluate(({ app: a, BrowserWindow }) => ({
    name: a.getName(), version: a.getVersion(), electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node, packaged: a.isPackaged,
    windows: BrowserWindow.getAllWindows().map((w) => { const p = w.webContents.getLastWebPreferences() || {}; return { id: w.id, title: w.getTitle(), url: w.webContents.getURL(), prefs: { nodeIntegration: p.nodeIntegration, nodeIntegrationInSubFrames: p.nodeIntegrationInSubFrames, nodeIntegrationInWorker: p.nodeIntegrationInWorker, contextIsolation: p.contextIsolation, sandbox: p.sandbox, webSecurity: p.webSecurity, allowRunningInsecureContent: p.allowRunningInsecureContent, webviewTag: p.webviewTag, experimentalFeatures: p.experimentalFeatures, enableBlinkFeatures: p.enableBlinkFeatures, preload: Boolean(p.preload) } }; }),
  }));
  md.push(`App: ${info.name} ${info.version} (${info.packaged ? 'packaged' : 'not packaged'}), Electron ${info.electron}, Chromium ${info.chrome}, Node ${info.node}`, '');

  // 1. window settings (the most important part of Electron security)
  const winLines = [];
  for (const w of info.windows) {
    const p = w.prefs; const tag = `window "${w.title || w.id}"`; const remote = /^https?:/.test(w.url) && !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(w.url);
    if (p.nodeIntegration) add('HIGH', `${tag}: nodeIntegration is on, so any script in the page can run programs on the computer`, 'set nodeIntegration: false and expose only what is needed through a preload + contextBridge');
    if (p.nodeIntegrationInSubFrames || p.nodeIntegrationInWorker) add('HIGH', `${tag}: Node is on in frames or workers`, 'turn off nodeIntegrationInSubFrames and nodeIntegrationInWorker');
    if (p.contextIsolation === false) add('HIGH', `${tag}: contextIsolation is off, so the page can tamper with the preload script`, 'set contextIsolation: true (the default)');
    if (p.webSecurity === false) add('HIGH', `${tag}: webSecurity is off (same-origin protection disabled)`, 'remove webSecurity: false');
    if (p.allowRunningInsecureContent) add('HIGH', `${tag}: allowRunningInsecureContent is on (http scripts inside https pages)`, 'remove allowRunningInsecureContent');
    if (p.sandbox === false) add('WARN', `${tag}: the renderer sandbox is off`, 'set sandbox: true (the default since Electron 20) unless the preload truly needs Node');
    if (p.webviewTag) add('WARN', `${tag}: the <webview> tag is enabled`, 'turn webviewTag off unless used, and check every webview in will-attach-webview');
    if (p.experimentalFeatures || p.enableBlinkFeatures) add('WARN', `${tag}: experimental Chromium features are switched on`, 'remove experimentalFeatures / enableBlinkFeatures');
    if (remote) add(p.nodeIntegration || p.contextIsolation === false ? 'HIGH' : 'NOTE', `${tag} loads a remote site (${w.url})`, 'load your own files where you can; for remote content keep Node off, isolation on, and a strict CSP');
    winLines.push([`- ${tag}: ${w.url}`, `  nodeIntegration ${p.nodeIntegration ? 'ON' : 'off'}, contextIsolation ${p.contextIsolation === false ? 'OFF' : 'on'}, sandbox ${p.sandbox === false ? 'OFF' : 'on'}, webSecurity ${p.webSecurity === false ? 'OFF' : 'on'}`, p.preload]);
  }

  // 2. what the page can reach
  const page = app.windows()[0] || (await app.firstWindow()); await gotoSettled(page, ctx.urls[0]);
  const reach = await page.evaluate(() => {
    const f = document.createElement('iframe'); f.style.display = 'none'; document.body.appendChild(f); const plain = new Set(Object.getOwnPropertyNames(f.contentWindow)); f.remove();
    const extra = Object.getOwnPropertyNames(window).filter((k) => !plain.has(k) && !/^(webkit|on)/.test(k));
    const bridges = []; for (const k of extra) { const v = window[k]; if (v && typeof v === 'object' && Object.isFrozen(v)) bridges.push(...Object.keys(v).map((m) => `${k}.${m}${typeof v[m] === 'function' ? '()' : ''}`)); }
    const meta = document.querySelector('meta[http-equiv="Content-Security-Policy" i]');
    return { require: typeof window.require, process: typeof window.process, module: typeof window.module, bridges, csp: meta ? meta.getAttribute('content') : '' };
  });
  for (const [a, b, pre] of winLines) md.push(a, `${b}, preload ${pre || reach.bridges.length ? 'yes' : 'none seen'}`); // newer Electron does not report the preload path
  if (reach.require === 'function' || reach.process === 'object') add('HIGH', `the page can use Node directly (require: ${reach.require}, process: ${reach.process})`, 'Node must not be reachable from the page');
  md.push('', `Functions the page can call in the app (from the preload): ${reach.bridges.length ? reach.bridges.join(', ') : 'none found'}`);
  if (reach.bridges.length) md.push('  Each one is a door from the page into the app: it must check its inputs and must not run commands, open files or URLs chosen by the page.');
  if (!reach.csp) add('WARN', 'no Content-Security-Policy in the page (meta tag); a header set by the app is not visible here', "add a CSP, for example: default-src 'self'; script-src 'self'");
  else { if (/unsafe-eval/.test(reach.csp)) add('WARN', "the CSP allows 'unsafe-eval'", "remove 'unsafe-eval'"); if (/script-src[^;]*unsafe-inline/.test(reach.csp)) add('NOTE', "the CSP allows inline scripts ('unsafe-inline')", 'move scripts to files and drop unsafe-inline'); }

  // 3. one harmless test: does window.open make a new app window?
  const before = app.windows().length; let opened = null;
  await page.evaluate(() => { try { window.open('https://example.com/bvt-eye-hands-check', '_blank'); } catch { /* blocked */ } });
  await page.waitForTimeout(1500); const now = app.windows();
  if (now.length > before) { opened = now[now.length - 1]; add('WARN', 'window.open() from the page opens a new app window', 'deny it with webContents.setWindowOpenHandler(() => ({ action: "deny" })) and open allowed links with shell.openExternal after checking the URL'); await opened.close().catch(() => {}); }
  md.push('', `window.open test: ${opened ? 'a new app window opened (closed again)' : 'blocked, or handled outside the app'}`);

  // 4. Electron version support
  const major = Number(String(info.electron).split('.')[0]); let pinned = ''; try { pinned = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'pins.json'), 'utf8')).npm.electron || ''; } catch { /* no pins */ }
  const newest = Number(String(ctx.flags['electron-newest'] || process.env.BVT_ELECTRON_NEWEST || pinned || '45').split('.')[0]); // pins.json is refreshed by freshness-check
  if (major && newest && major <= newest - SUPPORTED_MAJORS) add('HIGH', `Electron ${info.electron} no longer gets security fixes (supported: ${newest - SUPPORTED_MAJORS + 1} to ${newest})`, 'upgrade Electron');

  const high = issues.filter((i) => i.level === 'HIGH').length; const warn = issues.filter((i) => i.level === 'WARN').length;
  md.splice(4, 0, `${high} high, ${warn} warning(s), ${issues.length - high - warn} note(s).`, '');
  md.push('', '## Findings', ...(issues.length ? issues.map((i) => `- [${i.level}] ${i.what}. Fix: ${i.fix}.`) : ['- none']), '', 'Not covered here: Electron fuses (check with: npx @electron/fuses read --app <packaged app>), code signing, auto-update, IPC handlers in the main process (read them in the code).');
  return { pass: high === 0, data: { ...info, reach, windowOpen: Boolean(opened), issues }, md };
}
